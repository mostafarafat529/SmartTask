import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi'

function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  retryLabel = 'Try again',
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-10 text-center"
      role="alert"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#EF4444]">
        <FiAlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3 font-display text-base font-semibold text-[#0F172A]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
        >
          <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
          {retryLabel}
        </button>
      )}
    </div>
  )
}

export default ErrorState
