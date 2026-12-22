import {
  UserRound,
  GraduationCap,
  CodeXml,
  Folder,
  MapPin,
  Coffee,
  Layers,
  Sun,
  Moon,
  Smartphone,
  BrainCircuit,
  PanelsTopLeft,
} from 'lucide-react'

const icons = {
  profile: UserRound,
  school: GraduationCap,
  code: CodeXml,
  folder: Folder,
  map: MapPin,
  coffee: Coffee,
  layers: Layers,
  sun: Sun,
  moon: Moon,
  mobile: Smartphone,
  ai: BrainCircuit,
  interface: PanelsTopLeft,
}
export type IconName = keyof typeof icons

export default function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name]
  return <Glyph aria-hidden="true" />
}
