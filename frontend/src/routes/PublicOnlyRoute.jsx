import { Navigate, Outlet } from 'react-router-dom'
import LoadingState from '../components/common/LoadingState'
import { useAuth } from '../context/AuthContext'

function PublicOnlyRoute() {
  const { isAuthenticated, authLoading } = useAuth()

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <LoadingState label="Checking your session..." />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default PublicOnlyRoute
