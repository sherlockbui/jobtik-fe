import { Navigate } from 'react-router-dom'
import { ROUTE_PATH } from './routePath'
import { useSelector, useDispatch } from 'react-redux'
import { getAuthToken, getRefreshToken } from '../utils/cookie'
import { useEffect } from 'react'
import { setTokens } from '../store/authSlice'

const PrivateRoute = ({ children }) => {
  const auth = useSelector(selector => selector.auth)
  const dispatch = useDispatch()

  // Check tokens from cookie if Redux state doesn't have them (for new tabs)
  useEffect(() => {
    if (!auth?.accessToken) {
      const tokenFromCookie = getAuthToken()
      const refreshTokenFromCookie = getRefreshToken()
      if (tokenFromCookie) {
        // Restore tokens from cookie to Redux state
        dispatch(setTokens({ accessToken: tokenFromCookie, refreshToken: refreshTokenFromCookie }))
      }
    }
  }, [auth?.accessToken, dispatch])

  // Check both Redux state and cookie
  const hasToken = auth?.accessToken || getAuthToken()

  // Nếu chưa đăng nhập, chuyển hướng về trang login
  if (!hasToken) {
    return <Navigate to={ROUTE_PATH.LOGIN_PAGE} />
  }

  // Nếu đã đăng nhập, hiển thị component được bảo vệ
  return children
}

export default PrivateRoute
