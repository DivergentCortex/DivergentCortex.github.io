import { useCallback, useEffect, useMemo, useRef, useState, type ClipboardEvent, type DragEvent } from 'react'
import { useApiResponse } from './useApiRows'
import { deleteDraftAttachments, readDraftAttachments, writeDraftAttachments } from './attachmentDraftStore'

/** The limits the upload route serves. The server decides; the composer only refuses early, in the operator's view. */
export interface AttachmentLimits {
  accepted_types: readonly string[]
  accepted_types_label: string
  max_bytes: number
  max_bytes_label: string
}

const LIMITS_PATH = '/api/linchmoot/attachment-limits'

export interface StagedAttachment {
  id: number
  file: File
  /** Object URL of the file, for its thumbnail; revoked when the file leaves the list. */
  url: string
}

export interface Attachments {
  items: readonly StagedAttachment[]
  files: readonly File[]
  /** The picker's accept list, from the served limits. */
  acceptedTypes: string
  /** Why the last files offered were not staged, or null. */
  refusal: string | null
  dragging: boolean
  add: (offered: Iterable<File>) => void
  remove: (id: number) => void
  clear: () => void
  setRefusal: (message: string | null) => void
  onPaste: (event: ClipboardEvent<HTMLElement>) => void
  onDragOver: (event: DragEvent<HTMLElement>) => void
  onDragLeave: () => void
  onDrop: (event: DragEvent<HTMLElement>) => void
}

/** Until the limits arrive nothing is refused here; the upload route refuses a file it does not accept. */
function refusalFor(file: File, limits: AttachmentLimits | undefined): string | null {
  if (!limits) return null
  if (!limits.accepted_types.includes(file.type)) return `${file.name || 'This file'} was not attached: only ${limits.accepted_types_label} screenshots are accepted.`
  if (file.size > limits.max_bytes) return `${file.name || 'This image'} was not attached: a screenshot may be at most ${limits.max_bytes_label}.`
  return null
}

/** Staged screenshots for one composer: picker, paste and drop all feed `add`; each file keeps a removable preview until sent. */
export function useAttachments(draftKey?: string): Attachments {
  const [items, setItems] = useState<readonly StagedAttachment[]>([])
  const [refusal, setRefusal] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const limits = useApiResponse<AttachmentLimits>(LIMITS_PATH).data
  const next = useRef(0)
  const live = useRef<readonly StagedAttachment[]>([])
  const generation = useRef(0)
  const mutated = useRef(false)
  const activeKey = useRef(draftKey)
  live.current = items

  // Every preview URL is released when the composer unmounts; persisted files stay in the draft store until clear().
  useEffect(() => () => {
    generation.current += 1
    for (const item of live.current) URL.revokeObjectURL(item.url)
  }, [])

  useEffect(() => {
    const current = ++generation.current
    mutated.current = false
    if (activeKey.current !== draftKey) {
      for (const item of live.current) URL.revokeObjectURL(item.url)
      live.current = []
      setItems([])
      setRefusal(null)
      activeKey.current = draftKey
    }
    if (!draftKey) return () => { generation.current += 1 }
    void readDraftAttachments(draftKey).then(stored => {
      if (generation.current !== current || stored.length === 0) return
      const restored = stored.map(file => ({ id: ++next.current, file, url: URL.createObjectURL(file) }))
      const merged = [...restored, ...live.current]
      live.current = merged
      setItems(merged)
      if (mutated.current) void writeDraftAttachments(draftKey, merged.map(item => item.file))
    })
    return () => { generation.current += 1 }
  }, [draftKey])

  const add = useCallback((offered: Iterable<File>) => {
    const accepted: StagedAttachment[] = []
    let refused: string | null = null
    for (const file of offered) {
      const problem = refusalFor(file, limits)
      if (problem) { refused = problem; continue }
      next.current += 1
      accepted.push({ id: next.current, file, url: URL.createObjectURL(file) })
    }
    setRefusal(refused)
    if (accepted.length) {
      mutated.current = true
      const nextItems = [...live.current, ...accepted]
      live.current = nextItems
      setItems(nextItems)
      if (draftKey) void writeDraftAttachments(draftKey, nextItems.map(item => item.file))
    }
  }, [limits, draftKey])

  const remove = useCallback((id: number) => {
    setRefusal(null)
    mutated.current = true
    const gone = live.current.find(item => item.id === id)
    if (gone) URL.revokeObjectURL(gone.url)
    const nextItems = live.current.filter(item => item.id !== id)
    live.current = nextItems
    setItems(nextItems)
    if (draftKey) void writeDraftAttachments(draftKey, nextItems.map(item => item.file))
  }, [draftKey])

  const clear = useCallback(() => {
    generation.current += 1
    mutated.current = true
    for (const item of live.current) URL.revokeObjectURL(item.url)
    live.current = []
    setItems([])
    setRefusal(null)
    if (draftKey) void deleteDraftAttachments(draftKey)
  }, [draftKey])

  const onPaste = useCallback((event: ClipboardEvent<HTMLElement>) => {
    const pasted = [...event.clipboardData.files]
    if (pasted.length === 0) return
    event.preventDefault()
    add(pasted)
  }, [add])

  const onDragOver = useCallback((event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    setDragging(true)
  }, [])
  const onDragLeave = useCallback(() => setDragging(false), [])
  const onDrop = useCallback((event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    setDragging(false)
    add([...event.dataTransfer.files])
  }, [add])

  const files = useMemo(() => items.map(item => item.file), [items])
  return { items, files, acceptedTypes: limits?.accepted_types.join(',') ?? 'image/*', refusal, dragging, add, remove, clear, setRefusal, onPaste, onDragOver, onDragLeave, onDrop }
}
