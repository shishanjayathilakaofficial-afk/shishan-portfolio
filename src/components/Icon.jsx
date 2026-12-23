export default function Icon({ name, className = 'ic', title }) {
  return (
    <svg className={className} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title ? <title>{title}</title> : null}
      <use href={`/icons/sprite.svg#i-${name}`} />
    </svg>
  )
}
