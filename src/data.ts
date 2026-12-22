import { createContext, useContext } from 'react'
import type { IconName } from './Icon'
export interface Mode {
  orbit?: {name: string, type: string, icon: IconName}[]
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

export const socialProfiles = {
  GitHub: 'https://github.com/hamizanraden',
  LinkedIn: 'https://www.linkedin.com/in/radenhamizanrizkykusuma/',
  Instagram: 'https://www.instagram.com/rahizuma/',
}

export const email = 'hamizanraden@gmail.com'

const indonesianModes: Mode[] = [
  {
    "title": "Biodata & Profil",
    orbit: [
      { name: 'Full-stack', type: 'Web', icon: 'code' },
      { name: 'Mobile', type: 'Aplikasi', icon: 'mobile' },
      { name: 'AI', type: 'Kecerdasan buatan', icon: 'ai' },
      { name: 'UI/UX', type: 'Desain', icon: 'interface' },
    ],
    "icon": "profile",
    "label": "Tentang saya",
    "heading": "Mahasiswa Rekayasa Perangkat Lunak",
    "description": "Aku tertarik mengembangkan aplikasi web full-stack dan mobile, merancang UI/UX, serta mengeksplorasi cara AI bisa membantu pengguna.",
    "details": {
      "Domisili": "Bandung, Indonesia",
      "Bidang": "Rekayasa Perangkat Lunak",
      "Minat": "Full-stack, mobile, AI, UI/UX"
    },
    "tag": "Fokus saat ini",
    "topic": "Menggabungkan kode dan desain",
    "copy": "Aku ingin membuat aplikasi yang mudah dipahami sejak pertama kali digunakan."
  },
  {
    "title": "Keahlian & Alat",
    "icon": "code",
    "label": "Keahlian",
    "heading": "Peralatan dan Teknologi",
    "description": "Aku menggunakan berbagai alat untuk merancang antarmuka, membangun aplikasi web, dan membuat prototipe game.",
    "details": {
      "Bahasa": "JavaScript, PHP, Python, C++",
      "Frontend": "React, Tailwind CSS",
      "Backend": "Laravel, Blade, MySQL",
      "Desain": "Figma",
      "Game": "Godot, GDScript"
    },
    "tag": "Alur kerja",
    "topic": "Desain dan pengembangan",
    "copy": "Aku memulai dari sketsa di Figma, membuat prototipe, lalu menguji interaksi di aplikasi."
  }
]

const projectCatalog = [
  {
    name: 'KUMAR', repo: 'KulinerMasyarakat', preview: 'kumar', category: 'Web',
    type: 'Web App', tags: ['Laravel', 'Blade', 'Leaflet'],
    en: 'Find places to eat near campus, browse budget picks and hidden gems, or split the bill with friends.',
    id: 'Cari tempat makan di sekitar kampus, jelajahi hidden gem dan menu tanggal tua, atau bagi tagihan bareng teman.',
  },
  {
    name: 'F.R.I.D.A.Y', repo: 'F.R.I.D.A.Y', preview: 'friday', category: 'Web',
    type: 'Campus Portal', tags: ['React', 'TypeScript', 'Laravel'],
    en: 'A portal for UPI Cibiru students to check class schedules and manage campus borrowing requests.',
    id: 'Portal mahasiswa UPI Cibiru untuk mengecek jadwal kuliah dan mengelola pengajuan peminjaman di kampus.',
  },
  {
    name: 'SiKupingBesar', repo: 'UCL-League-Simulator', preview: 'ucl', category: 'Data',
    type: 'UCL League Simulator', tags: ['Python', 'Streamlit', 'Plotly'],
    en: 'Compare 36 Champions League teams and explore their title chances using Poisson goal estimates and Monte Carlo simulations.',
    id: 'Bandingkan peluang juara 36 tim Liga Champions lewat estimasi gol dengan model Poisson dan simulasi Monte Carlo.',
  },
  {
    name: 'Himatun Ayat', repo: 'Website_Himatun_Ayat', preview: 'himatun', category: 'Web',
    type: 'Foundation Portal', tags: ['Laravel', 'Alpine.js', 'GSAP'],
    en: 'A public portal for Yayasan Himatun Ayat Bandung where visitors can explore programs, read updates and make donations.',
    id: 'Portal Yayasan Himatun Ayat Bandung untuk mengenal program yayasan, membaca kabar kegiatan, dan berdonasi.',
  },
  {
    name: 'AlgoMaze', repo: 'algomaze', preview: 'maze', category: 'Game',
    type: 'Maze Game', tags: ['C++', 'Dijkstra', 'Graphs'],
    en: 'Race the clock in a maze or press H to see the shortest path from your position to the exit.',
    id: 'Taklukkan labirin sebelum waktu habis atau tekan H untuk melihat jalur terpendek dari posisimu ke pintu keluar.',
  },
  {
    name: 'Food Note', repo: 'food-note', preview: 'food', category: 'CLI',
    type: 'Recipe Manager', tags: ['C++', 'CSV'],
    en: 'Keep a personal recipe collection in the terminal. Search saved recipes, edit ingredients and update cooking instructions.',
    id: 'Kelola koleksi resep di terminal. Cari resep yang tersimpan, ubah bahan, dan perbarui langkah memasak.',
  },
  {
    name: 'TamanBiru', repo: 'TamanBiru', preview: 'taman', category: 'CLI',
    type: 'Campus Chat', tags: ['Python', 'CLI'],
    en: 'Join the campus chat, switch to a study program room or check the leaderboard from the terminal.',
    id: 'Ikut obrolan umum kampus, masuk ke ruang program studi, atau lihat papan peringkat langsung dari terminal.',
  },
  {
    name: 'Integral Quiz', repo: 'integralquiz3', preview: 'integral', category: 'CLI',
    type: 'Integral Calculator', tags: ['Python', 'SymPy', 'SciPy'],
    en: 'Enter a function to find its antiderivative or set two bounds to calculate a definite integral.',
    id: 'Masukkan fungsi untuk mencari antiturunannya atau tentukan batas bawah dan atas untuk menghitung integral tentu.',
  },
  {
    name: 'TaMan Biru Mobile', category: 'UI/UX', preview: 'tamanbiru',
    type: 'Mobile App Design', tags: ['Figma', 'Mobile UI', 'Campus Community'],
    en: 'TaMan Biru was my first UI/UX project. I designed a campus discussion app where students can ask questions in their study program and browse posts by semester. The dashboard highlights the three most active contributors.',
    id: 'TaMan Biru adalah proyek UI/UX pertamaku. Aku merancang aplikasi diskusi kampus agar mahasiswa bisa bertanya di forum program studi dan melihat diskusi per semester. Dasbornya menampilkan tiga kontributor teraktif.',
  },
  {
    name: 'siJalur', category: 'UI/UX', preview: 'sijalur',
    type: 'Mobile App Design', tags: ['Figma', 'Mobile UI', 'Public Transit'],
    en: 'I designed siJalur to help people plan trips around Bandung. The map shows bus and train routes, and the bus screen lets riders choose a route, date and number of seats before searching for departures.',
    id: 'Aku merancang siJalur untuk membantu pengguna merencanakan perjalanan di Bandung. Peta menampilkan jalur bus dan kereta. Di layar bus, pengguna bisa memilih rute, tanggal, dan jumlah kursi sebelum mencari jadwal.',
  },
  {
    name: 'PathPlanner', category: 'UI/UX', preview: 'pathplanner',
    type: 'Mobile App Design', tags: ['Figma', 'Mobile UI', 'Route Planning'],
    en: 'I designed PathPlanner to help travelers compare routes across different modes of transport. Each option shows the travel time, total fare and transfers, with delay reports alongside the affected route.',
    id: 'Aku merancang PathPlanner agar pengguna bisa membandingkan rute yang menggabungkan beberapa moda transportasi. Tiap pilihan menampilkan waktu tempuh, total biaya, dan titik transit. Laporan keterlambatan tampil langsung di rute terkait.',
  },
]

function projectList(language: 'en' | 'id') {
  return projectCatalog.map(({ en, id, ...project }) => ({
    ...project, description: language === 'en' ? en : id,
    type: language === 'id' && project.category === 'UI/UX' ? 'Desain Aplikasi Mobile' : project.type,
  }))
}

const englishModes: Mode[] = [
  {
    title: 'About Me',
    orbit: [
      { name: 'Full-stack', type: 'Web', icon: 'code' },
      { name: 'Mobile', type: 'Apps', icon: 'mobile' },
      { name: 'AI', type: 'Artificial intelligence', icon: 'ai' },
      { name: 'UI/UX', type: 'Design', icon: 'interface' },
    ],
    icon: 'profile', label: 'About', heading: 'Software Engineering Student',
    description: 'I’m interested in full-stack web development, mobile apps, and UI/UX design. I also like exploring how AI can help people use these apps.',
    details: { Location: 'Bandung, Indonesia', Field: 'Software Engineering', Interests: 'Full-stack, mobile, AI, UI/UX' },
    tag: 'Current focus', topic: 'Combining code and design',
    copy: 'I want to build apps that people can understand the first time they use them.'
  },
  {
    title: 'Skills & Tech Stack',
    icon: 'code', label: 'Skills', heading: 'Tools & Technologies',
    description: 'I use Figma to design interfaces, React and Laravel to build web apps, and Godot to prototype games.',
    details: { Languages: 'JavaScript, PHP, Python, C++', Frontend: 'React, Tailwind CSS', Backend: 'Laravel, Blade, MySQL', Design: 'Figma', Games: 'Godot, GDScript' },
    tag: 'Workflow', topic: 'Design and development',
    copy: 'I start with sketches in Figma, turn them into a prototype, then test the interactions in the app.'
  }
]

const en = {
  mockup: {
    screens: {
      tamanbiru: ['Splash', 'Dashboard', 'RPL forum'],
      sijalur: ['Splash', 'Route map', 'Bus search'],
      pathplanner: ['Onboarding', 'Home', 'Fastest route'],
    },
    all: 'All screens', tags: 'Design focus',
  },
  journey: {
    badge: 'Best Commission Staff · Mid-Term', label: 'Education & organizations', title: 'Experience', second: 'Journey',
    intro: 'I study software engineering at UPI Cibiru. Outside the classroom, I explore how technology and entrepreneurship come together.',
    organizations: 'Campus organizations',
    present: 'Present', enrollment: 'Enrolled at UPI', commission: 'Commission Staff', business: 'Business Development Staff',
    program: 'Software Engineering · UPI Cibiru', location: 'Bekasi Regency, West Java',
  },
  rail: { label: 'Page sections', profile: 'Profile', journey: 'Journey', projects: 'Projects', awards: 'Awards' },
  home: 'Home', myProject: 'My Project',
  about: {
    label: 'About me', tools: 'Tools I use',
    drag: 'Drag to swing',
    sound: 'Sound effects',
    intro: 'I’m a software engineering student at Universitas Pendidikan Indonesia in Bandung. I’m interested in how the pieces of a web or mobile app fit together, from the backend to the interface. I’m also exploring where AI can make a task easier.',
    story: 'I usually start with a sketch in Figma. Then I build a small working version and try it out. My favorite part is spotting where a user might hesitate and making the next step clearer.',
  },
  modes: englishModes, projects: projectList('en'), title: 'Web Development & UI/UX Portfolio',
  language: 'Language', light: 'Switch to light mode', dark: 'Switch to dark mode',
  navigation: 'Main menu', more: 'View Details',
  folder: { collapse: 'Close project folder', expand: 'Open project folder', all: 'All', filter: 'Filter projects', enableSound: 'Scroll with ↓ to enable sound', touchSound: 'Tap anywhere for sound', scroll: 'Scroll to explore', view: 'View Project', cover: 'App preview', source: 'View on GitHub', stack: 'Tech stack' },
  projectTitle: 'My Projects', contact: 'Contact', close: 'Close',
  reach: {
    socials: 'Find me online', heading: 'Let’s build', emphasis: 'together', action: 'Get in touch',
    intro: 'Have a project in mind or a question about my work? Send me an email.',
    copy: 'Copy email address', copied: 'Email copied', manual: 'Select and copy the email address', top: 'Back to top',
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
    all: 'Semua layar', tags: 'Fokus desain',
  },
  journey: {
    badge: 'Best Staff Komisi · Setengah Periode', label: 'Pendidikan & organisasi', title: 'Pengalaman', second: 'Perjalanan',
    intro: 'Aku belajar Rekayasa Perangkat Lunak di UPI Cibiru. Di luar kelas, aku juga mendalami hubungan antara teknologi dan kewirausahaan.',
    organizations: 'Organisasi kampus',
    present: 'Sekarang', enrollment: 'Mulai kuliah di UPI', commission: 'Staf Komisi', business: 'Staf Pengembangan Bisnis',
    program: 'Rekayasa Perangkat Lunak · UPI Cibiru', location: 'Kabupaten Bekasi, Jawa Barat',
  },
  rail: { label: 'Bagian halaman', profile: 'Profil', journey: 'Perjalanan', projects: 'Proyek', awards: 'Prestasi' },
  home: 'Beranda', myProject: 'Proyek Saya',
  about: {
    label: 'Tentang saya', tools: 'Alat yang aku gunakan',
    drag: 'Tarik untuk mengayun',
    sound: 'Efek suara',
    intro: 'Aku mahasiswa Rekayasa Perangkat Lunak di Universitas Pendidikan Indonesia, Bandung. Aku tertarik mempelajari cara kerja aplikasi web dan mobile, mulai dari backend hingga desain antarmuka. Aku juga ingin tahu kapan AI bisa mempermudah tugas pengguna.',
    story: 'Biasanya aku mulai dari sketsa di Figma, lalu membuat dan mencoba prototipe sederhana. Bagian favoritku adalah menemukan momen saat pengguna mungkin ragu dan membuat langkah berikutnya lebih jelas.',
  },
  modes: indonesianModes, projects: projectList('id'), title: 'Portofolio Pengembangan Web & UI/UX',
  language: 'Bahasa', light: 'Aktifkan tema terang', dark: 'Aktifkan tema gelap',
  navigation: 'Menu utama', more: 'Lihat Detail',
  folder: { collapse: 'Tutup folder proyek', expand: 'Buka folder proyek', all: 'Semua', filter: 'Filter proyek', enableSound: 'Gulir dengan ↓ untuk suara', touchSound: 'Ketuk layar untuk suara', scroll: 'Gulir untuk menjelajah', view: 'Lihat Proyek', cover: 'Pratinjau aplikasi', source: 'Lihat di GitHub', stack: 'Teknologi' },
  projectTitle: 'Proyek Saya', contact: 'Kontak', close: 'Tutup',
  reach: {
    socials: 'Media sosial', heading: 'Yuk, bikin', emphasis: 'bersama', action: 'Kirim email', intro: 'Punya ide proyek atau mau tanya tentang karyaku? Kirim email ke aku.',
    copy: 'Salin alamat email', copied: 'Email disalin', manual: 'Pilih dan salin alamat email', top: 'Kembali ke atas',
  },
  photo: 'Foto profil Raden Hamizan Rizky Kusuma',
}

export const translations = { en, id }
export type Language = keyof typeof translations
export const CopyContext = createContext(en)
export const useCopy = () => useContext(CopyContext)



