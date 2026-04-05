import ModalForm from '../../../components/modals/ModalForm'
import { Form, Input } from 'antd'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { getPasswordRules } from '../../../utils'

const ChangePasswordModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  return (
    <ModalForm
      title={t('common:action.changePassword')}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="change_password"
      form={form}
      onFinish={onFinish}
    >
      <Form.Item label={t('profile:form.currentPassword')} name="currentPassword" rules={getPasswordRules(t)}>
        <Input.Password placeholder={t('profile:form.currentPassword')} />
      </Form.Item>
      <Form.Item label={t('profile:form.newPassword')} name="newPassword" rules={getPasswordRules(t)}>
        <Input.Password placeholder={t('profile:form.newPassword')} />
      </Form.Item>
      <Form.Item
        label={t('profile:form.confirmNewPassword')}
        name="confirmPassword"
        dependencies={['newPassword']}
        rules={[
          { required: true },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('newPassword') === value) {
                return Promise.resolve()
              }
              return Promise.reject(new Error(t('common:rule.confirmPassword.match')))
            }
          })
        ]}
      >
        <Input.Password placeholder={t('profile:form.confirmNewPassword')} />
      </Form.Item>
    </ModalForm>
  )
})

export default ChangePasswordModal
