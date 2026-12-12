import { FiAlertCircle, FiArrowUp, FiMinus } from 'react-icons/fi'

const priorityConfig = {
  high: {
    label: 'High',
    classes: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    Icon: FiAlertCircle,
  },
  medium: {
    label: 'Medium',
    classes: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
    Icon: FiArrowUp,
  },
  low: {
    label: 'Low',
    classes: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    Icon: FiMinus,
  },
}

function PriorityBadge({ priority = 'medium' }) {
  const { label, classes, Icon } = priorityConfig[priority] || priorityConfig.medium

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}

export default PriorityBadge
