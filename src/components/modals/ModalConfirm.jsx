import React, { useCallback, useEffect } from 'react'
import { Form, Input } from 'antd'
import { useTranslation } from 'react-i18next'
import ModalForm from './ModalForm'

const { TextArea } = Input

/**
 * Modal xác nhận tái sử dụng (khóa, mở khóa, hạn chế, bỏ hạn chế, BOD, ...).
 * @param {boolean} open - Mở/đóng modal
 * @param {function} onCancel - Khi hủy
 * @param {function(id, note)} onConfirm - Khi xác nhận (id bản ghi, ghi chú tùy chọn)
 * @param {object} record - Bản ghi đang thao tác (có id)
 * @param {string} title - Tiêu đề modal (từ i18n)
 */
const ModalConfirm = ({ open, onCancel, onConfirm, record, title }) => {
  const { t } = useTranslation()
  const [form] = Form.useForm()
  useEffect(() => {
    if (open) {
      form.resetFields()
    }
  }, [open, form])
  const handleCancel = useCallback(() => {
    form.resetFields()
    onCancel()
  }, [form, onCancel])

  const handleFinish = useCallback(
    async values => {
      await onConfirm(record?.id, values?.note ?? '')
    },
    [record?.id, onConfirm]
  )

  return (
    <ModalForm
      title={title}
      isOpen={open}
      onCancel={handleCancel}
      formName="modal_confirm_form"
      form={form}
      onFinish={handleFinish}
      isView={false}
    >
      <Form.Item label={t('common:field.note')} name="note">
        <TextArea autoSize={{ minRows: 3 }} placeholder={t('common:field.note')} />
      </Form.Item>
    </ModalForm>
  )
}

export default ModalConfirm
