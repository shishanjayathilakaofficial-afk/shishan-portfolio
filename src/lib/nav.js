/** Canonical site order: top → bottom */
export const SITE_NAV = [
  { id: 'home', label: 'Home', path: '/', sectionKey: 'hero' },
  { id: 'projects', label: 'Corporate', path: '/corporate', sectionKey: 'projects' },
  { id: 'mini-projects', label: 'Mini Projects', path: '/mini-projects', sectionKey: 'miniProjects' },
  { id: 'experience', label: 'Experience', path: '/experience', sectionKey: 'experience' },
  { id: 'skills', label: 'Skills', path: '/skills', sectionKey: 'skills' },
  { id: 'tech-areas', label: 'Technologies', path: '/technologies', sectionKey: 'techAreas' },
  { id: 'about', label: 'About', path: '/about', sectionKey: 'about' },
  { id: 'contact', label: 'Contact', path: '/contact', sectionKey: 'contact' },
]

export { defaultHomepage } from '../../server/techAreasSeed.js'

export function navForSections(sections) {
  return SITE_NAV.filter((link) => {
    if (link.id === 'home') return true
    return sections?.[link.sectionKey] !== false
  })
}
