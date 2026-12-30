import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { Input } from '@/core/components/FormControls'
import { StateValue } from '@/core/components/StateValue'
import { StatusIcon } from '@/core/components/icons/VisageIcons'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'

export const OPERATOR_SESSION_PATH = '/api/linchmoot/operator/session'

export function OperatorSessionIndicator({ onOpen }: { onOpen: () => void }) {
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const status = session.isPending ? 'Checking session'
    : session.isError || typeof session.data?.authenticated !== 'boolean' ? 'Session unavailable'
      : authenticated ? (import.meta.env.VITE_SHOWCASE ? 'Demo session' : 'Signed in') : 'Signed out'
  const state = status === 'Session unavailable' ? 'warning' : authenticated ? 'good' : 'missing'
  const icon = session.isPending ? 'starting' : state === 'warning' ? 'attention' : authenticated ? 'completed' : 'offline'

  return <Button type="button" variant="secondary" size="small" onClick={onOpen}
    aria-label={`LinchMoot operator: ${status}. Open Settings`}>
    <span aria-hidden="true"><StatusIcon status={icon} size={14} /></span>
    <StateValue state={state}>{status}</StateValue>
  </Button>
}

export async function operatorWriteHeaders(): Promise<Readonly<Record<string, string>>> {
  const { csrf_token } = await sendJson<{ csrf_token?: string }>(`${OPERATOR_SESSION_PATH}/refresh`, {})
  if (!csrf_token) throw new Error('LinchMoot operator sign-in is required.')
  return { 'X-CSRF-Token': csrf_token }
}

export function OperatorSession() {
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const client = useQueryClient()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const authenticated = session.data?.authenticated === true && !session.isError

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const token = new FormData(form).get('operator_token')
    form.reset()
    setError('')
    setPending(true)
    try {
      if (authenticated) {
        await sendJson(`${OPERATOR_SESSION_PATH}/logout`, {}, { headers: await operatorWriteHeaders() })
      } else {
        await sendJson(OPERATOR_SESSION_PATH, { operator_token: token })
      }
      await client.invalidateQueries({ predicate: query => {
        const path = query.queryKey[1]
        return query.queryKey[0] === 'api-response' && typeof path === 'string' &&
          (path.startsWith('/upstream/linchmoot/') || path.startsWith('/api/linchmoot/'))
      } })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Operator session request failed.')
    } finally {
      setPending(false)
    }
  }

  if (import.meta.env.VITE_SHOWCASE) return <StateValue state="good">Demo session</StateValue>
  return <form onSubmit={authenticate}>
    {!authenticated && <Input name="operator_token" type="password" aria-label="LinchMoot operator token" autoComplete="off" required />}
    <Button variant="secondary" size="small" type="submit" disabled={pending || session.isPending}>{authenticated ? 'Sign out of LinchMoot' : 'Sign in to LinchMoot'}</Button>
    {(error || session.error) && <p role="status"><StateValue state="critical">{error || session.error?.message}</StateValue></p>}
  </form>
}
