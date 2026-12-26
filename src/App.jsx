import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import SiteShell from './components/SiteShell'
import { ContentProvider } from './context/ContentContext'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'

const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const SkillDetailPage = lazy(() => import('./pages/SkillDetailPage'))
const TechAreaDetailPage = lazy(() => import('./pages/TechAreaDetailPage'))
const CvPage = lazy(() => import('./pages/CvPage'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const RequireAuth = lazy(() => import('./pages/admin/RequireAuth'))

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

function AppRouter() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  if (isAdmin) {
    return (
      <Suspense fallback={null}>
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
