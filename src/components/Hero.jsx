import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function Hero() {
  const { profile } = useContent()

  return (
    <section className="pf-hero" id="home">
      <div className="pf-hero__copy">
        {profile.available ? (
          <p className="pf-status">
            <span className="pf-status__dot" />
            Available for new opportunities
          </p>
        ) : null}

        <h1 className="pf-hero__title">
          Hi, I&apos;m <span>{profile.name}</span>
        </h1>

        <p className="pf-hero__role">An {profile.role}</p>
        <p className="pf-hero__bio">{profile.bio}</p>

        <div className="pf-hero__cta">
          <Link to="/corporate" className="lg lg--capsule lg--interactive lg-btn pf-btn-primary">
            View My Work
            <Icon name="chevron-right" className="ic" />
          </Link>
          <a href={profile.cvUrl || '#'} className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost">
            <Icon name="download" className="ic" />
            Download CV
          </a>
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
            />
          </div>
          <div className="pf-portrait__chip">
            <Icon name="cpu" className="ic" />
            <span>{profile.badge}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
