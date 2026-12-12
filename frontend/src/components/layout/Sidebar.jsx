import { NavLink } from 'react-router-dom'
import { FiBarChart2, FiCheckSquare, FiCpu, FiGrid, FiX } from 'react-icons/fi'
import Logo from '../common/Logo'
import { getUserInitials } from '../../utils/user'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/tasks', label: 'My Tasks', icon: FiCheckSquare },
  { to: '/ai-assistant', label: 'AI Assistant', icon: FiCpu },
  { to: '/analytics', label: 'Analytics', icon: FiBarChart2 },
]

function Sidebar({ mobileOpen, onClose, user }) {
  const displayUser = user || { name: 'User', email: '', avatarUrl: '' }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-[#0F172A]/40 md:hidden"
          onClick={onClose}
          aria-label="Close navigation menu"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-200 md:static md:translate-x-0 ${
          mobileOpen ? 'w-64 translate-x-0' : '-translate-x-full md:w-20 lg:w-64'
        }`}
        aria-label="Primary navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4 lg:px-5">
          <div className="hidden lg:block">
            <Logo />
          </div>
          <div className="hidden w-full justify-center md:flex lg:hidden">
            <Logo compact />
          </div>
          <div className="flex w-full items-center justify-between md:hidden">
            <Logo />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="px-3 pt-4">
          <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#94A3B8] lg:block">
            Workspace
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  title={item.label}
                  className={({ isActive }) =>
                    `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors md:justify-center lg:justify-start ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#2563EB]'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="flex-1 text-left md:hidden lg:inline">{item.label}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#E2E8F0] p-3">
          <div className="flex w-full items-center gap-3 rounded-lg p-2 md:justify-center lg:justify-start">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-xs font-bold text-[#2563EB]">
              {displayUser.avatarUrl ? (
                <img src={displayUser.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                getUserInitials(displayUser)
              )}
            </div>
            <div className="min-w-0 flex-1 md:hidden lg:block">
              <p className="truncate text-sm font-semibold text-[#0F172A]">{displayUser.name}</p>
              <p className="truncate text-xs text-[#64748B]">{displayUser.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
