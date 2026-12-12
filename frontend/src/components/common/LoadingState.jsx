function LoadingState({ label = 'Loading...' }) {
  return (
    <div
      className="flex items-center justify-center gap-3 px-4 py-10 text-sm text-[#64748B]"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-[#BFDBFE] border-t-[#2563EB]"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  )
}

export default LoadingState
