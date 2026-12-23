export function isEnabled(item) {
  return item && item.enabled !== false
}

export function sectionOn(sections, key) {
  if (!sections) return true
  return sections[key] !== false
}
