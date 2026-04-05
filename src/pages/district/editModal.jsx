import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { PROVINCE_API } from '../../services/provinceService'
import { COUNTRY_API } from '../../services/countryService'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE
  const countryId = Form.useWatch('countryId', form)

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('district:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('district:form.action.update')
    return t('district:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_district"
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
      <Form.Item label={t('district:form.field.country')} name="countryId" rules={[{ required: true }]}>
        <Select
          placeholder={t('district:form.field.country')}
          disabled={isView}
          url={COUNTRY_API.LIST}
          onChange={() => {
            form.setFieldsValue({ provinceId: undefined })
          }}
          mapFunction={country => ({ value: country.id, label: country.name })}
        />
      </Form.Item>
      <Form.Item label={t('district:form.field.province')} name="provinceId" rules={[{ required: true }]}>
        <Select
          placeholder={t('district:form.field.province')}
          disabled={isView || !countryId}
          url={PROVINCE_API.LIST}
          mapFunction={province => ({ value: province.id, label: province.name })}
          queryParams={{ countryId }}
        />
      </Form.Item>
      <Form.Item
        label={t('district:form.field.code')}
        name="code"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('district:form.field.code')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('district:form.field.name')}
        name="name"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('district:form.field.name')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
