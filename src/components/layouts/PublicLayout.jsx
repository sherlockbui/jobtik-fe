import React, { Suspense, useEffect } from 'react'
import { Outlet, useSearchParams, useNavigate } from 'react-router-dom'
import { Skeleton } from 'antd'
import { clearAllAuthStorage, getAuthToken } from '../../utils/cookie'
import { ROUTE_PATH } from '../../routes/routePath'
const PublicLayout = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  useEffect(() => {
    if (searchParams.get('session_expired') === '1') {
      clearAllAuthStorage()
      navigate(ROUTE_PATH.LOGIN_PAGE, { replace: true })
      return
    }
    const tokenFromCookie = getAuthToken()
    if (tokenFromCookie) {
      navigate(ROUTE_PATH.HOME_PAGE, { replace: true })
    }
  }, [navigate, searchParams])

  return (
    <section className="login-layout-section">
      <div className="login-layout-container">
        {/* Gradient border top */}
        <div className="login-layout-gradient-border" />
        <div className="login-layout-content">
          <Suspense
            fallback={
              <div style={{ padding: '40px' }}>
                <Skeleton active paragraph={{ rows: 4 }} title={{ width: '60%' }} />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </div>
      </div>
      {/* Footer copyright */}
      <div className="login-layout-footer">
        <p>© 2026 Produced by JobTik Corporation.</p>
      </div>
    </section>
  )
}

export default PublicLayout
