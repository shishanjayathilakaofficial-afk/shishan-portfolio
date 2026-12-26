import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { useContent } from '../context/ContentContext'
import { buildAtsPlainText, buildCvModel, formatRolePeriod } from '../lib/cv'

export default function CvPage() {
  const content = useContent()
  const [includeMini, setIncludeMini] = useState(content.cvConfig?.includeMiniProjects !== false)
  const [includeNda, setIncludeNda] = useState(content.cvConfig?.includeNdaNote !== false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setIncludeMini(content.cvConfig?.includeMiniProjects !== false)
    setIncludeNda(content.cvConfig?.includeNdaNote !== false)
  }, [content.cvConfig?.includeMiniProjects, content.cvConfig?.includeNdaNote])

  const overrides = {
    includeMiniProjects: includeMini,
    includeNdaNote: includeNda,
  }
  const model = buildCvModel(content, overrides)
  const safeFileBase = `${model.name.replace(/[^a-zA-Z0-9]+/g, '_')}_ATS_CV`

  function handlePrintPdf() {
    const prevTitle = document.title
    document.title = safeFileBase
    window.print()
    window.setTimeout(() => {
      document.title = prevTitle
    }, 600)
  }

  function handleDownloadTxt() {
    const text = buildAtsPlainText(content, overrides)
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${safeFileBase}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  async function handleCopyText() {
    const text = buildAtsPlainText(content, overrides)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      handleDownloadTxt()
    }
  }

  const allProjects = [...model.corporateProjects, ...model.miniProjects]

  return (
    <div className="pf-cv-wrap">
      <div className="lg lg--sheet pf-cv-toolbar no-print">
        <div className="pf-cv-toolbar__left">
          <Link to="/" className="pf-back-link pf-cv-toolbar__back">
            <Icon name="chevron-left" className="ic" />
            Back to Portfolio
          </Link>
          <div>
            <p className="pf-kicker">Auto-synced · Single-column standard format</p>
            <h1 className="pf-cv-toolbar__title">ATS-Friendly CV</h1>
          </div>
        </div>

        <div className="pf-cv-toolbar__right">
          <div className="pf-cv-toolbar__toggles">
            <label className="pf-cv-toggle">
              <input
                type="checkbox"
                checked={includeMini}
                onChange={(e) => setIncludeMini(e.target.checked)}
              />
              <span>Mini Projects</span>
            </label>
            <label className="pf-cv-toggle">
              <input
                type="checkbox"
                checked={includeNda}
                onChange={(e) => setIncludeNda(e.target.checked)}
              />
              <span>NDA Note</span>
            </label>
          </div>

          <div className="pf-cv-toolbar__actions">
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              onClick={handleCopyText}
            >
              <Icon name={copied ? 'check' : 'file-text'} className="ic" />
              {copied ? 'Copied ATS Text' : 'Copy Text'}
            </button>
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              onClick={handleDownloadTxt}
            >
              <Icon name="download" className="ic" />
              .TXT
            </button>
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
              onClick={handlePrintPdf}
            >
              <Icon name="download" className="ic" />
              Download ATS PDF
            </button>
          </div>
        </div>
      </div>

      {/* Pure single-column machine-parseable ATS A4 document */}
      <article className="cv-sheet" aria-label="ATS-Friendly Curriculum Vitae">
        <header className="cv-header">
          <h1 className="cv-name">{model.name}</h1>
          <p className="cv-headline">{model.headline}</p>
          {model.contactItems.length ? (
            <p className="cv-contact">{model.contactItems.join('  |  ')}</p>
          ) : null}
        </header>

        <section className="cv-section">
          <h2 className="cv-section__title">Professional Summary</h2>
          <p className="cv-text">{model.summary}</p>
        </section>

        {model.experience.length ? (
          <section className="cv-section">
            <h2 className="cv-section__title">Work Experience</h2>
            {model.experience.map((exp) => {
              const bullets = String(exp.description || '')
                .split('\n')
                .map((s) => s.replace(/^[-•*]\s*/, '').trim())
                .filter(Boolean)
              const subMeta = [exp.company, exp.employmentType, exp.location, exp.workMode]
                .filter(Boolean)
                .join(' · ')
              return (
                <div key={exp.id} className="cv-entry">
                  <div className="cv-entry__head">
                    <h3 className="cv-entry__role">{exp.role}</h3>
                    <span className="cv-entry__date">{formatRolePeriod(exp.startDate, exp.endDate)}</span>
                  </div>
                  {subMeta ? <p className="cv-entry__org">{subMeta}</p> : null}
                  {bullets.length ? (
                    <ul className="cv-bullets">
                      {bullets.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  ) : null}
                  {Array.isArray(exp.highlights) && exp.highlights.length ? (
                    <p className="cv-meta-line">
                      <strong>Core Stack:</strong> {exp.highlights.join(', ')}
                    </p>
                  ) : null}
                </div>
              )
            })}
          </section>
        ) : null}

        {allProjects.length ? (
          <section className="cv-section">
            <h2 className="cv-section__title">Selected Engineering Projects</h2>
            {model.includeNdaNote ? (
              <p className="cv-note">
                Note: Corporate manufacturing deliverables are abstracted to respect client NDA; system architectures,
                protocols, and quantified improvements reflect actual production delivery.
              </p>
            ) : null}
            {allProjects.map((project) => {
              const kpiSummary = project.resolvedKpis
                .map((k) => {
                  if (k.key === 'cost') {
                    return `Cost Saved: ${k.heroValue} (${k.subBadge})`
                  }
                  return `${k.shortLabel}: ${k.heroValue}${
                    k.hasComparison ? ` (${k.beforeDisplay} to ${k.afterDisplay})` : ''
                  }`
                })
                .join('  |  ')

              return (
                <div key={project.id} className="cv-entry">
                  <div className="cv-entry__head">
                    <h3 className="cv-entry__role">
                      {project.title}
                      {project.category ? <span className="cv-entry__cat"> — {project.category}</span> : null}
                    </h3>
                    <span className="cv-entry__date">
                      {project.kind === 'mini' ? 'Engineering Tool' : 'Industrial Delivery'}
                    </span>
                  </div>
                  <ul className="cv-bullets">
                    {project.description ? <li>{project.description}</li> : null}
                    {Array.isArray(project.architecture) && project.architecture.length ? (
                      <li>
                        <strong>System Architecture:</strong> {project.architecture.join(' → ')}
                      </li>
                    ) : null}
                    {project.solution ? (
                      <li>
                        <strong>Implementation:</strong> {project.solution}
                      </li>
                    ) : null}
                    {kpiSummary ? (
                      <li>
                        <strong>Quantified Impact:</strong> {kpiSummary}
                      </li>
                    ) : null}
                  </ul>
                </div>
              )
            })}
          </section>
        ) : null}

        {model.techAreas.length || model.extraSkills.length ? (
          <section className="cv-section">
            <h2 className="cv-section__title">Technical Skills</h2>
            <div className="cv-skills-list">
              {model.techAreas.map((area) => (
                <p key={area.id} className="cv-skill-row">
                  <strong>{area.title}:</strong> {area.items.join(', ')}
                </p>
              ))}
              {model.extraSkills.length ? (
                <p className="cv-skill-row">
                  <strong>Additional Engineering Skills:</strong> {model.extraSkills.join(', ')}
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        {model.education.length ? (
          <section className="cv-section">
            <h2 className="cv-section__title">Education</h2>
            {model.education.map((edu) => (
              <div key={edu.id} className="cv-entry">
                <div className="cv-entry__head">
                  <h3 className="cv-entry__role">{edu.degree}</h3>
                  {edu.period ? <span className="cv-entry__date">{edu.period}</span> : null}
                </div>
                <p className="cv-entry__org">
                  {[edu.institution, edu.location].filter(Boolean).join(' · ')}
                </p>
                {edu.details ? <p className="cv-text">{edu.details}</p> : null}
              </div>
            ))}
          </section>
        ) : null}

        {model.certifications.length ? (
          <section className="cv-section">
            <h2 className="cv-section__title">Certifications &amp; Licenses</h2>
            <ul className="cv-bullets">
              {model.certifications.map((cert) => (
                <li key={cert.id}>
                  <strong>{cert.name}</strong>
                  {cert.issuer ? ` — ${cert.issuer}` : ''}
                  {cert.year ? ` (${cert.year})` : ''}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {model.languages.length ? (
          <section className="cv-section">
            <h2 className="cv-section__title">Languages</h2>
            <p className="cv-text">
              {model.languages
                .map((l) => `${l.name}${l.level ? ` (${l.level})` : ''}`)
                .join('  |  ')}
            </p>
          </section>
        ) : null}
      </article>
    </div>
  )
}
