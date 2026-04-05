import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { COLLABORATOR_API } from '../../services/collaboratorService'
import DatePicker from '../../components/form/DatePicker'
const { TextArea } = Input

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish, loading } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('collaboratorViolation:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('collaboratorViolation:form.action.update')
    return t('collaboratorViolation:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_collaborator_violation"
      form={form}
      onFinish={onFinish}
      isView={isView}
      loading={loading}
    >
      <Form.Item label={t('common:field.id')} name="violationId" hidden>
        <Input />
      </Form.Item>
      <Form.Item label={t('common:field.actionType')} name="actionType" hidden>
        <Input />
      </Form.Item>
      <Form.Item
        label={t('collaboratorViolation:form.field.collaboratorId')}
        name="collaboratorId"
        rules={[{ required: true }]}
      >
        <Select
          placeholder={t('collaboratorViolation:form.field.collaboratorId')}
          url={COLLABORATOR_API.LIST}
          filterName="fullName"
          mapFunction={collaborator => ({
            label: `${collaborator.fullName}`,
            value: collaborator.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item
        label={t('collaboratorViolation:form.field.violationType')}
        name="violationType"
        rules={[{ required: true }]}
      >
        <Select
          placeholder={t('collaboratorViolation:form.field.violationType')}
          options={[
            { label: t('collaboratorViolation:violationType.FRAUD'), value: 'FRAUD' },
            {
              label: t('collaboratorViolation:violationType.LATE_PAYMENT'),
              value: 'LATE_PAYMENT'
            },
            {
              label: t('collaboratorViolation:violationType.MISCONDUCT'),
              value: 'MISCONDUCT'
            }
          ]}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorViolation:form.field.description')} name="description">
        <TextArea
          autoSize={{ minRows: 3 }}
          placeholder={t('collaboratorViolation:form.field.description')}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorViolation:form.field.handledBy')} name="handledBy">
        <Input placeholder={t('collaboratorViolation:form.field.handledBy')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('collaboratorViolation:form.field.handledAt')} name="handledAt">
        <DatePicker showTime placeholder={t('collaboratorViolation:form.field.handledAt')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
