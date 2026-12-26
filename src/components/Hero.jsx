import { Link } from 'react-router-dom'
import Experience from './Experience'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

function hasRealCv(url) {
  if (!url) return false
  const v = String(url).trim()
  return Boolean(v && v !== '#')
}

export default function Hero({ showExperience = false, experienceLimit = 4 }) {
  const { profile, siteIcons, skills } = useContent()
  const coreStack = (skills || [])
    .filter((s) => s.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .slice(0, 6)

  const cvReady = hasRealCv(profile.cvUrl)

  return (
    <section className="pf-hero" id="home">
      <div className="pf-hero__copy">
        {profile.available ? (
          <p className="pf-status">
            <span className="pf-status__dot" />
            Available for new opportunities{profile.location ? ` · ${profile.location}` : ''}
          </p>
        ) : null}

        <h1 className="pf-hero__title">
          Hi, I&apos;m <span>{profile.name}</span>
        </h1>

        <p className="pf-hero__role">An {profile.role}</p>
        <p className="pf-hero__bio">{profile.bio}</p>

        {coreStack.length ? (
          <div className="pf-hero__stack" aria-label="Core engineering stack">
            {coreStack.map((skill) => (
              <Link
                key={skill.id}
                to={`/skills/${encodeURIComponent(skill.id)}`}
                className="pf-hero__stack-pill"
              >
                <Icon name={skill.icon || 'zap'} className="ic" />
                <span>{skill.name}</span>
              </Link>
            ))}
          </div>
        ) : null}

        <div className="pf-hero__cta">
          <Link to="/corporate" className="lg lg--capsule lg--interactive lg-btn pf-btn-primary">
            View My Work
            <Icon name={siteIcons?.heroWork || 'chevron-right'} className="ic" />
          </Link>
          {cvReady ? (
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            >
              <Icon name={siteIcons?.heroCv || 'download'} className="ic" />
              Download CV
            </a>
          ) : (
            <Link to="/contact" className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost">
              <Icon name={siteIcons?.contactSend || 'send'} className="ic" />
              Get in Touch
            </Link>
          )}
        </div>
      </div>

      <div className="pf-hero__visual">
        <div className="pf-portrait">
          <div className="pf-portrait__photo">
            <img
              src={profile.photoUrl || '/images/portrait.png'}
              alt={profile.name}
              width={333}
              height={423}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="pf-portrait__chip">
            <Icon name={siteIcons?.heroBadge || 'cpu'} className="ic" />
            <span>{profile.badge}</span>
          </div>
        </div>
      </div>

      {showExperience ? <Experience mode="hero" limit={experienceLimit} /> : null}
    </section>
  )
}
