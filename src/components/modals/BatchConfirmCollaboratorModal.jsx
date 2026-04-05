import React, { useCallback, useEffect, useMemo } from 'react'
import { Checkbox, Form, Input, Table, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import Icon from '../Icon'
import ButtonActionTable from '../buttons/ButtonActionTable'
import { ROUTE_PATH } from '../../routes/routePath'
import { Link } from 'react-router-dom'
import ModalForm from './ModalForm'

const { TextArea } = Input
const { Text } = Typography

export const BATCH_ACTION_TYPE = {
  APPROVE: 'approve',
  REJECT: 'reject'
}

const BatchConfirmCollaboratorModal = ({
  open,
  onCancel,
  onConfirm,
  records = [],
  actionType,
  loading = false,
  onViewDoc
}) => {
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const isApprove = actionType === BATCH_ACTION_TYPE.APPROVE

  useEffect(() => {
    if (open) {
      form.resetFields()
      form.setFieldsValue({ sendNotification: true })
    }
  }, [open, form])

  const handleCancel = useCallback(() => {
    form.resetFields()
    onCancel()
  }, [form, onCancel])

  const handleFinish = useCallback(
    values => {
      onConfirm({
        note: values?.note?.trim() || '',
        sendNotification: values?.sendNotification !== false
      })
    },
    [onConfirm]
  )

  const titleKey = `registrationCollaborator:modal.${actionType}Title`
  const descKey = isApprove
    ? 'registrationCollaborator:modal.batchApproveDescription'
    : 'registrationCollaborator:modal.batchRejectDescription'

  const columns = useMemo(() => {
    const base = [
      {
        title: t('registrationCollaborator:batchTable.stt'),
        key: 'stt',
        width: 56,
        align: 'center',
        render: (_, __, index) => index + 1
      }
    ]
    if (isApprove) {
      base.push({
        title: t('registrationCollaborator:batchTable.verificationDoc'),
        key: 'verificationDoc',
        width: 170,
        align: 'center',
        render: (_, record) =>
          onViewDoc ? (
            <ButtonActionTable
              icon={<Icon name="Image" />}
              onClick={() => onViewDoc(record)}
              title={t('registrationCollaborator:verificationDoc.modalTitle')}
            />
          ) : (
            <Icon name="Image" size={20} />
          )
      })
    }
    base.push(
      {
        title: t('registrationCollaborator:batchTable.userId'),
        dataIndex: 'userId',
        width: 90,
        render: userId =>
          userId ? <Link to={ROUTE_PATH.JOBTIK_ACCOUNT_VIEW.replace(':id', userId)}>{userId}</Link> : '-'
      },
      {
        title: t('registrationCollaborator:batchTable.username'),
        dataIndex: 'username',
        width: 120
      },
      {
        title: t('registrationCollaborator:batchTable.fullName'),
        dataIndex: 'fullName',
        ellipsis: true
      },
      {
        title: t('registrationCollaborator:batchTable.customerType'),
        dataIndex: 'customerType',
        width: 170,
        render: val => (val ? t(`common:customerType.${val}`) : '-')
      }
    )
    return base
  }, [isApprove, t, onViewDoc])

  return (
    <ModalForm
      title={t(titleKey)}
      isOpen={open}
      onCancel={handleCancel}
      formName="batch_confirm_collaborator"
      form={form}
      onFinish={handleFinish}
      isView={false}
      submitLabel={t('common:action.confirm')}
      loading={loading}
      width={920}
      className="batch-confirm-collaborator-modal"
    >
      <Text className="mb-4 block">{t(descKey)}</Text>
      <Table size="small" rowKey="id" columns={columns} dataSource={records} pagination={false} className="mb-4" />
      <Form.Item
        label={t('registrationCollaborator:modal.noteLabel')}
        name="note"
        rules={
          isApprove
            ? []
            : [{ required: true, message: t('registrationCollaborator:modal.notePlaceholder') }, { whitespace: true }]
        }
        required={!isApprove}
      >
        <TextArea
          rows={4}
          placeholder={t('registrationCollaborator:modal.notePlaceholder')}
          autoSize={{ minRows: 3 }}
        />
      </Form.Item>
      <Form.Item name="sendNotification" valuePropName="checked" initialValue={true}>
        <Checkbox>
          {isApprove
            ? t('registrationCollaborator:modal.sendNotificationLabel')
            : t('registrationCollaborator:modal.rejectSendNotificationLabel')}
        </Checkbox>
      </Form.Item>
      {isApprove && (
        <Text type="secondary" italic className="block mb-0">
          {t('registrationCollaborator:modal.approveExplanation')}
        </Text>
      )}
    </ModalForm>
  )
}

export default BatchConfirmCollaboratorModal
