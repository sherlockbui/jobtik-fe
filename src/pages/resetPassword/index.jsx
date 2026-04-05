import React from 'react'
import { Button, Form, Input, App } from 'antd'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import { resetPassword } from '../../services/Api'
import { ROUTE_PATH } from '../../routes/routePath'
import { useTranslation } from 'react-i18next'
import { HTTP_STATUS } from '../../utils/constants'
import { useMutation } from '@tanstack/react-query'

const ResetPasswordPage = () => {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const { notification: apiNotification } = App.useApp()

  const resetPasswordMutation = useMutation({
    mutationFn: values =>
      resetPassword({
        passwordResetToken: token,
        newPassword: values.password,
        confirmPassword: values.password_confirmation
      }),
    onSuccess: res => {
      if (res.status !== HTTP_STATUS.OK) {
        apiNotification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      apiNotification.error({ description: t(err?.errors) || t('common:error.unknown') })
    }
  })

  const onFinish = values => {
    if (!token) {
      apiNotification.error({ description: t('auth:resetPassword.message.missingToken') })
      return
    }
    resetPasswordMutation.mutate(values)
  }

  if (resetPasswordMutation.isSuccess) {
    return (
      <>
        <div className="forgot-password-header">
          <div className="forgot-password-success-icon-wrapper">
            <Icon name="Check" size={64} strokeWidth={3} />
          </div>
          <h1 className="forgot-password-title">{t('auth:resetPassword.success.title')}</h1>
          <p className="forgot-password-subtitle">{t('auth:resetPassword.success.subtitle')}</p>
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
              {t('auth:resetPassword.action.login')}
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
        <h1 className="forgot-password-title">{t('auth:resetPassword.title')}</h1>
      </div>

      <div className="forgot-password-form-wrapper">
        <Form name="reset_password" onFinish={onFinish} layout="vertical">
          <Form.Item
            name="password"
            label={t('auth:resetPassword.form.password')}
            rules={[
              { required: true, message: t('auth:resetPassword.validation.passwordRequired') },
              { min: 6, message: t('auth:resetPassword.validation.passwordMin') },
              { max: 50, message: t('auth:resetPassword.validation.passwordMax') }
            ]}
          >
            <Input.Password
              prefix={<Icon name="Lock" />}
              placeholder={t('auth:resetPassword.form.password')}
              className="forgot-password-input"
              autoComplete="new-password"
            />
          </Form.Item>
          <Form.Item
            name="password_confirmation"
            label={t('auth:resetPassword.form.passwordConfirmation')}
            dependencies={['password']}
            rules={[
              { required: true, message: t('auth:resetPassword.validation.passwordConfirmationRequired') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error(t('auth:resetPassword.validation.passwordNotMatch')))
                }
              })
            ]}
          >
            <Input.Password
              prefix={<Icon name="Lock" />}
              placeholder={t('auth:resetPassword.form.passwordConfirmation')}
              className="forgot-password-input"
              autoComplete="new-password"
            />
          </Form.Item>
          <Form.Item className="forgot-password-button-wrapper" style={{ marginTop: '2rem' }}>
            <Button
              block
              type="primary"
              htmlType="submit"
              loading={resetPasswordMutation.isPending}
              className="forgot-password-button"
            >
              {t('auth:resetPassword.action.confirm')}
            </Button>
          </Form.Item>
        </Form>
      </div>
    </>
  )
}

export default ResetPasswordPage
