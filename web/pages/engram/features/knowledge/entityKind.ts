import { Boxes, Building2, Calendar, Cpu, Languages, Lightbulb, MapPin, Tag, Users, UserCog, type LucideIcon } from 'lucide-react'
import type { SurfaceTone } from '@/core/components/DataSurfaces'

interface KindLook { icon: LucideIcon; tone: SurfaceTone }

const kindLook: Record<string, KindLook> = {
  person: { icon: Users, tone: 'violet' },
  role: { icon: UserCog, tone: 'violet' },
  organization: { icon: Building2, tone: 'violet' },
  technology: { icon: Cpu, tone: 'frost' },
  system: { icon: Cpu, tone: 'frost' },
  concept: { icon: Lightbulb, tone: 'frost' },
  project: { icon: Boxes, tone: 'frost' },
  place: { icon: MapPin, tone: 'frost' },
  location: { icon: MapPin, tone: 'frost' },
  event: { icon: Calendar, tone: 'frost' },
  language: { icon: Languages, tone: 'frost' },
}

const unknownKind: KindLook = { icon: Tag, tone: 'quiet' }

export function entityKindLook(kind: string | null | undefined): KindLook {
  return (kind ? kindLook[kind.toLowerCase()] : undefined) ?? unknownKind
}
