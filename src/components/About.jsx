import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function About() {
  const { profile } = useContent()

  return (
    <section className="pf-about" id="about">
      <div className="lg lg--card pf-about__card pf-about__card--solo">
        <div>
          <p className="pf-kicker">About</p>
          <h2 className="pf-section-title">Clear systems for real plants</h2>
          <p className="pf-about__text">
            Based in {profile.location}, I currently work at {profile.company} as an{' '}
            {profile.companyRole}. {profile.aboutText}
          </p>
          <div className="pf-about__meta">
            <span>
              <Icon name="map-pin" className="ic" />
              {profile.location}
            </span>
            <span>
              <Icon name="factory" className="ic" />
              {profile.company}
            </span>
            <span>
              <Icon name="clock" className="ic" />
              {profile.experienceYears} years
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
