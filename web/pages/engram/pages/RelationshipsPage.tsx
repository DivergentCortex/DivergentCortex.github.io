import { RelationshipBrowser } from '../features/knowledge/RelationshipBrowser'
import { LibraryWorkspace } from '../features/library/WorkspaceParts'

export default function RelationshipsPage() {
  return <LibraryWorkspace
    title="Relationships"
    description="How Engram connects what it knows, and the evidence behind each connection."
  >
    <RelationshipBrowser />
  </LibraryWorkspace>
}
