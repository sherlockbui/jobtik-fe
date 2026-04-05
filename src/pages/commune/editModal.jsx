import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { DISTRICT_API } from '../../services/districtService'
import { PROVINCE_API } from '../../services/provinceService'
import { COUNTRY_API } from '../../services/countryService'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE
  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('commune:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('commune:form.action.update')
    return t('commune:form.action.create')
  }
  const countryId = Form.useWatch('countryId', form)
  const provinceId = Form.useWatch('provinceId', form)
  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_commune"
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
      <Form.Item label={t('commune:form.field.country')} name="countryId" rules={[{ required: true }]}>
        <Select
          placeholder={t('commune:form.field.country')}
          disabled={isView}
          url={COUNTRY_API.LIST}
          mapFunction={country => ({ value: country.id, label: country.name })}
          onChange={() => {
            form.setFieldsValue({ provinceId: undefined, districtId: undefined })
          }}
        />
      </Form.Item>
      <Form.Item label={t('commune:form.field.province')} name="provinceId" rules={[{ required: true }]}>
        <Select
          placeholder={t('commune:form.field.province')}
          disabled={isView || !countryId}
          url={PROVINCE_API.LIST}
          mapFunction={province => ({ value: province.id, label: province.name })}
          queryParams={{ countryId }}
          onChange={() => {
            form.setFieldsValue({ districtId: undefined })
          }}
        />
      </Form.Item>
      <Form.Item label={t('commune:form.field.district')} name="districtId" rules={[{ required: true }]}>
        <Select
          placeholder={t('commune:form.field.district')}
          disabled={isView || !provinceId}
          url={DISTRICT_API.LIST}
          mapFunction={district => ({ value: district.id, label: district.name })}
          queryParams={{ countryId, provinceId }}
        />
      </Form.Item>
      <Form.Item
        label={t('commune:form.field.code')}
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
        name="code"
      >
        <Input placeholder={t('commune:form.field.code')} disabled={isView || isEdit} />
      </Form.Item>
      <Form.Item
        label={t('commune:form.field.name')}
        name="name"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('commune:form.field.name')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
