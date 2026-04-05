import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
const { TextArea } = Input

const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW
  const isEdit = actionType === ACTION_TYPE.UPDATE
  const isCreate = actionType === ACTION_TYPE.CREATE

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('application:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('application:form.action.update')
    return t('application:form.action.create')
  }

  const handleFinish = values => {
    // Prepare data for API - only include fields that backend expects
    // Required fields: name, clientId, clientSecret, ips
    const apiData = {
      name: values.name?.trim() || '',
      url: values.url?.trim() || null,
      clientId: values.clientId?.trim() || '',
      clientSecret: values.clientSecret?.trim() || '',
      signatureKey: values.signatureKey?.trim() || null,
      platform: values.platform?.trim() || null,
      ips: values.ips ? values.ips.trim() : '',
      note: values.note?.trim() || null
    }

    // For update, include id
    if (values.id) {
      apiData.id = values.id
    }

    onFinish(apiData)
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_application"
      form={form}
      onFinish={handleFinish}
      isView={isView}
    >
      <Form.Item label={t('common:field.id')} name="id" hidden>
        <Input />
      </Form.Item>
      <Form.Item label={t('common:field.actionType')} name="actionType" hidden>
        <Input />
      </Form.Item>
      <Form.Item
        label={t('application:form.field.name')}
        name="name"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('application:form.field.name')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('application:form.field.url')} name="url" rules={[{ max: 255 }]}>
        <Input placeholder={t('application:form.field.url')} disabled={isView} />
      </Form.Item>
      <Form.Item
        label={t('application:form.field.clientId')}
        name="clientId"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('application:form.field.clientId')} disabled={isView || isEdit || isCreate} />
      </Form.Item>
      <Form.Item
        label={t('application:form.field.clientSecret')}
        name="clientSecret"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input.Password
          placeholder={t('application:form.field.clientSecret')}
          readOnly={isEdit || isCreate || isView}
          disabled={false}
        />
      </Form.Item>
      <Form.Item label={t('application:form.field.signatureKey')} name="signatureKey" rules={[{ max: 255 }]}>
        <Input placeholder={t('application:form.field.signatureKey')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('application:form.field.platform')} name="platform" rules={[{ max: 255 }]}>
        <Input placeholder={t('application:form.field.platform')} disabled={isView} />
      </Form.Item>
      <Form.Item label={t('application:form.field.ips')} name="ips" rules={[{ required: true }]}>
        <TextArea
          autoSize={{ minRows: 3, maxRows: 6 }}
          placeholder={t('application:form.field.ips')}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('application:form.field.note')} name="note" rules={[{ max: 255 }]}>
        <TextArea
          autoSize={{ minRows: 2, maxRows: 4 }}
          placeholder={t('application:form.field.note')}
          disabled={isView}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
