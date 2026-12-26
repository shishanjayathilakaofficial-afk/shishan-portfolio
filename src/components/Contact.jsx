import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

const ADMIN_UNLOCK_CLICKS = 5
const ADMIN_UNLOCK_HINT_AT = 4
const ADMIN_UNLOCK_WINDOW_MS = 5000

function hasRealGithub(url) {
  if (!url) return false
  const v = String(url).trim().replace(/\/+$/, '')
  return /^https?:\/\/(www\.)?github\.com\/[^/]+/i.test(v)
}

function hasRealEmail(url) {
  if (!url) return false
  const v = String(url).trim().toLowerCase()
  return Boolean(v && !v.includes('example.com'))
}

export default function Contact() {
  const { profile, siteIcons } = useContent()
  const navigate = useNavigate()
  const emailReady = hasRealEmail(profile.email)
  const githubReady = hasRealGithub(profile.github)
  const clickTimesRef = useRef([])
  const resetTimerRef = useRef(null)
  const [remainingClicks, setRemainingClicks] = useState(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)
    }
  }, [])

  function handleCopyrightClick() {
    const now = Date.now()
    const recent = clickTimesRef.current.filter((t) => now - t <= ADMIN_UNLOCK_WINDOW_MS)
    recent.push(now)
    clickTimesRef.current = recent

    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)

    if (recent.length >= ADMIN_UNLOCK_CLICKS) {
      clickTimesRef.current = []
      setRemainingClicks(null)
      navigate('/admin')
      return
    }

    const left = ADMIN_UNLOCK_CLICKS - recent.length
    if (recent.length >= ADMIN_UNLOCK_HINT_AT) {
      setRemainingClicks(left)
    } else {
      setRemainingClicks(null)
    }

    const expiresIn = Math.max(50, ADMIN_UNLOCK_WINDOW_MS - (now - recent[0]))
    resetTimerRef.current = window.setTimeout(() => {
      const checkNow = Date.now()
      const stillRecent = clickTimesRef.current.filter((t) => checkNow - t <= ADMIN_UNLOCK_WINDOW_MS)
      clickTimesRef.current = stillRecent
      if (stillRecent.length >= ADMIN_UNLOCK_HINT_AT && stillRecent.length < ADMIN_UNLOCK_CLICKS) {
        setRemainingClicks(ADMIN_UNLOCK_CLICKS - stillRecent.length)
      } else {
        setRemainingClicks(null)
      }
    }, expiresIn)
  }

  return (
    <section className="pf-contact" id="contact">
      <div className="lg lg--sheet pf-contact__card">
        <div>
          <p className="pf-kicker">Contact</p>
          <h2 className="pf-section-title">{profile.contactHeadline || "Let's build something useful"}</h2>
          <p>{profile.contactText}</p>
        </div>
        <div className="pf-contact__actions">
          {emailReady ? (
            <a href={profile.email} className="lg lg--capsule lg--interactive lg-btn pf-btn-primary">
              <Icon name={siteIcons?.contactSend || 'send'} className="ic" />
              Get in touch
            </a>
          ) : (
            <a href="#home" className="lg lg--capsule lg--interactive lg-btn pf-btn-primary">
              <Icon name={siteIcons?.contactSend || 'send'} className="ic" />
              Back to profile
            </a>
          )}
          {githubReady ? (
            <a
              href={profile.github}
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          ) : null}
        </div>
      </div>

      <footer className="pf-footer">
        <p className="pf-footer__copy" onClick={handleCopyrightClick}>
          © {new Date().getFullYear()} {profile.name}
        </p>
        {remainingClicks !== null ? (
          <span className="pf-footer__hint" role="status" aria-live="polite">
            {remainingClicks} more {remainingClicks === 1 ? 'click' : 'clicks'} to open login
          </span>
        ) : null}
      </footer>
    </section>
  )
}
