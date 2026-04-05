import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE, BASE_STATUS } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'

const { TextArea } = Input

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('workingType:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('workingType:form.action.update')
    return t('workingType:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_working_type"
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
        label={t('workingType:form.field.workingTypeCode')}
        name="workingTypeCode"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('workingType:form.field.workingTypeCode')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('workingType:form.field.workingTypeName')}
        name="workingTypeName"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('workingType:form.field.workingTypeName')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('workingType:form.field.note')} name="note">
        <TextArea autoSize={{ minRows: 3 }} placeholder={t('workingType:form.field.note')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('workingType:form.field.status')} name="status" rules={[{ required: true }]}>
        <Select disabled={isView} options={BASE_STATUS.map((ele, index) => ({ label: t(ele), value: index }))} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
