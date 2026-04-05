import React, { useCallback, useEffect } from 'react'
import { Checkbox, Form, Input, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import ModalForm from './ModalForm'

const { TextArea } = Input
const { Text } = Typography

const ACTION_TYPE = {
  APPROVE: 'approve',
  REJECT: 'reject',
  ROLLBACK: 'rollback'
}

const ConfirmCollaboratorActionModal = ({ open, onCancel, onConfirm, actionType }) => {
  const { t } = useTranslation()
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      form.resetFields()
      if (actionType !== ACTION_TYPE.ROLLBACK) {
        form.setFieldsValue({ sendNotification: true })
      }
    }
  }, [open, actionType, form])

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
    },
    [onConfirm]
  )

  const titleKey = `registrationCollaborator:modal.${actionType}Title`
  const descKey = `registrationCollaborator:modal.${actionType}Description`
  const isRollback = actionType === ACTION_TYPE.ROLLBACK
  const isApprove = actionType === ACTION_TYPE.APPROVE

  return (
    <ModalForm
      title={t(titleKey)}
      isOpen={open}
      onCancel={handleCancel}
      formName="confirm_collaborator_action"
      form={form}
      onFinish={handleFinish}
      isView={false}
      submitLabel={t('common:action.confirm')}
    >
      <Text className="mb-4 block">{t(descKey)}</Text>
      <Form.Item
        label={t('registrationCollaborator:modal.noteLabel')}
        name="note"
        rules={[{ required: true }, { whitespace: true }]}
      >
        <TextArea
          rows={4}
          placeholder={t('registrationCollaborator:modal.notePlaceholder')}
          autoSize={{ minRows: 3 }}
        />
      </Form.Item>
      {!isRollback && (
        <>
          <Form.Item name="sendNotification" valuePropName="checked" initialValue={true}>
            <Checkbox>{t('registrationCollaborator:modal.sendNotificationLabel')}</Checkbox>
          </Form.Item>
          {isApprove && (
            <Text type="secondary" italic className="block mb-0">
              {t('registrationCollaborator:modal.approveExplanation')}
            </Text>
          )}
        </>
      )}
    </ModalForm>
  )
}

export default ConfirmCollaboratorActionModal
export { ACTION_TYPE as CONFIRM_ACTION_TYPE }
