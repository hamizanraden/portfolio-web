import { createContext, useContext } from 'react'
import { projectList } from './projects'
import { englishModes, indonesianModes } from './modes'
export type { Mode } from './modes'

export const socialProfiles = {
  GitHub: 'https://github.com/hamizanraden',
  LinkedIn: 'https://www.linkedin.com/in/radenhamizanrizkykusuma/',
  Instagram: 'https://www.instagram.com/rahizuma/',
}

export const email = 'hamizanraden@gmail.com'

const en = {
  mockup: {
    screens: {
      tamanbiru: ['Splash', 'Dashboard', 'RPL forum'],
      sijalur: ['Splash', 'Route map', 'Bus search'],
      pathplanner: ['Onboarding', 'Home', 'Fastest route'],
    },
    all: 'All screens',
    tags: 'Design focus',
  },
  journey: {
    badge: 'Best Commission Staff · Mid-Term',
    label: 'Education & organizations',
    title: 'Experience',
    second: 'Journey',
    intro:
      'I study software engineering at UPI Cibiru. Outside the classroom, I explore how technology and entrepreneurship come together.',
    organizations: 'Campus organizations',
    present: 'Present',
    enrollment: 'Enrolled at UPI',
    commission: 'Commission Staff',
    business: 'Business Development Staff',
    program: 'Software Engineering · UPI Cibiru',
    location: 'Bekasi Regency, West Java',
  },
  rail: {
    label: 'Page sections',
    profile: 'Profile',
    journey: 'Journey',
    projects: 'Projects',
    awards: 'Awards',
  },
  home: 'Home',
  myProject: 'My Project',
  about: {
    label: 'About me',
    tools: 'Tools I use',
    drag: 'Drag to swing',
    sound: 'Sound effects',
    intro:
      'I’m a software engineering student at Universitas Pendidikan Indonesia in Bandung. I’m interested in how the pieces of a web or mobile app fit together, from the backend to the interface. I’m also exploring where AI can make a task easier.',
    story:
      'I usually start with a sketch in Figma. Then I build a small working version and try it out. My favorite part is spotting where a user might hesitate and making the next step clearer.',
  },
  modes: englishModes,
  projects: projectList('en'),
  title: 'Web Development & UI/UX Portfolio',
  language: 'Language',
  light: 'Switch to light mode',
  dark: 'Switch to dark mode',
  navigation: 'Main menu',
  more: 'View Details',
  folder: {
    collapse: 'Close project folder',
    expand: 'Open project folder',
    all: 'All',
    filter: 'Filter projects',
    enableSound: 'Scroll with ↓ to enable sound',
    touchSound: 'Tap anywhere for sound',
    scroll: 'Scroll to explore',
    view: 'View Project',
    cover: 'App preview',
    source: 'View on GitHub',
    stack: 'Tech stack',
  },
  projectTitle: 'My Projects',
  contact: 'Contact',
  close: 'Close',
  reach: {
    socials: 'Find me online',
    heading: 'Let’s build',
    emphasis: 'together',
    action: 'Get in touch',
    intro: 'Have a project in mind or a question about my work? Send me an email.',
    copy: 'Copy email address',
    copied: 'Email copied',
    manual: 'Select and copy the email address',
    top: 'Back to top',
  },
  photo: 'Portrait of Raden Hamizan Rizky Kusuma',
}
const id: typeof en = {
  mockup: {
    screens: {
      tamanbiru: ['Pembuka', 'Dasbor', 'Forum RPL'],
      sijalur: ['Pembuka', 'Peta rute', 'Cari bus'],
      pathplanner: ['Pembuka', 'Menu utama', 'Rute tercepat'],
    },
    all: 'Semua layar',
    tags: 'Fokus desain',
  },
  journey: {
    badge: 'Best Staff Komisi · Setengah Periode',
    label: 'Pendidikan & organisasi',
    title: 'Pengalaman',
    second: 'Perjalanan',
    intro:
      'Aku belajar Rekayasa Perangkat Lunak di UPI Cibiru. Di luar kelas, aku juga mendalami hubungan antara teknologi dan kewirausahaan.',
    organizations: 'Organisasi kampus',
    present: 'Sekarang',
    enrollment: 'Mulai kuliah di UPI',
    commission: 'Staf Komisi',
    business: 'Staf Pengembangan Bisnis',
    program: 'Rekayasa Perangkat Lunak · UPI Cibiru',
    location: 'Kabupaten Bekasi, Jawa Barat',
  },
  rail: {
    label: 'Bagian halaman',
    profile: 'Profil',
    journey: 'Perjalanan',
    projects: 'Proyek',
    awards: 'Prestasi',
  },
  home: 'Beranda',
  myProject: 'Proyek Saya',
  about: {
    label: 'Tentang saya',
    tools: 'Alat yang aku gunakan',
    drag: 'Tarik untuk mengayun',
    sound: 'Efek suara',
    intro:
      'Aku mahasiswa Rekayasa Perangkat Lunak di Universitas Pendidikan Indonesia, Bandung. Aku tertarik mempelajari cara kerja aplikasi web dan mobile, mulai dari backend hingga desain antarmuka. Aku juga ingin tahu kapan AI bisa mempermudah tugas pengguna.',
    story:
      'Biasanya aku mulai dari sketsa di Figma, lalu membuat dan mencoba prototipe sederhana. Bagian favoritku adalah menemukan momen saat pengguna mungkin ragu dan membuat langkah berikutnya lebih jelas.',
  },
  modes: indonesianModes,
  projects: projectList('id'),
  title: 'Portofolio Pengembangan Web & UI/UX',
  language: 'Bahasa',
  light: 'Aktifkan tema terang',
  dark: 'Aktifkan tema gelap',
  navigation: 'Menu utama',
  more: 'Lihat Detail',
  folder: {
    collapse: 'Tutup folder proyek',
    expand: 'Buka folder proyek',
    all: 'Semua',
    filter: 'Filter proyek',
    enableSound: 'Gulir dengan ↓ untuk suara',
    touchSound: 'Ketuk layar untuk suara',
    scroll: 'Gulir untuk menjelajah',
    view: 'Lihat Proyek',
    cover: 'Pratinjau aplikasi',
    source: 'Lihat di GitHub',
    stack: 'Teknologi',
  },
  projectTitle: 'Proyek Saya',
  contact: 'Kontak',
  close: 'Tutup',
  reach: {
    socials: 'Media sosial',
    heading: 'Yuk, bikin',
    emphasis: 'bersama',
    action: 'Kirim email',
    intro: 'Punya ide proyek atau mau tanya tentang karyaku? Kirim email ke aku.',
    copy: 'Salin alamat email',
    copied: 'Email disalin',
    manual: 'Pilih dan salin alamat email',
    top: 'Kembali ke atas',
  },
  photo: 'Foto profil Raden Hamizan Rizky Kusuma',
}

export const translations = { en, id }
export type Language = keyof typeof translations
export const CopyContext = createContext(en)
export const useCopy = () => useContext(CopyContext)
