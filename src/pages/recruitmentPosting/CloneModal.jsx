import React, { useEffect } from 'react'
import { Form, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import ModalForm from '../../components/modals/ModalForm'

const CloneModal = ({ open, record, onCancel, onConfirm }) => {
  const { t } = useTranslation()
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ title: '', note: '' })
    }
  }, [open, form])

  const title = record
    ? t('recruitmentPosting:clone.modalTitle', { code: record.code, title: record.title })
    : t('recruitmentPosting:clone.modalTitleDefault')

  const handleCancel = () => {
    onCancel()
    form.resetFields()
  }

  const handleFinish = values => {
    onConfirm(values)
  }

  return (
    <ModalForm
      title={title}
      isOpen={open}
      onCancel={handleCancel}
      formName="clone_recruitment_posting"
      form={form}
      onFinish={handleFinish}
      isView={false}
      submitLabel={t('common:action.confirm')}
    >
      <Form.Item
        label={t('recruitmentPosting:clone.titleLabel')}
        name="title"
        rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
      >
        <Input placeholder={t('recruitmentPosting:clone.placeholder')} />
      </Form.Item>
      <Form.Item label={t('recruitmentPosting:clone.noteLabel')} name="note">
        <Input.TextArea autoSize={{ minRows: 3 }} placeholder={t('recruitmentPosting:clone.placeholder')} />
      </Form.Item>
    </ModalForm>
  )
}

export default React.memo(CloneModal)
