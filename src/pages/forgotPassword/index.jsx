import React from 'react'
import { Button, Form, Input, App } from 'antd'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import { forgotPassword } from '../../services/Api'
import { ROUTE_PATH } from '../../routes/routePath'
import { useTranslation } from 'react-i18next'
import { HTTP_STATUS } from '../../utils/constants'
import { useMutation } from '@tanstack/react-query'

const ForgotPasswordPage = () => {
  const { t } = useTranslation()
  const { notification: apiNotification } = App.useApp()

  const forgotPasswordMutation = useMutation({
    mutationFn: values => forgotPassword({ username: values.username, email: values.email }),
    onSuccess: res => {
      if (res.status !== HTTP_STATUS.OK) {
        apiNotification.error({
          description: res?.data?.message || t('auth:forgotPassword.message.sendFailed')
        })
      }
    },
    onError: err => {
      apiNotification.error({ description: t(err?.errors) || t('common:error.unknown') })
    }
  })

  const onFinish = values => {
    forgotPasswordMutation.mutate(values)
  }

  if (forgotPasswordMutation.isSuccess) {
    return (
      <>
        <div className="forgot-password-header">
          <div className="forgot-password-success-icon-wrapper">
            <span className="forgot-password-success-icon-inner">
              <Icon name="Mail" size={86} />
              <span className="forgot-password-success-icon-check">
                <Icon name="Check" size={36} strokeWidth={3} />
              </span>
            </span>
          </div>
          <h1 className="forgot-password-title">{t('auth:forgotPassword.success.title')}</h1>
          <p className="forgot-password-subtitle">{t('auth:forgotPassword.success.subtitle')}</p>
        </div>
        <div className="forgot-password-form-wrapper">
          <Link to={ROUTE_PATH.LOGIN_PAGE}>
            <Button
              block
              type="primary"
              size="large"
              className="forgot-password-button"
              icon={<Icon name="ArrowLeft" size={18} />}
            >
              {t('auth:forgotPassword.action.login')}
            </Button>
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="forgot-password-header">
        <div className="forgot-password-logo-wrapper">
          <img src="/logo.svg" alt="Logo" className="forgot-password-logo" />
        </div>
        <h1 className="forgot-password-title">{t('auth:forgotPassword.title')}</h1>
        <p className="forgot-password-subtitle">{t('auth:forgotPassword.subtitle')}</p>
      </div>

      <div className="forgot-password-form-wrapper">
        <Form name="forgot_password" onFinish={onFinish} layout="vertical">
          <Form.Item name="username" label={t('auth:forgotPassword.form.username')} rules={[{ required: true }]}>
            <Input
              prefix={<Icon name="User" />}
              placeholder={t('auth:forgotPassword.form.username')}
              className="forgot-password-input"
              type="text"
              name="username"
              autoComplete="username"
            />
          </Form.Item>
          <Form.Item name="email" label={t('auth:forgotPassword.form.email')} rules={[{ required: true }]}>
            <Input
              prefix={<Icon name="Mail" />}
              placeholder={t('auth:forgotPassword.form.email')}
              className="forgot-password-input"
              type="email"
              name="email"
              autoComplete="email"
            />
          </Form.Item>
          <div className="forgot-password-form-actions">
            <Link to={ROUTE_PATH.LOGIN_PAGE} className="login-form-actions-link">
              {t('auth:forgotPassword.action.back')} <strong>{t('auth:forgotPassword.action.login')}</strong>
            </Link>
          </div>
          <Form.Item className="forgot-password-button-wrapper">
            <Button
              block
              type="primary"
              htmlType="submit"
              loading={forgotPasswordMutation.isPending}
              className="forgot-password-button"
            >
              {t('auth:forgotPassword.action.send')}
            </Button>
          </Form.Item>
        </Form>
      </div>
    </>
  )
}

export default ForgotPasswordPage
