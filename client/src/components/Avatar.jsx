function initials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Avatar({ name, size = 'md' }) {
  return <div className={`avatar${size === 'lg' ? ' lg' : ''}`}>{initials(name)}</div>;
}
