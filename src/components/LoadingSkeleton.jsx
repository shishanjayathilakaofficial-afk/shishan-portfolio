export default function LoadingSkeleton() {
  return (
    <div className="pf-skel-page" role="status" aria-label="Loading content">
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
    </div>
  )
}
