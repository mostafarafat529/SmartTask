import { Link } from 'react-router-dom'

function Logo({ compact = false, to = '/dashboard', className = '' }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${className}`}
      aria-label="SmartTask AI home"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="3.5"
            y="3.5"
            width="17"
            height="17"
            rx="4"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M8.25 12.25L10.75 14.75L16 9.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="whitespace-nowrap font-display text-[17px] font-bold tracking-tight text-[#0F172A]">
          SmartTask <span className="text-[#2563EB]">AI</span>
        </span>
      )}
    </Link>
  )
}

export default Logo
