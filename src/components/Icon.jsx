import { isImageIcon } from '../lib/icons'

export default function Icon({ name, className = 'ic', title }) {
  if (isImageIcon(name)) {
    return (
      <img
        src={name}
        alt={title || ''}
        aria-hidden={title ? undefined : true}
        className={`${className} ic--img`}
        loading="lazy"
        decoding="async"
      />
    )
  }

  return (
    <svg className={className} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title ? <title>{title}</title> : null}
      <use href={`/icons/sprite.svg#i-${name}`} />
    </svg>
  )
}
