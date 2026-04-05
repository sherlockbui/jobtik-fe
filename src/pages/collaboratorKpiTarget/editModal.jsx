import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Select from '../../components/form/Select'
import { COLLABORATOR_API } from '../../services/collaboratorService'
import { KPI_TARGET_API } from '../../services/kpiTargetService'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish, loading } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('collaboratorKpiTarget:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('collaboratorKpiTarget:form.action.update')
    return t('collaboratorKpiTarget:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_collaborator_kpi_target"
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
        label={t('collaboratorKpiTarget:form.collaboratorId')}
        name="collaboratorId"
        rules={[{ required: true }]}
      >
        <Select
          placeholder={t('collaboratorKpiTarget:form.collaboratorId')}
          url={COLLABORATOR_API.LIST}
          filterName="fullName"
          mapFunction={collaborator => ({
            label: `${collaborator.fullName}`,
            value: collaborator.id
          })}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('collaboratorKpiTarget:form.kpiTargetId')} name="kpiTargetId" rules={[{ required: true }]}>
        <Select
          placeholder={t('collaboratorKpiTarget:form.kpiTargetId')}
          url={KPI_TARGET_API.LIST}
          filterName="period"
          mapFunction={kpiTarget => ({
            label: `${kpiTarget.period} - ${kpiTarget.collaboratorLevel?.levelName || ''}`,
            value: kpiTarget.id
          })}
          disabled={isView}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
