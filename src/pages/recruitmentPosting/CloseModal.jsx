import React, { useEffect } from 'react'
import { Form, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import ModalForm from '../../components/modals/ModalForm'

const CloseModal = ({ open, record, onCancel, onConfirm }) => {
  const { t } = useTranslation()
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      form.setFieldsValue({ note: '' })
    }
  }, [open, form])

  const title = record
    ? t('recruitmentPosting:close.modalTitle', { code: record.code, title: record.title })
    : t('recruitmentPosting:close.modalTitleDefault')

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
      formName="close_recruitment_posting"
      form={form}
      onFinish={handleFinish}
      isView={false}
      submitLabel={t('common:action.confirm')}
    >
      <Form.Item
        label={t('recruitmentPosting:close.noteLabel')}
        name="note"
        rules={[{ required: true }, { max: 1000 }, { whitespace: true }]}
      >
        <Input.TextArea autoSize={{ minRows: 3 }} placeholder={t('recruitmentPosting:close.notePlaceholder')} />
      </Form.Item>
      <p className="text-gray-500 text-sm mt-2">{t('recruitmentPosting:close.warning')}</p>
    </ModalForm>
  )
}

export default React.memo(CloseModal)
