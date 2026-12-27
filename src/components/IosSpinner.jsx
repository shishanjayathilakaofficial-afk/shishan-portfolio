const PETALS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

export default function IosSpinner({ size = 'md', label, className = '' }) {
  return (
    <span
      className={`pf-ios-spinner pf-ios-spinner--${size} ${className}`.trim()}
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      {PETALS.map((i) => (
        <span key={i} className="pf-ios-spinner__blade" style={{ '--pf-blade': i }} />
      ))}
    </span>
  )
}
