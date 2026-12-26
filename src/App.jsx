import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ContentProvider } from './context/ContentContext'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminLogin from './pages/admin/AdminLogin'
import RequireAuth from './pages/admin/RequireAuth'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'
import SkillDetailPage from './pages/SkillDetailPage'
import TechAreaDetailPage from './pages/TechAreaDetailPage'

export default function App() {
  return (
    <BrowserRouter>
      <ContentProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/corporate" element={<SectionPage slug="corporate" />} />
          <Route path="/mini-projects" element={<SectionPage slug="mini-projects" />} />
          <Route path="/experience" element={<SectionPage slug="experience" />} />
          <Route path="/skills" element={<SectionPage slug="skills" />} />
          <Route path="/skills/:id" element={<SkillDetailPage />} />
          <Route path="/technologies" element={<SectionPage slug="technologies" />} />
          <Route path="/technologies/:id" element={<TechAreaDetailPage />} />
          <Route path="/about" element={<SectionPage slug="about" />} />
          <Route path="/contact" element={<SectionPage slug="contact" />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminDashboard />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ContentProvider>
    </BrowserRouter>
  )
}
