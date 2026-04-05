import React from 'react'

import { Button, Checkbox, Form, Input, App } from 'antd'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { login } from '../../services/Api'
import { useContextGlobal } from '../../hooks/useContext'
import { ROUTE_PATH } from '../../routes/routePath'
import { setTokens } from '../../store/authSlice.jsx'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { setAuthToken, setRefreshToken } from '../../utils/cookie'
import { HTTP_STATUS } from '../../utils/constants'
const LoginPage = () => {
  const { t } = useTranslation()
  const dispatchRedux = useDispatch()
  const { state, dispatch } = useContextGlobal()
  const { notification: apiNotification } = App.useApp()

  const onFinish = data => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    login(data.username, data.password)
      .then(res => {
        if (res.status === HTTP_STATUS.OK && res.data?.access_token) {
          const accessToken = res.data.access_token
          const refreshToken = res.data.refresh_token
          const rememberMe = data.remember || false

          // Save tokens to Redux (will be persisted to session storage)
          dispatchRedux(setTokens({ accessToken, refreshToken }))

          // Save tokens to cookie only if "Remember Me" is checked
          // This ensures better security: tokens in cookie only when user explicitly chooses
          setAuthToken(accessToken, rememberMe)
          setRefreshToken(refreshToken, rememberMe)

          window.location.href = ROUTE_PATH.HOME_PAGE
        } else {
          apiNotification.error({
            description: res?.data?.message || t('auth:login.message.loginFailed')
          })
        }
      })
      .catch(err => {
        apiNotification.error({ description: t(err?.errors) || t('common:error.unknown') })
      })
      .finally(() => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      })
  }

  return (
    <>
      {/* Logo and Title Section */}
      <div className="login-header">
        <div className="login-logo-wrapper">
          <img src="/logo.svg" alt="Logo" className="login-logo" />
        </div>
        <h1 className="login-title">{t('auth:login.brandName')}</h1>
        <p className="login-subtitle">{t('auth:login.welcome')}</p>
      </div>

      {/* Form Section */}
      <div className="login-form-wrapper">
        <Form
          name="normal_login"
          initialValues={{
            remember: false
          }}
          onFinish={onFinish}
          layout="vertical"
        >
          <Form.Item name="username" label={t('auth:login.form.username')} rules={[{ required: true }]}>
            <Input
              prefix={<Icon name="User" />}
              placeholder={t('auth:login.form.username')}
              className="login-input"
              type="text"
              name="username"
              autoComplete="username"
            />
          </Form.Item>
          <Form.Item name="password" label={t('auth:login.form.password')} rules={[{ required: true }]}>
            <Input.Password
              prefix={<Icon name="Lock" />}
              type="password"
              placeholder={t('auth:login.form.passwordPlaceholder')}
              className="login-input"
              autoComplete="password"
              name="password"
            />
          </Form.Item>
          <div className="login-form-actions">
            <Form.Item name="remember" valuePropName="checked" className="mb-0">
              <Checkbox>{t('auth:login.form.rememberMe')}</Checkbox>
            </Form.Item>
            {/* <Link to={ROUTE_PATH.FORGOT_PASSWORD_PAGE} className="login-forgot-link">
              {t('auth:login.help.forgotPassword')}
            </Link> */}
          </div>
          <Form.Item className="login-button-wrapper">
            <Button block type="primary" htmlType="submit" loading={state.isLoadingButton} className="login-button">
              {t('auth:login.action.submit')}
            </Button>
          </Form.Item>
        </Form>
      </div>
      {/* Footer Section */}
      {/* <div className="login-footer">
        <div className="login-footer-content">
          <span>{t('login.cannotLogin')} </span>
          <Link to={ROUTE_PATH.SUPPORT_CONTACT} className="login-support-link">
            {t('login.supportContact')}
          </Link>
        </div>
      </div> */}
    </>
  )
}
export default LoginPage
