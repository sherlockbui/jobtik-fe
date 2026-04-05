import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import DatePicker from '../../components/form/DatePicker'
import Select from '../../components/form/Select'
import { LEVEL_API } from '../../services/levelService'
import { COMMUNE_API } from '../../services/communeService'
import InputNumber from '../../components/form/InputNumber'
const { TextArea } = Input

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish, loading } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('candidate:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('candidate:form.action.update')
    return t('candidate:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_candidate"
      form={form}
      onFinish={onFinish}
      isView={isView}
      loading={loading}
    >
      <Form.Item label={t('common:field.id')} name="id" hidden>
        <Input />
      </Form.Item>
      <Form.Item label={t('common:field.actionType')} name="actionType" hidden>
        <Input />
      </Form.Item>
      <Form.Item label={t('candidate:form.fullName')} name="fullName" rules={[{ required: true }]}>
        <Input placeholder={t('candidate:form.fullName')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('candidate:form.phoneNumber')} name="phoneNumber" rules={[{ required: true }]}>
        <Input placeholder={t('candidate:form.phoneNumber')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('candidate:form.email')} name="email" rules={[{ type: 'email' }]}>
        <Input placeholder={t('candidate:form.email')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('candidate:form.levelId')} name="levelId">
        <Select
          placeholder={t('candidate:form.levelId')}
          url={LEVEL_API.LIST}
          filterName="name"
          mapFunction={level => ({
            label: level.name,
            value: level.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('candidate:form.communeId')} name="communeId" rules={[{ required: true }]}>
        <Select
          placeholder={t('candidate:form.communeId')}
          url={COMMUNE_API.LIST}
          filterName="name"
          mapFunction={commune => ({
            label: commune.name,
            value: commune.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('candidate:form.dob')} name="dob">
        <DatePicker style={{ width: '100%' }} placeholder={t('candidate:form.dob')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('candidate:form.experienceYears')} name="experienceYears">
        <InputNumber placeholder={t('candidate:form.experienceYears')} disabled={isView} min={0} />
      </Form.Item>
      <Form.Item label={t('candidate:form.heightCm')} name="heightCm">
        <InputNumber placeholder={t('candidate:form.heightCm')} disabled={isView} min={0} step={0.01} />
      </Form.Item>
      <Form.Item label={t('candidate:form.weightKg')} name="weightKg">
        <InputNumber placeholder={t('candidate:form.weightKg')} disabled={isView} min={0} step={0.01} />
      </Form.Item>
      <Form.Item label={t('candidate:form.experienceDescription')} name="experienceDescription">
        <TextArea autoSize={{ minRows: 3 }} placeholder={t('candidate:form.experienceDescription')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
