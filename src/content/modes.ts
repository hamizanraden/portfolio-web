import type { IconName } from '../ui/Icon'
export interface Mode {
  orbit?: { name: string; type: string; icon: IconName }[]
  title: string
  icon: 'profile' | 'code'
  label: string
  heading: string
  description: string
  details: Record<string, string>
  tag?: string
  topic?: string
  copy?: string
}

export const indonesianModes: Mode[] = [
  {
    title: 'Biodata & Profil',
    orbit: [
      { name: 'Full-stack', type: 'Web', icon: 'code' },
      { name: 'Mobile', type: 'Aplikasi', icon: 'mobile' },
      { name: 'AI', type: 'Kecerdasan buatan', icon: 'ai' },
      { name: 'UI/UX', type: 'Desain', icon: 'interface' },
    ],
    icon: 'profile',
    label: 'Tentang saya',
    heading: 'Mahasiswa Rekayasa Perangkat Lunak',
    description:
      'Aku tertarik mengembangkan aplikasi web full-stack dan mobile, merancang UI/UX, serta mengeksplorasi cara AI bisa membantu pengguna.',
    details: {
      Domisili: 'Bandung, Indonesia',
      Bidang: 'Rekayasa Perangkat Lunak',
      Minat: 'Full-stack, mobile, AI, UI/UX',
    },
    tag: 'Fokus saat ini',
    topic: 'Menggabungkan kode dan desain',
    copy: 'Aku ingin membuat aplikasi yang mudah dipahami sejak pertama kali digunakan.',
  },
  {
    title: 'Keahlian & Alat',
    icon: 'code',
    label: 'Keahlian',
    heading: 'Peralatan dan Teknologi',
    description:
      'Aku menggunakan berbagai alat untuk merancang antarmuka, membangun aplikasi web, dan membuat prototipe game.',
    details: {
      Bahasa: 'JavaScript, PHP, Python, C++',
      Frontend: 'React, Tailwind CSS',
      Backend: 'Laravel, Blade, MySQL',
      Desain: 'Figma',
      Game: 'Godot, GDScript',
    },
    tag: 'Alur kerja',
    topic: 'Desain dan pengembangan',
    copy: 'Aku memulai dari sketsa di Figma, membuat prototipe, lalu menguji interaksi di aplikasi.',
  },
]

export const englishModes: Mode[] = [
  {
    title: 'About Me',
    orbit: [
      { name: 'Full-stack', type: 'Web', icon: 'code' },
      { name: 'Mobile', type: 'Apps', icon: 'mobile' },
      { name: 'AI', type: 'Artificial intelligence', icon: 'ai' },
      { name: 'UI/UX', type: 'Design', icon: 'interface' },
    ],
    icon: 'profile',
    label: 'About',
    heading: 'Software Engineering Student',
    description:
      'I’m interested in full-stack web development, mobile apps, and UI/UX design. I also like exploring how AI can help people use these apps.',
    details: {
      Location: 'Bandung, Indonesia',
      Field: 'Software Engineering',
      Interests: 'Full-stack, mobile, AI, UI/UX',
    },
    tag: 'Current focus',
    topic: 'Combining code and design',
    copy: 'I want to build apps that people can understand the first time they use them.',
  },
  {
    title: 'Skills & Tech Stack',
    icon: 'code',
    label: 'Skills',
    heading: 'Tools & Technologies',
    description:
      'I use Figma to design interfaces, React and Laravel to build web apps, and Godot to prototype games.',
    details: {
      Languages: 'JavaScript, PHP, Python, C++',
      Frontend: 'React, Tailwind CSS',
      Backend: 'Laravel, Blade, MySQL',
      Design: 'Figma',
      Games: 'Godot, GDScript',
    },
    tag: 'Workflow',
    topic: 'Design and development',
    copy: 'I start with sketches in Figma, turn them into a prototype, then test the interactions in the app.',
  },
]
