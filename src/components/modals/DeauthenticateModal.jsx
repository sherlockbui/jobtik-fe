import React, { useCallback } from 'react'
import { Checkbox, Form, Input, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import ModalForm from './ModalForm'

const { TextArea } = Input
const { Text } = Typography

const DeauthenticateModal = ({ open, onCancel, onConfirm, record }) => {
  const { t } = useTranslation()
  const [form] = Form.useForm()

  const handleCancel = useCallback(() => {
    form.resetFields()
    onCancel()
  }, [form, onCancel])

  const handleFinish = useCallback(
    values => {
      onConfirm({
        note: values?.note?.trim() || '',
        sendNotification: values?.sendNotification !== false
      })
      form.resetFields()
    },
    [onConfirm, form]
  )

  return (
    <ModalForm
      title={t('collaborator:modal.deauthenticateTitle', { username: record?.username || '' })}
      isOpen={open}
      onCancel={handleCancel}
      formName="deauthenticate_form"
      form={form}
      onFinish={handleFinish}
      isView={false}
      submitLabel={t('common:action.confirm')}
    >
      <Form.Item
        label={t('collaborator:modal.noteLabel')}
        name="note"
        rules={[{ required: true }, { whitespace: true }]}
      >
        <TextArea rows={4} placeholder={t('collaborator:modal.notePlaceholder')} autoSize={{ minRows: 3 }} />
      </Form.Item>
      <Form.Item name="sendNotification" valuePropName="checked" initialValue>
        <Checkbox>{t('registrationCollaborator:modal.sendNotificationLabel')}</Checkbox>
      </Form.Item>
      <Text type="secondary" italic className="block mt-4">
        {t('collaborator:modal.deauthenticateDescription')}
      </Text>
    </ModalForm>
  )
}

export default DeauthenticateModal
