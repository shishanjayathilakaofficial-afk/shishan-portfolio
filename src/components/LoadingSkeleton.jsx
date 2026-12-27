import IosSpinner from './IosSpinner'

function getDefaultLabel(variant) {
  if (variant === 'detail') return 'Opening case study…'
  if (variant === 'cv') return 'Preparing ATS CV…'
  if (variant === 'admin') return 'Opening Admin Studio…'
  if (variant === 'home') return 'Loading portfolio…'
  return 'Loading…'
}

export default function LoadingSkeleton({ variant = 'section', label }) {
  const hudLabel = label || getDefaultLabel(variant)

  return (
    <div className={`pf-skel-page pf-skel-page--${variant}`} role="status" aria-live="polite" aria-label={hudLabel}>
      <div className="pf-ios-hud" aria-hidden="true">
        <IosSpinner size="sm" />
        <span>{hudLabel}</span>
      </div>

      {variant === 'cv' ? (
        <div className="lg lg--card pf-skel-cv">
          <span className="pf-skel pf-skel--title" />
          <span className="pf-skel pf-skel--line-md" />
          <div className="pf-skel-divider" />
          <span className="pf-skel pf-skel--kicker" />
          <span className="pf-skel pf-skel--line-lg" />
          <span className="pf-skel pf-skel--line-sm" />
          <div className="pf-skel-divider" />
          <span className="pf-skel pf-skel--kicker" />
          <span className="pf-skel pf-skel--line-lg" />
          <span className="pf-skel pf-skel--line-md" />
          <span className="pf-skel pf-skel--line-sm" />
        </div>
      ) : variant === 'detail' ? (
        <>
          <div className="pf-skel-head">
            <span className="pf-skel pf-skel--pill" />
          </div>
          <div className="lg lg--card pf-skel-detail">
            <span className="pf-skel pf-skel--hero-media" />
            <span className="pf-skel pf-skel--kicker" />
            <span className="pf-skel pf-skel--title" />
            <span className="pf-skel pf-skel--line-lg" />
            <span className="pf-skel pf-skel--line-md" />
            <div className="pf-skel-pills">
              <span className="pf-skel pf-skel--kpi" />
              <span className="pf-skel pf-skel--kpi" />
              <span className="pf-skel pf-skel--kpi" />
            </div>
          </div>
        </>
      ) : variant === 'admin' ? (
        <div className="pf-skel-admin-wrap">
          <div className="lg lg--card pf-skel-banner">
            <div className="pf-skel-pills">
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
            </div>
            <span className="pf-skel pf-skel--line-lg" />
            <span className="pf-skel pf-skel--line-md" />
          </div>
          <div className="pf-skel-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="lg lg--card pf-skel-card" style={{ '--pf-skel-i': i }}>
                <span className="pf-skel pf-skel--line-md" />
                <span className="pf-skel pf-skel--line-sm" />
              </div>
            ))}
          </div>
        </div>
      ) : variant === 'home' ? (
        <>
          <div className="lg lg--card pf-skel-banner pf-skel-banner--hero">
            <span className="pf-skel pf-skel--pill" />
            <span className="pf-skel pf-skel--title" />
            <span className="pf-skel pf-skel--line-lg" />
            <span className="pf-skel pf-skel--line-md" />
            <div className="pf-skel-pills">
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
            </div>
          </div>

          <div className="pf-skel-stats">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="lg lg--card pf-skel-stat" style={{ '--pf-skel-i': i }}>
                <span className="pf-skel pf-skel--stat-val" />
                <span className="pf-skel pf-skel--line-sm" />
              </div>
            ))}
          </div>

          <div className="pf-skel-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="lg lg--card pf-skel-card" style={{ '--pf-skel-i': i }}>
                <span className="pf-skel pf-skel--media" />
                <span className="pf-skel pf-skel--line-md" />
                <span className="pf-skel pf-skel--line-sm" />
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="pf-skel-head">
            <span className="pf-skel pf-skel--kicker" />
            <span className="pf-skel pf-skel--title" />
          </div>

          <div className="lg lg--card pf-skel-banner">
            <span className="pf-skel pf-skel--line-lg" />
            <span className="pf-skel pf-skel--line-md" />
            <div className="pf-skel-pills">
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
              <span className="pf-skel pf-skel--pill" />
            </div>
          </div>

          <div className="pf-skel-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="lg lg--card pf-skel-card" style={{ '--pf-skel-i': i }}>
                <span className="pf-skel pf-skel--media" />
                <span className="pf-skel pf-skel--line-md" />
                <span className="pf-skel pf-skel--line-sm" />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
