import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('country:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('country:form.action.update')
    return t('country:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_country"
      form={form}
      onFinish={onFinish}
      isView={isView}
    >
      <Form.Item label={t('common:field.id')} name="id" hidden>
        <Input />
      </Form.Item>
      <Form.Item label={t('common:field.actionType')} name="actionType" hidden>
        <Input />
      </Form.Item>
      <Form.Item
        label={t('country:form.field.code')}
        name="code"
        rules={[
          {
            required: true
          },
          {
            max: 255
          },
          {
            whitespace: true
          }
        ]}
      >
        <Input placeholder={t('country:form.field.code')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('country:form.field.name')}
        name="name"
        rules={[
          {
            required: true
          },
          {
            max: 255
          },
          {
            whitespace: true
          }
        ]}
      >
        <Input placeholder={t('country:form.field.name')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
