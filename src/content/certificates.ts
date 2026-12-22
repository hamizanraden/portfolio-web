export const categories = {
  all: ['All', 'Semua'],
  achievement: ['Achievements', 'Prestasi'],
  professional: ['Professional', 'Profesional'],
  committee: ['Committee', 'Kepanitiaan'],
  training: ['Training', 'Pelatihan'],
}
export type Filter = keyof typeof categories
type Localized = readonly [string, string]

function credential<const T extends string>(
  id: T,
  category: Exclude<Filter, 'all'>,
  title: Localized,
  date: Localized,
  role: Localized,
) {
  return {
    id,
    category,
    title,
    date,
    role,
    thumb: `./certificates/thumbs/${id}.webp`,
    image: `./certificates/${id}.webp`,
  } as const
}

function committee<const T extends string>(
  id: T,
  title: string,
  date: Localized,
  role: Localized = ['Event Supervisor', 'Pengawas'],
) {
  return credential(id, 'committee', [title, title], date, role)
}

export const records = [
  credential(
    'best',
    'achievement',
    ['Best Commission Staff · Mid-Term', 'Staf Komisi Terbaik · Setengah Periode'],
    ['11 August 2026', '11 Agustus 2026'],
    ['HIMARPL', 'HIMARPL'],
  ),
  credential(
    'pbo',
    'achievement',
    ['Best Object-Oriented Programming Team · Class A', 'Kelompok PBO Terbaik · Kelas A'],
    ['2026', '2026'],
    ['Team Karibiru · 7th RPL Anniversary', 'Kelompok Karibiru · Dies Natalis RPL ke-7'],
  ),
  credential(
    'gemini',
    'professional',
    ['Gemini Certified Student · University', 'Siswa Tersertifikasi Gemini · Universitas'],
    ['Valid 14 October 2026 – 14 October 2029', 'Berlaku 14 Oktober 2026 – 14 Oktober 2029'],
    ['Google for Education', 'Google for Education'],
  ),
  credential(
    'ux',
    'training',
    ['UI/UX 101: Learn by Designing in Figma', 'UI/UX 101: Learn by Designing in Figma'],
    ['24 May 2025', '24 Mei 2025'],
    ['HIMARPL Workshop Participant', 'Partisipan Workshop HIMARPL'],
  ),
  committee('mabim-2026', 'MABIM RPL 2026', ['24 October 2026', '24 Oktober 2026']),
  committee('odwh', 'One Day with HIMARPL 2026', ['19 August 2026', '19 Agustus 2026']),
  committee(
    'lpj',
    'LPJ Setengah Periode HIMARPL 2026',
    ['11 August 2026', '11 Agustus 2026'],
    ['Publication & Documentation Staff', 'Staf Divisi Publikasi Dokumentasi'],
  ),
  committee('podcast', 'Podcast Teras 2026', ['20 June 2026', '20 Juni 2026']),
  committee('technova', 'Technova 2026', ['30 May 2026', '30 Mei 2026']),
  committee('workshop', 'Workshop RPL 2026', ['23 May 2026', '23 Mei 2026']),
  committee('makrab', 'MAKRAB RPL 2026', ['11–12 April 2026', '11–12 April 2026']),
  committee('starvion', 'STARVION 2026', ['2026', '2026']),
  committee(
    'funmatch',
    'Funmatch HIMARPL 2025',
    ['10–16 November 2025', '10–16 November 2025'],
    ['Public Relations Staff', 'Staff Divisi Hubungan Masyarakat'],
  ),
  committee(
    'mabim-2025',
    'MABIM RPL 2025',
    ['2 September 2025', '2 September 2025'],
    ['Logistics Division Member', 'Anggota Divisi Logistik'],
  ),
] as const
export type Entry = (typeof records)[number]
