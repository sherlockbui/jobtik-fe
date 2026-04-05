import React from 'react'
import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE, BASE_STATUS } from '../../utils/constants'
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
    if (actionType === ACTION_TYPE.VIEW) return t('violationType:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('violationType:form.action.update')
    return t('violationType:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_violation_type"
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
        label={t('violationType:form.field.code')}
        name="code"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('violationType:form.field.code')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('violationType:form.field.name')}
        name="name"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('violationType:form.field.name')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('common:field.note')} name="description">
        <TextArea autoSize={{ minRows: 3 }} placeholder={t('common:field.note')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('violationType:form.field.status')} name="status" rules={[{ required: true }]}>
        <Select disabled={isView} options={BASE_STATUS.map((ele, index) => ({ label: t(ele), value: index }))} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
