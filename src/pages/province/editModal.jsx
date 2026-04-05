import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { COUNTRY_API } from '../../services/countryService'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('province:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('province:form.action.update')
    return t('province:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_province"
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
      <Form.Item label={t('province:form.field.countryId')} rules={[{ required: true }]} name="countryId">
        <Select
          placeholder={t('province:form.field.countryId')}
          disabled={isView}
          url={COUNTRY_API.LIST}
          mapFunction={country => ({ value: country.id, label: country.name })}
        />
      </Form.Item>
      <Form.Item
        label={t('province:form.field.code')}
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
        name="code"
      >
        <Input placeholder={t('province:form.field.code')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('province:form.field.name')}
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
        name="name"
      >
        <Input placeholder={t('province:form.field.name')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
