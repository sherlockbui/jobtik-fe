import { Form, Input, Select, Spin } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE, PLATFORM } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish, submitLoading, loadingDetail, selectedAction } = props
  const actionTypeFromForm = form.getFieldValue('actionType')
  const actionType = loadingDetail ? selectedAction : actionTypeFromForm
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('appVersion:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('appVersion:form.action.update')
    return t('appVersion:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_app_version"
      form={form}
      onFinish={onFinish}
      isView={isView}
      submitLoading={submitLoading}
    >
      {loadingDetail ? (
        <div style={{ minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Spin size="large" />
        </div>
      ) : (
        <>
          <Form.Item label={t('common:field.id')} name="id" hidden>
            <Input />
          </Form.Item>
          <Form.Item label={t('common:field.actionType')} name="actionType" hidden>
            <Input />
          </Form.Item>
          <Form.Item label={t('appVersion:form.field.version')} name="version" rules={[{ required: true }]}>
            <Input placeholder={t('appVersion:form.field.version')} disabled={isView} />
          </Form.Item>
          <Form.Item label={t('appVersion:form.field.platform')} name="platform">
            <Select
              placeholder={t('appVersion:form.field.platform')}
              disabled={isView}
              options={Object.keys(PLATFORM).map(key => ({ value: key, label: key }))}
            />
          </Form.Item>
        </>
      )}
    </ModalForm>
  )
})

export default EditModal
