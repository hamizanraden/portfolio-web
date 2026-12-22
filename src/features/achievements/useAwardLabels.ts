import { translations, useCopy } from '../../content/data'
export function useAwardLabels() {
  const copy = useCopy()
  const lang = copy === translations.id ? 1 : 0
  return { lang, title: lang ? 'Prestasi & Sertifikasi' : 'Achievements & Certifications' }
}
