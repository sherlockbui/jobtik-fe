import { Form, Input } from 'antd'
import React from 'react'
import ModalForm from '../../components/modals/ModalForm'
import { useTranslation } from 'react-i18next'
import { getPasswordRules } from '../../utils'

const ChangePasswordModal = props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  return (
    <ModalForm
      title={t('common:title.changePassword', { username: form.getFieldValue('username') })}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="change_password_form"
      form={form}
      onFinish={onFinish}
    >
      <Form.Item label={t('common:field.id')} name="id" hidden>
        <Input placeholder={t('common:field.id')} name="id" />
      </Form.Item>
      <Form.Item label={t('user:form.field.newPassword')} name="newPassword" rules={getPasswordRules(t)}>
        <Input.Password placeholder={t('user:form.field.newPassword')} name="newPassword" />
      </Form.Item>
      <Form.Item
        label={t('user:form.field.confirmPassword')}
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
        <Input.Password placeholder={t('user:form.field.confirmPassword')} name="confirmPassword" />
      </Form.Item>
    </ModalForm>
  )
}

export default ChangePasswordModal
