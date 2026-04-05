import React from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useNavigate, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import Page500 from '../../pages/exception/500'
import { useQueryErrorResetBoundary, useQueryClient } from '@tanstack/react-query'

function ErrorFallback() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  React.useEffect(() => {
    queryClient.clear()
    if (location.pathname !== ROUTE_PATH.SERVER_ERROR_PAGE) {
      navigate(ROUTE_PATH.SERVER_ERROR_PAGE, { replace: true })
    }
  }, [navigate, location.pathname, queryClient])
  return <Page500 />
}

function AppErrorBoundary({ children }) {
  const location = useLocation()
  const { reset } = useQueryErrorResetBoundary()
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={reset} resetKeys={[location.pathname]}>
      {children}
    </ErrorBoundary>
  )
}

export default AppErrorBoundary
