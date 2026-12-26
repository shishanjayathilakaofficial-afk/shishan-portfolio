import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import Icon from '../../components/Icon'
import { useContent } from '../../context/ContentContext'
import { mergeCvConfig } from '../../lib/cv'

export default function AdminCv({ busy, run }) {
  const { cvConfig } = useContent()
  const [form, setForm] = useState(() => mergeCvConfig(cvConfig))

  useEffect(() => {
    setForm(mergeCvConfig(cvConfig))
  }, [cvConfig])

  function addEducation() {
    setForm((p) => ({
      ...p,
      education: [
        ...(p.education || []),
        {
          id: `edu-${Date.now()}`,
          degree: '',
          institution: '',
          location: '',
          period: '',
          details: '',
        },
      ],
    }))
  }

  function updateEducation(idx, field, val) {
    setForm((p) => ({
      ...p,
      education: p.education.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }))
  }

  function removeEducation(idx) {
    setForm((p) => ({
      ...p,
      education: p.education.filter((_, i) => i !== idx),
    }))
  }

  function addCertification() {
    setForm((p) => ({
      ...p,
      certifications: [
        ...(p.certifications || []),
        { id: `cert-${Date.now()}`, name: '', issuer: '', year: '' },
      ],
    }))
  }

  function updateCertification(idx, field, val) {
    setForm((p) => ({
      ...p,
      certifications: p.certifications.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }))
  }

  function removeCertification(idx) {
    setForm((p) => ({
      ...p,
      certifications: p.certifications.filter((_, i) => i !== idx),
    }))
  }

  function addLanguage() {
    setForm((p) => ({
      ...p,
      languages: [...(p.languages || []), { id: `lang-${Date.now()}`, name: '', level: '' }],
    }))
  }

  function updateLanguage(idx, field, val) {
    setForm((p) => ({
      ...p,
      languages: p.languages.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }))
  }

  function removeLanguage(idx) {
    setForm((p) => ({
      ...p,
      languages: p.languages.filter((_, i) => i !== idx),
    }))
  }

  return (
    <div className="adm-stack">
      <div className="adm-cv-head">
        <div>
          <h2>ATS-Friendly CV Generator</h2>
          <p className="adm-hint">
            Automatically pulls your Experience, Projects (with Productivity %, Quality %, and Cost LKR savings),
            Skills, and Technologies into a standard single-column ATS resume. Add CV-specific details below.
          </p>
        </div>
        <Link to="/cv" className="lg lg--capsule lg--interactive lg-btn pf-btn-primary">
          <Icon name="file-text" className="ic" />
          Preview &amp; Download ATS CV
        </Link>
      </div>

      <div className="adm-grid">
        <label className="adm-field">
          <span>Target Headline (optional override)</span>
          <input
            value={form.headline}
            placeholder="Automation & IoT Engineer"
            onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
          />
        </label>
        <label className="adm-field">
          <span>Phone Number</span>
          <input
            value={form.phone}
            placeholder="+94 7X XXX XXXX"
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
        </label>
        <label className="adm-field">
          <span>Portfolio Website URL</span>
          <input
            value={form.website}
            placeholder="https://shishanjay.vercel.app"
            onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
          />
        </label>
        <label className="adm-field">
          <span>Relocation / Work Authorization</span>
          <input
            value={form.workAuthorization}
            placeholder="Open to EU & International Relocation"
            onChange={(e) => setForm((p) => ({ ...p, workAuthorization: e.target.value }))}
          />
        </label>
      </div>

      <label className="adm-field">
        <span>ATS Professional Summary (leave blank to auto-generate from Profile + Experience)</span>
        <textarea
          rows={3}
          value={form.summary}
          placeholder="Results-driven Automation & IoT Engineer specializing in PLC/SCADA, Machine Vision, OPC UA, and MQTT..."
          onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
        />
      </label>

      <label className="adm-check">
        <input
          type="checkbox"
          checked={form.includeMiniProjects !== false}
          onChange={(e) => setForm((p) => ({ ...p, includeMiniProjects: e.target.checked }))}
        />
        Include Mini Projects in ATS CV by default
      </label>
      <label className="adm-check">
        <input
          type="checkbox"
          checked={form.includeNdaNote !== false}
          onChange={(e) => setForm((p) => ({ ...p, includeNdaNote: e.target.checked }))}
        />
        Include NDA-Safe disclosure note above Corporate Projects
      </label>

      {/* Education */}
      <div className="adm-kpi-editor">
        <div className="adm-kpi-card__head">
          <h3>Education</h3>
          <button
            type="button"
            className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            onClick={addEducation}
          >
            <Icon name="plus" className="ic" />
            Add Education
          </button>
        </div>
        {(form.education || []).length === 0 ? (
          <p className="adm-hint">No education entries yet. Click &quot;Add Education&quot; to include your degree.</p>
        ) : null}
        {(form.education || []).map((edu, idx) => (
          <div key={edu.id || idx} className="adm-kpi-card">
            <div className="adm-grid">
              <label className="adm-field">
                <span>Degree / Qualification</span>
                <input
                  value={edu.degree}
                  placeholder="B.Sc. (Hons) in Mechatronics / Automation Engineering"
                  onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Institution / University</span>
                <input
                  value={edu.institution}
                  placeholder="University name"
                  onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Location</span>
                <input
                  value={edu.location}
                  placeholder="Sri Lanka"
                  onChange={(e) => updateEducation(idx, 'location', e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Period</span>
                <input
                  value={edu.period}
                  placeholder="2019 – 2023"
                  onChange={(e) => updateEducation(idx, 'period', e.target.value)}
                />
              </label>
            </div>
            <label className="adm-field">
              <span>Honours / GPA / Relevant Coursework (optional)</span>
              <input
                value={edu.details}
                placeholder="Control Systems, Industrial Networking, Embedded Systems, Machine Vision"
                onChange={(e) => updateEducation(idx, 'details', e.target.value)}
              />
            </label>
            <div className="adm-actions">
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost adm-danger"
                onClick={() => removeEducation(idx)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Certifications */}
      <div className="adm-kpi-editor">
        <div className="adm-kpi-card__head">
          <h3>Certifications &amp; Licenses</h3>
          <button
            type="button"
            className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            onClick={addCertification}
          >
            <Icon name="plus" className="ic" />
            Add Certification
          </button>
        </div>
        {(form.certifications || []).length === 0 ? (
          <p className="adm-hint">Add Siemens, Rockwell, Ignition SCADA, AWS IoT, or safety certifications.</p>
        ) : null}
        {(form.certifications || []).map((cert, idx) => (
          <div key={cert.id || idx} className="adm-kpi-card">
            <div className="adm-kpi-card__nums">
              <label className="adm-field">
                <span>Certification Name</span>
                <input
                  value={cert.name}
                  placeholder="Siemens TIA Portal / Ignition SCADA"
                  onChange={(e) => updateCertification(idx, 'name', e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Issuer</span>
                <input
                  value={cert.issuer}
                  placeholder="Siemens / Inductive Automation"
                  onChange={(e) => updateCertification(idx, 'issuer', e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Year</span>
                <input
                  value={cert.year}
                  placeholder="2025"
                  onChange={(e) => updateCertification(idx, 'year', e.target.value)}
                />
              </label>
            </div>
            <div className="adm-actions">
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost adm-danger"
                onClick={() => removeCertification(idx)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Languages */}
      <div className="adm-kpi-editor">
        <div className="adm-kpi-card__head">
          <h3>Languages</h3>
          <button
            type="button"
            className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            onClick={addLanguage}
          >
            <Icon name="plus" className="ic" />
            Add Language
          </button>
        </div>
        {(form.languages || []).map((lang, idx) => (
          <div key={lang.id || idx} className="adm-kpi-card">
            <div className="adm-grid">
              <label className="adm-field">
                <span>Language</span>
                <input
                  value={lang.name}
                  placeholder="English"
                  onChange={(e) => updateLanguage(idx, 'name', e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Proficiency</span>
                <input
                  value={lang.level}
                  placeholder="Full Professional Proficiency / Native / B1"
                  onChange={(e) => updateLanguage(idx, 'level', e.target.value)}
                />
              </label>
            </div>
            <div className="adm-actions">
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost adm-danger"
                onClick={() => removeLanguage(idx)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="adm-actions">
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
          disabled={busy}
          onClick={() => run(() => api.saveCvConfig(form), 'ATS CV settings saved')}
        >
          Save CV Details
        </button>
      </div>
    </div>
  )
}
