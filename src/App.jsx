import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import LoadingSkeleton from './components/LoadingSkeleton'
import SiteShell from './components/SiteShell'
import { ContentProvider } from './context/ContentContext'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'

const loadProjectDetail = () => import('./pages/ProjectDetailPage')
const loadSkillDetail = () => import('./pages/SkillDetailPage')
const loadTechAreaDetail = () => import('./pages/TechAreaDetailPage')
const loadCvPage = () => import('./pages/CvPage')
const loadAdminDashboard = () => import('./pages/admin/AdminDashboard')
const loadAdminLogin = () => import('./pages/admin/AdminLogin')
const loadRequireAuth = () => import('./pages/admin/RequireAuth')

const ProjectDetailPage = lazy(loadProjectDetail)
const SkillDetailPage = lazy(loadSkillDetail)
const TechAreaDetailPage = lazy(loadTechAreaDetail)
const CvPage = lazy(loadCvPage)
const AdminDashboard = lazy(loadAdminDashboard)
const AdminLogin = lazy(loadAdminLogin)
const RequireAuth = lazy(loadRequireAuth)

function PublicRoutes({ location }) {
  return (
    <Routes location={location}>
      <Route path="/" element={<HomePage />} />
      <Route path="/corporate" element={<SectionPage slug="corporate" />} />
      <Route path="/mini-projects" element={<SectionPage slug="mini-projects" />} />
      <Route path="/projects/:id" element={<ProjectDetailPage />} />
      <Route path="/experience" element={<SectionPage slug="experience" />} />
      <Route path="/skills" element={<SectionPage slug="skills" />} />
      <Route path="/skills/:id" element={<SkillDetailPage />} />
      <Route path="/technologies" element={<SectionPage slug="technologies" />} />
      <Route path="/technologies/:id" element={<TechAreaDetailPage />} />
      <Route path="/about" element={<SectionPage slug="about" />} />
      <Route path="/contact" element={<SectionPage slug="contact" />} />
      <Route path="/cv" element={<CvPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function AdminFallback() {
  return (
    <div className="pf-app adm-app">
      <main className="pf-main">
        <LoadingSkeleton variant="admin" label="Opening Admin Studio…" />
      </main>
    </div>
  )
}

function AppRouter() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  // Warm public lazy route chunks when the browser is idle so navigating feels instant
  useEffect(() => {
    if (isAdmin) return
    const warm = () => {
      loadProjectDetail().catch(() => {})
      loadCvPage().catch(() => {})
      loadSkillDetail().catch(() => {})
      loadTechAreaDetail().catch(() => {})
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 2200 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = window.setTimeout(warm, 900)
    return () => window.clearTimeout(timer)
  }, [isAdmin])

  if (isAdmin) {
    return (
      <Suspense fallback={<AdminFallback />}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminDashboard />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    )
  }

  return <SiteShell renderRoutes={(loc) => <PublicRoutes location={loc} />} />
}

export default function App() {
  return (
    <BrowserRouter>
      <ContentProvider>
        <AppRouter />
      </ContentProvider>
    </BrowserRouter>
  )
}
