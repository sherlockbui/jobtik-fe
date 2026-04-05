import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE, COLLABORATOR_REWARD_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { COLLABORATOR_API } from '../../services/collaboratorService'
import DatePicker from '../../components/form/DatePicker'
import InputNumber from '../../components/form/InputNumber'

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish, loading } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('collaboratorReward:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('collaboratorReward:form.action.update')
    return t('collaboratorReward:form.action.create')
  }

  const rewardTypeOptions = COLLABORATOR_REWARD_TYPE.map(value => ({
    label: t(`common:rewardType.${value}`),
    value
  }))

  const paymentStatusOptions = [
    { label: t('common:collaboratorRewardStatus.PENDING'), value: 'PENDING' },
    { label: t('common:collaboratorRewardStatus.PAID'), value: 'PAID' },
    { label: t('common:collaboratorRewardStatus.CANCELLED'), value: 'CANCELLED' }
  ]

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_collaborator_reward"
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
      <Form.Item
        label={t('collaboratorReward:form.field.collaboratorId')}
        name="collaboratorId"
        rules={[{ required: true }]}
      >
        <Select
          placeholder={t('collaboratorReward:form.field.collaboratorId')}
          url={COLLABORATOR_API.LIST}
          filterName="fullName"
          mapFunction={collaborator => ({
            label: `${collaborator.fullName}`,
            value: collaborator.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorReward:form.field.rewardType')} name="rewardType" rules={[{ required: true }]}>
        <Select
          placeholder={t('collaboratorReward:form.field.rewardType')}
          options={rewardTypeOptions}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorReward:form.field.amount')} name="amount" rules={[{ required: true }]}>
        <InputNumber placeholder={t('collaboratorReward:form.field.amount')} disabled={isView} min={0} />
      </Form.Item>
      <Form.Item label={t('collaboratorReward:form.field.rewardDate')} name="ariseDate">
        <DatePicker placeholder={t('collaboratorReward:form.field.rewardDate')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('collaboratorReward:form.field.scheduledPaymentDate')} name="scheduledPaymentDate">
        <DatePicker placeholder={t('collaboratorReward:form.field.scheduledPaymentDate')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('collaboratorReward:form.field.status')} name="paymentStatus" rules={[{ required: true }]}>
        <Select
          placeholder={t('collaboratorReward:form.field.status')}
          options={paymentStatusOptions}
          disabled={isView}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
