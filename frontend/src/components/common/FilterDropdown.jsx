import { FiChevronDown } from 'react-icons/fi'

function FilterDropdown({ label, value, options, onChange, className = '' }) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <label className="sr-only">{label}</label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="h-10 appearance-none rounded-lg border border-[#E2E8F0] bg-white pl-3.5 pr-9 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        className="pointer-events-none absolute right-3 h-4 w-4 text-[#64748B]"
        aria-hidden="true"
      />
    </div>
  )
}

export default FilterDropdown
