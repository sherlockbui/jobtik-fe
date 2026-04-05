import React, { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Skeleton, Card } from 'antd'
import i18next from 'i18next'
import PrivateRoute from './PrivateRoute'
import { ROUTE_PATH } from './routePath'
import { ScrollToTop } from '../components/ScrollToTop'
import { useSelector } from 'react-redux'
import { routes } from './index'
import AppErrorBoundary from '../components/feedback/ErrorBoundary'
import { setCookie, getCookie } from '../utils/cookie'

const PublicLayout = React.lazy(() => import('../components/layouts/PublicLayout'))
const PrivateLayout = React.lazy(() => import('../components/layouts/PrivateLayout'))
const LoginPage = React.lazy(() => import('../pages/login'))
const Page404 = React.lazy(() => import('../pages/exception/404'))
const ForgotPasswordPage = React.lazy(() => import('../pages/forgotPassword'))
const ResetPasswordPage = React.lazy(() => import('../pages/resetPassword'))
export const AppRouter = () => {
  const auth = useSelector(selector => selector.auth)

  useEffect(() => {
    const savedLanguage = getCookie('user_language') || 'vn'
    i18next.changeLanguage(savedLanguage).then(() => {
      setCookie('user_language', savedLanguage, 365)
    })
  }, [])

  return (
    <BrowserRouter>
      <AppErrorBoundary>
        <ScrollToTop />
        <React.Suspense
          fallback={
            <div style={{ padding: '24px' }}>
              <Card>
                <Skeleton active paragraph={{ rows: 10 }} title={{ width: '60%' }} />
              </Card>
            </div>
          }
        >
          <Routes>
            <Route path={ROUTE_PATH.PUBLIC_PAGE} element={<PublicLayout />}>
              <Route exact path={ROUTE_PATH.LOGIN_PAGE} name="Login" element={<LoginPage />} />
              <Route
                exact
                path={ROUTE_PATH.FORGOT_PASSWORD_PAGE}
                name="Forgot Password"
                element={<ForgotPasswordPage />}
              />
              <Route
                exact
                path={ROUTE_PATH.RESET_PASSWORD_PAGE}
                name="Reset Password"
                element={<ResetPasswordPage />}
              />
            </Route>
            <Route
              path={ROUTE_PATH.HOME_PAGE}
              element={
                <PrivateRoute>
                  <PrivateLayout />
                </PrivateRoute>
              }
            >
              {routes.map((route, idx) => {
                if (route.unCheckPermission || (auth?.permissions && auth?.permissions.includes(route.permissionKey))) {
                  const Component = route.component
                  return Component && <Route key={idx} path={route.path} element={<Component />} />
                }
                return <Route key={idx} path={ROUTE_PATH.STAR_PAGE} element={<Page404 />} />
              })}
            </Route>
          </Routes>
        </React.Suspense>
      </AppErrorBoundary>
    </BrowserRouter>
  )
}
