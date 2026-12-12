import { FiSearch, FiX } from 'react-icons/fi'

function SearchBar({
  value,
  onChange,
  placeholder = 'Search tasks...',
  className = '',
  ariaLabel = 'Search tasks',
}) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <FiSearch
        className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-9 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
        >
          <FiX className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

export default SearchBar
