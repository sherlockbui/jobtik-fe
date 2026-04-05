import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE, BASE_STATUS, PHONE_NUMBER_REGEX } from '../../utils/constants'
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
    if (actionType === ACTION_TYPE.VIEW) return t('partner:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('partner:form.action.update')
    return t('partner:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_partner"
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
        label={t('partner:form.field.companyCode')}
        name="code"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('partner:form.field.companyCode')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('partner:form.field.companyName')}
        name="name"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('partner:form.field.companyName')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('partner:form.field.taxCode')} name="taxCode" rules={[{ max: 255 }, { whitespace: true }]}>
        <Input placeholder={t('partner:form.field.taxCode')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('partner:form.field.address')} name="address" rules={[{ max: 255 }, { whitespace: true }]}>
        <Input placeholder={t('partner:form.field.address')} disabled={isView} />
      </Form.Item>
      <Form.Item
        label={t('partner:form.field.hotline')}
        name="hotline"
        rules={[
          { max: 255 },
          { whitespace: true },
          { pattern: PHONE_NUMBER_REGEX, message: t('user:rule.phonePattern') }
        ]}
      >
        <Input placeholder={t('partner:form.field.hotline')} disabled={isView} />
      </Form.Item>
      <Form.Item
        label={t('partner:form.field.email')}
        name="email"
        rules={[{ type: 'email' }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('partner:form.field.email')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('partner:form.field.note')} name="note">
        <TextArea autoSize={{ minRows: 3 }} placeholder={t('partner:form.field.note')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('partner:form.field.status')} name="status" rules={[{ required: true }]}>
        <Select
          disabled={isView}
          options={BASE_STATUS.map((status, index) => ({
            value: index,
            label: t(status)
          }))}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
