import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE, BASE_STATUS } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import ImageUpload from '../../components/form/ImageUpload'
import { normFile } from '../../utils'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE
  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('bank:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('bank:form.action.update')
    return t('bank:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_bank"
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
      <Form.Item label={t('bank:form.field.code')} name="code" rules={[{ required: true }]}>
        <Input placeholder={t('bank:form.field.code')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item label={t('bank:form.field.shortName')} name="shortName" rules={[{ required: true }]}>
        <Input placeholder={t('bank:form.field.shortName')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('bank:form.field.fullName')} name="fullName" rules={[{ required: true }]}>
        <Input placeholder={t('bank:form.field.fullName')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('bank:form.field.status')} name="status" rules={[{ required: true }]}>
        <Select
          placeholder={t('bank:form.field.status')}
          disabled={isView}
          options={BASE_STATUS.map((status, index) => ({
            label: t(status),
            value: index
          }))}
        />
      </Form.Item>
      <Form.Item
        name="logo"
        rules={[{ required: true }]}
        label={t('bank:form.field.logo')}
        valuePropName="fileList"
        getValueFromEvent={normFile}
      >
        <ImageUpload listType="picture-card" maxCount={1} accept="image/*" disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
