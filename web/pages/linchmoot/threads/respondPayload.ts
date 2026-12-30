/** The destination value that addresses every project. */
export const SYSTEM_DESTINATION = '@system'

/** LinchMoot distributes an @system post to every project only when it is a steering post. */
export const SYSTEM_KIND = 'steering'

export interface MessageRecipients {
  to: readonly string[]
  cc: readonly string[]
}

function withRecipientAddresses(body: string, { to, cc }: MessageRecipients): string {
  const mentions = (ids: readonly string[]) => ids.map(id => `@${id}`).join(', ')
  const lines = [
    to.length ? `To ${mentions(to)}:` : '',
    // Keep LinchMoot's explicit "To" grammar even for a CC-only post, so a
    // retired recipient never turns the message into an ambient project wake.
    cc.length ? (to.length ? `CC: ${mentions(cc)}` : `CC: Copy to ${mentions(cc)}:`) : '',
  ].filter(Boolean)
  return lines.length ? `${lines.join('\n')}\n\n${body}` : body
}

/**
 * LinchMoot reads @system as an address only on the body's first line, and not inside inline code there. The token alone
 * on that line is always read as the address, so any other first line gets it added above.
 */
const addressesSystem = (body: string) => body.split('\n', 1)[0]?.trim().toLowerCase() === SYSTEM_DESTINATION

export function hasFleetAddress(body: string): boolean {
  const firstLine = (body.split('\n', 1)[0] ?? '').replace(/`[^`\n]*@system[^`\n]*`/gi, '')
  return /\B@fleet(?![\w-])/i.test(body) || /\B@system(?![\w-])/i.test(firstLine)
}

/**
 * The message a Respond dialog prepares, under the names LinchMoot's thread post route reads. `ref_message_id` is null when
 * no thread message is referenced; LinchMoot accepts a reference only to a message of the posting project.
 */
export interface RespondPayload {
  project_path: string
  topic: string
  kind: string
  body: string
  ref_message_id: number | null
}

export interface PreparedMessage {
  primary: RespondPayload
  projectCopies: readonly RespondPayload[]
  wholeProjects: readonly string[]
}

export function prepareMessage(payload: RespondPayload, recipients?: MessageRecipients, projects: readonly string[] = []): PreparedMessage {
  const primary = buildRespondPayload(payload, recipients)
  if (payload.project_path === SYSTEM_DESTINATION) return { primary, projectCopies: [], wholeProjects: [] }

  const wholeProjects = [...new Set(projects)]
  const announceToProject = (body: string) => /\B@all(?![\w-])/i.test(body) ? body : `@all\n\n${body}`
  const projectCopies = wholeProjects.filter(path => path !== payload.project_path).map(project_path => ({
    ...payload, project_path, ref_message_id: null, body: announceToProject(payload.body),
  }))
  return {
    primary: wholeProjects.includes(payload.project_path) ? { ...primary, body: announceToProject(primary.body) } : primary,
    projectCopies,
    wholeProjects,
  }
}

export function buildRespondPayload(payload: RespondPayload, recipients?: MessageRecipients): RespondPayload {
  const { project_path, body } = payload
  if (project_path !== SYSTEM_DESTINATION) {
    return recipients ? { ...payload, body: withRecipientAddresses(body, recipients) } : payload
  }
  const alreadyBroadcast = addressesSystem(body)
  if (!recipients?.to.length && !recipients?.cc.length) {
    return { ...payload, kind: SYSTEM_KIND, body: alreadyBroadcast ? body : `${SYSTEM_DESTINATION}\n${body}` }
  }
  const message = alreadyBroadcast ? body.split('\n').slice(1).join('\n') : body
  return { ...payload, kind: SYSTEM_KIND, body: `${SYSTEM_DESTINATION}\n${withRecipientAddresses(message, recipients)}` }
}
