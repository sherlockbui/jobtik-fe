import { Layout, notification } from 'antd'
import TheContent from './TheContent'
import TheLeftBar from './TheLeftBar'
import TheHeader from './TheHeader'
import axiosClient from '../../services/Api'
import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import _ from 'lodash'
import { useTranslation } from 'react-i18next'
import i18n from '../../i18n'
import { ROUTE_PATH } from '../../routes/routePath'
import { useDispatch, useSelector } from 'react-redux'
import { setPermissions, setUser } from '../../store/authSlice.jsx'
import { useBreakpoint } from '../../hooks/useBreakpoint'
import { setCookie, getCookie } from '../../utils/cookie'
import { AUTH_API } from '../../services/profileService'
import { HTTP_STATUS } from '../../utils/constants'
const PrivateLayout = () => {
  const [apiNotification, contextHolderNotification] = notification.useNotification()
  const { t } = useTranslation()
  const dispatchRedux = useDispatch()
  const auth = useSelector(selector => selector.auth)
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { isMobile, isTablet } = useBreakpoint()
  const isMobileOrTablet = isMobile || isTablet
  const hasCalledMeApi = useRef(false)

  // Initialize language from cookie on mount
  useEffect(() => {
    const cookieLanguage = getCookie('user_language')
    if (cookieLanguage && ['vn', 'en'].includes(cookieLanguage)) {
      i18n.changeLanguage(cookieLanguage)
    }
  }, [])

  // Call API /me only once when component mounts and has accessToken
  useEffect(() => {
    const callMe = async () => {
      if (!auth?.accessToken) {
        navigate(ROUTE_PATH.LOGIN_PAGE)
        return
      }

      // Only call API once
      if (hasCalledMeApi.current) {
        return
      }

      hasCalledMeApi.current = true

      try {
        const res = await axiosClient.get(AUTH_API.ME)
        if (res && res.status === HTTP_STATUS.OK) {
          let permissions = res.data.permissions.map(({ code }) => code)
          if (res.data.role && res.data.role.permissions) {
            permissions.push(...res.data.role.permissions.map(({ code }) => code))
          }
          permissions = _.uniq(permissions)
          dispatchRedux(setUser(res.data))
          dispatchRedux(setPermissions(permissions))

          // Set i18n language: prioritize cookie, then API response, then browser
          const cookieLanguage = getCookie('user_language')
          if (cookieLanguage && ['vn', 'en'].includes(cookieLanguage)) {
            // Cookie has priority - don't override if user changed language in header
            i18n.changeLanguage(cookieLanguage)
          } else if (res.data.language && ['vn', 'en'].includes(res.data.language)) {
            // Use API language if no cookie
            i18n.changeLanguage(res.data.language)
            setCookie('user_language', res.data.language, 365)
          } else {
            // If user language is null, set to Vietnamese
            i18n.changeLanguage('vn')
            setCookie('user_language', 'vn', 365)
          }
        } else {
          apiNotification.error({ description: t(res?.errors) })
        }
      } catch (err) {
        apiNotification.error({ description: t(err?.response?.data?.message) })
      }
    }

    callMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.accessToken])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  useEffect(() => {
    if (isMobileOrTablet) {
      setSidebarOpen(false)
    } else {
      setSidebarOpen(true)
    }
  }, [isMobileOrTablet])

  const closeSidebar = () => {
    if (isMobileOrTablet) {
      setSidebarOpen(false)
    }
  }

  return (
    <>
      {contextHolderNotification}
      <Layout
        hasSider
        style={{
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        <TheLeftBar
          isOpen={sidebarOpen}
          onClose={closeSidebar}
          isMobileOrTablet={isMobileOrTablet}
          onToggleSidebar={toggleSidebar}
        />
        <Layout
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            overflow: 'hidden',
            backgroundColor: '#f0f2f5'
          }}
        >
          <TheHeader onToggleSidebar={toggleSidebar} />
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <TheContent />
          </div>
        </Layout>
      </Layout>
    </>
  )
}

export default PrivateLayout
