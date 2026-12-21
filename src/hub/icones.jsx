// Ícones e ilustrações do hub, em SVG inline.

export function IconeGamepad({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true">
      <path d="M16 12h32c9 0 14 8 14 19 0 8-4 13-9 13-5 0-8-4-10-8H21c-2 4-5 8-10 8-5 0-9-5-9-13C2 20 7 12 16 12z" fill="currentColor" />
      <g fill="var(--marca-detalhe, #3d4a33)">
        <rect x="14" y="24" width="11" height="4" rx="1.5" />
        <rect x="17.5" y="20.5" width="4" height="11" rx="1.5" />
        <circle cx="45" cy="24" r="3" />
        <circle cx="51" cy="30" r="3" />
      </g>
    </svg>
  )
}

export function IconeGamepadContorno({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true">
      <path d="M16 12h32c9 0 14 8 14 19 0 8-4 13-9 13-5 0-8-4-10-8H21c-2 4-5 8-10 8-5 0-9-5-9-13C2 20 7 12 16 12z" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <g fill="currentColor">
        <rect x="17" y="24" width="10" height="3.5" rx="1.5" />
        <rect x="20.2" y="20.8" width="3.5" height="10" rx="1.5" />
        <circle cx="44" cy="24" r="2.8" />
        <circle cx="49.5" cy="29.5" r="2.8" />
      </g>
    </svg>
  )
}

export function IconeCasa() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" /></svg>
  )
}

export function IconeGrade() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </svg>
  )
}

export function IconeEngrenagem() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 4-.2 1.6 2 1.6-1.6 2.8-2.4-.8a8 8 0 0 1-1.4 1.4l.8 2.4-2.8 1.6-1.6-2a9 9 0 0 1-1.6.2l-.2 2.2h-3.2l-.2-2.2a9 9 0 0 1-1.6-.2l-1.6 2L4.6 20l.8-2.4A8 8 0 0 1 4 16.2l-2.4.8L0 14.2l2-1.6a9 9 0 0 1 0-1.2l-2-1.6L1.6 7l2.4.8A8 8 0 0 1 5.4 6.4L4.6 4 7.4 2.4l1.6 2a9 9 0 0 1 1.6-.2L11 2h3.2l.2 2.2a9 9 0 0 1 1.6.2l1.6-2L20.4 4l-.8 2.4a8 8 0 0 1 1.4 1.4l2.4-.8 1.6 2.8-2 1.6z" transform="scale(.92)" />
    </svg>
  )
}

export function IconeInfo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="11" y="10" width="2" height="7" rx="1" />
      <circle cx="12" cy="7" r="1.4" />
    </svg>
  )
}

export function IconeEstrela({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3-5.7-3.1-5.7 3.1 1.2-6.3L2.8 9.3l6.4-.8z" />
    </svg>
  )
}

export function IconeMarcador({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
    </svg>
  )
}

export function IconeMenu() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="2" rx="1" />
      <rect x="3" y="11" width="18" height="2" rx="1" />
      <rect x="3" y="16" width="18" height="2" rx="1" />
    </svg>
  )
}

export function IconePerfil() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7z" /></svg>
  )
}

export function IconeDado({ className }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="6" width="36" height="36" rx="10" fill="#3d4a33" />
      <g fill="#f6ecd6">
        <circle cx="17" cy="17" r="3" />
        <circle cx="31" cy="17" r="3" />
        <circle cx="24" cy="24" r="3" />
        <circle cx="17" cy="31" r="3" />
        <circle cx="31" cy="31" r="3" />
      </g>
    </svg>
  )
}

export function IconeCaneca({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 56" aria-hidden="true">
      <path d="M12 14h32v26a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#f3e6c8" stroke="#b9a377" strokeWidth="2.5" />
      <path d="M44 20h6a8 8 0 0 1 0 16h-6" fill="none" stroke="#b9a377" strokeWidth="2.5" />
      <path d="M20 6c0 4 4 4 4 8M30 4c0 4 4 4 4 8" fill="none" stroke="#b9a377" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="30" r="1.6" fill="#6b5b47" />
      <circle cx="32" cy="30" r="1.6" fill="#6b5b47" />
      <path d="M26 35c2 2 4 2 6 0" fill="none" stroke="#6b5b47" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Livros({ className }) {
  return (
    <svg className={className} viewBox="0 0 150 110" aria-hidden="true">
      <rect x="20" y="82" width="110" height="18" rx="5" fill="#6d7a52" />
      <rect x="20" y="82" width="8" height="18" rx="4" fill="#8a9669" />
      <rect x="30" y="64" width="94" height="18" rx="5" fill="#8a7a4f" />
      <rect x="30" y="64" width="8" height="18" rx="4" fill="#a5955f" />
      <rect x="16" y="46" width="104" height="18" rx="5" fill="#5c6a46" />
      <rect x="16" y="46" width="8" height="18" rx="4" fill="#77855a" />
      <path d="M70 46c0-12 4-20 14-26" fill="none" stroke="#7d8b60" strokeWidth="2" />
      <ellipse cx="86" cy="20" rx="11" ry="5" transform="rotate(-30 86 20)" fill="#7d8b60" />
      <ellipse cx="74" cy="30" rx="9" ry="4" transform="rotate(20 74 30)" fill="#94a274" />
    </svg>
  )
}
