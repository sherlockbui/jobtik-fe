import { Form, Input } from 'antd'
import ModalForm from '../../components/modals/ModalForm'
import Select from '../../components/form/Select'
import { ACTION_TYPE } from '../../utils/constants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import InputNumber from '../../components/form/InputNumber'
import { MENU_API } from '../../services/menuService'
const EditModal = React.memo(props => {
  const { t } = useTranslation()
  const { isOpen, onCancel, form, onFinish } = props
  const actionType = form.getFieldValue('actionType')
  const isView = actionType === ACTION_TYPE.VIEW

  const getTitle = () => {
    if (actionType === ACTION_TYPE.VIEW) return t('menu:form.action.view')
    if (actionType === ACTION_TYPE.UPDATE) return t('menu:form.action.update')
    return t('menu:form.action.create')
  }

  return (
    <ModalForm
      title={getTitle()}
      isOpen={isOpen}
      onCancel={onCancel}
      formName="edit_menu"
      form={form}
      onFinish={onFinish}
      isView={isView}
    >
      <Form.Item label={t('common:field.id')} name="id" hidden>
        <Input placeholder={t('common:field.id')} name="id" disabled />
      </Form.Item>
      <Form.Item label={t('menu:form.field.code')} name="code">
        <Input placeholder={t('menu:form.field.code')} name="code" disabled />
      </Form.Item>
      <Form.Item label={t('menu:form.field.name')} name="name" rules={[{ required: true }]}>
        <Input placeholder={t('menu:form.field.name')} name="name" disabled={isView} />
      </Form.Item>
      <Form.Item label={t('menu:form.field.position')} name="position" rules={[{ required: true }]}>
        <InputNumber
          placeholder={t('menu:form.field.position')}
          name="position"
          style={{ width: '100%' }}
          disabled={isView}
        />
      </Form.Item>
      <Form.Item label={t('menu:form.field.url')} name="url">
        <Input placeholder={t('menu:form.field.url')} name="url" disabled={isView} />
      </Form.Item>
      <Form.Item label={t('menu:form.field.icon')} name="icon">
        <Input placeholder={t('menu:form.field.icon')} name="icon" disabled={isView} />
      </Form.Item>
      <Form.Item label={t('menu:form.field.parent')} name="parentId">
        <Select
          placeholder={t('menu:form.field.parent')}
          name="parentId"
          url={MENU_API.LIST}
          filterName="name"
          queryParams={{
            isParent: 1
          }}
          mapFunction={({ name, id }) => ({ label: name, value: id })}
          disabled={isView}
        />
      </Form.Item>
    </ModalForm>
  )
})

export default EditModal
