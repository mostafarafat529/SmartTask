import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiBell, FiChevronDown, FiLogOut, FiMenu, FiUser } from 'react-icons/fi'
import SearchBar from '../common/SearchBar'
import { useAuth } from '../../context/AuthContext'
import { getUserInitials } from '../../utils/user'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/tasks': 'My Tasks',
  '/ai-assistant': 'AI Assistant',
  '/analytics': 'Analytics',
  '/profile': 'Profile',
}

function Header({ onOpenMenu, user }) {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const showSearch = pathname === '/dashboard' || pathname === '/tasks'
  const pageTitle = pageTitles[pathname] || 'Dashboard'
  const displayUser = user || { name: 'User', email: '', avatarUrl: '' }

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  const handleSearchSubmit = (event) => {
    event.preventDefault()

    const params = new URLSearchParams(pathname === '/tasks' ? search : '')

    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim())
    } else {
      params.delete('search')
    }

    const queryString = params.toString()

    navigate(queryString ? `/tasks?${queryString}` : '/tasks')
  }

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] md:hidden"
        >
          <FiMenu className="h-5 w-5" />
        </button>
        <h1 className="truncate font-display text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
          {pageTitle}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {showSearch && (
          <form onSubmit={handleSearchSubmit} className="hidden sm:block">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search tasks..."
              className="w-56 lg:w-72"
              ariaLabel="Search tasks from header"
            />
          </form>
        )}

        <button
          type="button"
          disabled
          aria-label="Notifications"
          title="Notifications are not available yet"
          className="relative flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] opacity-60"
        >
          <FiBell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white py-1 pl-1.5 pr-2.5 transition-colors hover:bg-[#F8FAFC]"
          >
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-md bg-[#EFF6FF] text-[10px] font-bold text-[#2563EB]">
              {displayUser.avatarUrl ? (
                <img src={displayUser.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                getUserInitials(displayUser)
              )}
            </span>
            <span className="hidden max-w-[120px] truncate text-sm font-medium text-[#0F172A] md:inline">
              {displayUser.name.split(' ')[0]}
            </span>
            <FiChevronDown className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-lg"
            >
              <div className="border-b border-[#E2E8F0] px-4 py-3">
                <p className="truncate text-sm font-semibold text-[#0F172A]">{displayUser.name}</p>
                <p className="truncate text-xs text-[#64748B]">{displayUser.email || 'No email available'}</p>
              </div>

              <div className="p-1.5">
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                >
                  <FiUser className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#FEF2F2] hover:text-[#EF4444]"
                >
                  <FiLogOut className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
