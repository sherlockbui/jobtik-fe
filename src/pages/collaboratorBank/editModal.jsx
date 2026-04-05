import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { COLLABORATOR_API } from '../../services/collaboratorService'
import { BANK_API } from '../../services/bankService'

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('collaboratorBank:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('collaboratorBank:form.action.update')
    return t('collaboratorBank:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_collaborator_bank"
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
        label={t('collaboratorBank:form.field.collaboratorId')}
        name="collaboratorId"
        rules={[{ required: true }]}
      >
        <Select
          placeholder={t('collaboratorBank:form.field.collaboratorId')}
          url={COLLABORATOR_API.LIST}
          filterName="fullName"
          mapFunction={collaborator => ({
            label: `${collaborator.fullName}`,
            value: collaborator.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorBank:form.field.bankId')} name="bankId" rules={[{ required: true }]}>
        <Select
          placeholder={t('collaboratorBank:form.field.bankId')}
          url={BANK_API.LIST}
          filterName="bankName"
          mapFunction={bank => ({
            label: bank.bankName,
            value: bank.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorBank:form.field.accountName')} name="bankName" rules={[{ required: true }]}>
        <Input placeholder={t('collaboratorBank:form.field.accountName')} disabled={isView} />
      </Form.Item>
      <Form.Item
        label={t('collaboratorBank:form.field.accountNumber')}
        name="bankAccountNumber"
        rules={[{ required: true }]}
      >
        <Input placeholder={t('collaboratorBank:form.field.accountNumber')} disabled={isView} />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
