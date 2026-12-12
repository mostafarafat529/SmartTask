import { FiCheckCircle, FiCircle, FiClock } from 'react-icons/fi'

const statusConfig = {
  completed: {
    label: 'Completed',
    classes: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
    Icon: FiCheckCircle,
  },
  'in-progress': {
    label: 'In Progress',
    classes: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    Icon: FiClock,
  },
  pending: {
    label: 'Pending',
    classes: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]',
    Icon: FiCircle,
  },
}

function StatusBadge({ status = 'pending' }) {
  const { label, classes, Icon } = statusConfig[status] || statusConfig.pending

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}

export default StatusBadge
