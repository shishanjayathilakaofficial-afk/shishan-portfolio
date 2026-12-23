import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function Contact() {
  const { profile } = useContent()

  return (
    <section className="pf-contact" id="contact">
      <div className="lg lg--sheet pf-contact__card">
        <div>
          <p className="pf-kicker">Contact</p>
          <h2 className="pf-section-title">{profile.contactHeadline || "Let's build something useful"}</h2>
          <p>{profile.contactText}</p>
        </div>
        <div className="pf-contact__actions">
          <a href={profile.email} className="lg lg--capsule lg--interactive lg-btn pf-btn-primary">
            <Icon name="send" className="ic" />
            Get in touch
          </a>
          <a
            href={profile.linkedin}
            className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </div>
      </div>

      <footer className="pf-footer">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
      </footer>
    </section>
  )
}
