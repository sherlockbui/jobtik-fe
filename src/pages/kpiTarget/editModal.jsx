import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import InputNumber from '../../components/form/InputNumber'
import Select from '../../components/form/Select'
import { COLLABORATOR_LEVEL_API } from '../../services/collaboratorLevelService'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish, loading } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('kpiTarget:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('kpiTarget:form.action.update')
    return t('kpiTarget:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_kpi_target"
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
      <Form.Item label={t('kpiTarget:form.period')} name="period">
        <Input placeholder={t('kpiTarget:form.period')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('kpiTarget:form.targetCandidatesImported')} name="targetCandidatesImported">
        <InputNumber
          style={{ width: '100%' }}
          placeholder={t('kpiTarget:form.targetCandidatesImported')}
          disabled={isView}
          min={0}
        />
      </Form.Item>
      <Form.Item label={t('kpiTarget:form.targetCandidatesPassedRound1')} name="targetCandidatesPassedRound1">
        <InputNumber
          style={{ width: '100%' }}
          placeholder={t('kpiTarget:form.targetCandidatesPassedRound1')}
          disabled={isView}
          min={0}
        />
      </Form.Item>
      <Form.Item label={t('kpiTarget:form.targetCandidatesPassedRound2')} name="targetCandidatesPassedRound2">
        <InputNumber
          style={{ width: '100%' }}
          placeholder={t('kpiTarget:form.targetCandidatesPassedRound2')}
          disabled={isView}
          min={0}
        />
      </Form.Item>
      <Form.Item label={t('kpiTarget:form.targetCandidatesOnboarded')} name="targetCandidatesOnboarded">
        <InputNumber
          style={{ width: '100%' }}
          placeholder={t('kpiTarget:form.targetCandidatesOnboarded')}
          disabled={isView}
          min={0}
        />
      </Form.Item>
      <Form.Item label={t('kpiTarget:form.collaboratorLevelId')} name="collaboratorLevelId">
        <Select
          url={COLLABORATOR_LEVEL_API.LIST}
          filterName="levelName"
          mapFunction={level => ({
            label: level.levelName,
            value: level.id
          })}
          placeholder={t('kpiTarget:form.collaboratorLevelId')}
          disabled={isView}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
