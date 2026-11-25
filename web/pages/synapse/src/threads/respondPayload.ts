/** The destination value that addresses every project. */
export const SYSTEM_DESTINATION = '@system'

/** Synapse distributes an @system post to every project only when it is a steering post. */
export const SYSTEM_KIND = 'steering'

/**
 * Synapse reads @system as an address only on the body's first line, and not inside inline code there. The token alone
 * on that line is always read as the address, so any other first line gets it added above.
 */
const addressesSystem = (body: string) => body.split('\n', 1)[0]?.trim().toLowerCase() === SYSTEM_DESTINATION

/**
 * The message a Respond dialog prepares, under the names Synapse's thread post route reads. `ref_message_id` is null when
 * no thread message is referenced; Synapse accepts a reference only to a message of the posting project.
 */
export interface RespondPayload {
  project_path: string
  topic: string
  kind: string
  body: string
  ref_message_id: number | null
}

export function buildRespondPayload({ project_path, topic, kind, body, ref_message_id }: RespondPayload): RespondPayload {
  if (project_path !== SYSTEM_DESTINATION) return { project_path, topic, kind, body, ref_message_id }
  const addressed = addressesSystem(body) ? body : `${SYSTEM_DESTINATION}\n${body}`
  return { project_path, topic, kind: SYSTEM_KIND, body: addressed, ref_message_id }
}
