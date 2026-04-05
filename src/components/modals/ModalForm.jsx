import { Button, Form, Modal, Space } from 'antd'
import React, { useMemo } from 'react'
import Icon from '../Icon'
import { useTranslation } from 'react-i18next'
import { useIsFetching, useIsMutating } from '@tanstack/react-query'

const ModalForm = React.memo(props => {
  const { title, isOpen, onCancel, formName, form, onFinish, isView, extra, submitLabel, loading } = props
  const isFetching = useIsFetching()
  const isMutating = useIsMutating()
  const { t } = useTranslation()
  const isLoading = loading !== undefined ? loading : isFetching > 0 || isMutating > 0
  const footer = useMemo(
    () => [
      <Space key="space">
        <Button htmlType="button" onClick={onCancel} color="primary" variant="outlined">
          {t('common:action.close')}
        </Button>
        {!isView && (
          <Button
            type="primary"
            form={formName}
            key="submit"
            icon={<Icon name="Save" />}
            loading={isLoading}
            htmlType="submit"
          >
            {submitLabel ?? t('common:action.save')}
          </Button>
        )}
      </Space>
    ],
    [onCancel, isView, formName, isLoading, submitLabel, t]
  )

  return (
    <Modal
      title={title}
      open={isOpen}
      onCancel={onCancel}
      className={props.className}
      footer={footer}
      width={props.width}
    >
      <Form
        form={form}
        name={formName}
        onFinish={onFinish}
        labelCol={{ span: 24 }}
        onFinishFailed={props.onFinishFailed}
        autoComplete="off"
      >
        {props.children}
      </Form>
      {extra && <div className="mt-6">{extra}</div>}
    </Modal>
  )
})

export default ModalForm
