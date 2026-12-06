/* Graduation cap drawn as plain SVG shapes. Same geometry as public/icon.svg. */
export default function CapIcon({ size = 24, color = 'currentColor', ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill={color} aria-hidden="true" {...rest}>
      <polygon points="50,22 92,40 50,58 8,40" />
      <polygon points="26,53.7 50,64 74,53.7 74,70 62,77 38,77 26,70" />
      <rect x="90.8" y="40" width="2.4" height="22" rx="1.2" />
      <circle cx="92" cy="64" r="4" />
    </svg>
  )
}
