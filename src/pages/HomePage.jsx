import About from '../components/About'
import Contact from '../components/Contact'
import Experience from '../components/Experience'
import Hero from '../components/Hero'
import MiniProjects from '../components/MiniProjects'
import Projects from '../components/Projects'
import SiteShell from '../components/SiteShell'
import Skills from '../components/Skills'
import Stats from '../components/Stats'
import TechAreas from '../components/TechAreas'
import { useContent } from '../context/ContentContext'
import { defaultHomepage } from '../lib/nav'
import { sectionOn } from '../lib/visibility'

export default function HomePage() {
  const { sections, homepage } = useContent()
  const home = { ...defaultHomepage, ...(homepage || {}) }

  function show(key) {
    return home[key] !== false && sectionOn(sections, key === 'miniProjects' ? 'miniProjects' : key)
  }

  return (
    <SiteShell>
      {show('hero') ? <Hero /> : null}
      {show('stats') ? <Stats /> : null}
      {show('projects') ? <Projects mode="home" limit={Number(home.projectsLimit) || 3} /> : null}
      {show('miniProjects') ? <MiniProjects mode="home" limit={Number(home.miniProjectsLimit) || 3} /> : null}
      {show('experience') ? <Experience mode="home" limit={Number(home.experienceLimit) || 2} /> : null}
      {show('skills') ? <Skills mode="home" limit={Number(home.skillsLimit) || 4} /> : null}
      {show('techAreas') ? <TechAreas mode="home" limit={Number(home.techAreasLimit) || 4} /> : null}
      {show('about') ? <About /> : null}
      {show('contact') ? <Contact /> : null}
    </SiteShell>
  )
}
