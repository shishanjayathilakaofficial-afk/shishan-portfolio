import { Navigate } from 'react-router-dom'
import About from '../components/About'
import Contact from '../components/Contact'
import Experience from '../components/Experience'
import MiniProjects from '../components/MiniProjects'
import Projects from '../components/Projects'
import SiteShell from '../components/SiteShell'
import Skills from '../components/Skills'
import TechAreas from '../components/TechAreas'
import { useContent } from '../context/ContentContext'
import { sectionOn } from '../lib/visibility'

const pages = {
  corporate: { key: 'projects', title: 'Corporate Projects', node: <Projects mode="page" /> },
  'mini-projects': { key: 'miniProjects', title: 'Mini Projects', node: <MiniProjects mode="page" /> },
  experience: { key: 'experience', title: 'Experience', node: <Experience mode="page" /> },
  skills: { key: 'skills', title: 'Skills & Learnings', node: <Skills mode="page" /> },
  technologies: {
    key: 'techAreas',
    title: 'Mastered Industry Ready Technologies',
    node: <TechAreas mode="page" />,
  },
  about: { key: 'about', title: 'About', node: <About /> },
  contact: { key: 'contact', title: 'Contact', node: <Contact /> },
}

export default function SectionPage({ slug }) {
  const { sections } = useContent()
  const page = pages[slug]
  if (!page) return <Navigate to="/" replace />
  if (!sectionOn(sections, page.key)) return <Navigate to="/" replace />

  return (
    <SiteShell>
      <div className="pf-page-head">
        <p className="pf-kicker">Section</p>
        <h1 className="pf-section-title">{page.title}</h1>
      </div>
      {page.node}
    </SiteShell>
  )
}
