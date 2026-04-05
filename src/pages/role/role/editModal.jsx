import { Form, Input } from 'antd'
import ModalForm from '../../../components/modals/ModalForm'
import React from 'react'
import { ACTION_TYPE } from '../../../utils/constants'
import { useTranslation } from 'react-i18next'

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('role:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('role:form.action.update')
    return t('role:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_role"
      form={form}
      onFinish={onFinish}
      isView={isView}
    >
      <Form.Item label={t('common:field.id')} name="id" hidden>
        <Input placeholder={t('common:field.id')} name="id" />
      </Form.Item>
      <Form.Item label={t('role:form.field.code')} name="code" rules={[{ required: true, max: 255 }]}>
        <Input placeholder={t('role:form.field.code')} name="code" disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item label={t('role:form.field.name')} name="name" rules={[{ required: true, max: 255 }]}>
        <Input placeholder={t('role:form.field.name')} name="name" disabled={isView} />
      </Form.Item>
      <Form.Item label={t('role:form.field.description')} name="description">
        <Input.TextArea
          autoSize={{ minRows: 3 }}
          placeholder={t('role:form.field.description')}
          name="description"
          disabled={isView}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
