import React, { useCallback, useEffect } from 'react'
import { App, Button, Card, Col, Form, Input, Row } from 'antd'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { HTTP_STATUS } from '../../utils/constants'
import znsService from '../../services/znsService'
import Icon from '../../components/Icon'

const getErrorMessage = (res, fallback) => {
  if (!res?.message) return fallback
  try {
    const parsed = JSON.parse(res.message)
    if (parsed?.message) return parsed.message
  } catch (_error) {
    return res.message
  }
  return res.message
}

const ZnsAdminManagement = () => {
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const [formToken] = Form.useForm()
  const [formOtp] = Form.useForm()

  useEffect(() => {
    document.title = t('zns:management.title')
  }, [t])

  const initTokenMutation = useMutation({
    mutationFn: async values => {
      return znsService.updateZaloToken({
        accessToken: values.accessToken,
        refreshToken: values.refreshToken
      })
    },
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK) {
        notificationApi.success({ description: t('zns:message.initTokenSuccess') })
        formToken.resetFields()
      } else {
        notificationApi.error({ description: t('zns:message.error') })
      }
    },
    onError: () => {
      notificationApi.error({ description: t('zns:message.error') })
    }
  })

  const testOtpMutation = useMutation({
    mutationFn: async values => {
      return znsService.testSendOtp({
        phoneNumber: values.phoneNumber
      })
    },
    onSuccess: res => {
      if (res?.data?.success === true) {
        notificationApi.success({ description: t('zns:message.testOtpSuccess') })
        formOtp.resetFields()
      } else if (res?.data?.success === false) {
        notificationApi.error({
          description: getErrorMessage(res?.data, t('zns:message.error'))
        })
      } else {
        notificationApi.error({ description: t('zns:message.error') })
      }
    },
    onError: () => {
      notificationApi.error({ description: t('zns:message.error') })
    }
  })

  const onFinishToken = useCallback(
    values => {
      initTokenMutation.mutate(values)
    },
    [initTokenMutation]
  )

  const onFinishOtp = useCallback(
    values => {
      testOtpMutation.mutate(values)
    },
    [testOtpMutation]
  )

  const handleCopy = useCallback(
    value => {
      if (value) {
        navigator.clipboard.writeText(value)
        notificationApi.success({ description: t('zns:message.copied') })
      }
    },
    [notificationApi, t]
  )

  const placeholder = t('zns:placeholder.default')

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24}>
          <Form form={formToken} layout="vertical" onFinish={onFinishToken}>
            <Card
              title={t('zns:card.initAccessToken')}
              actions={[
                <div key="actions" className="flex justify-end pr-4">
                  <Button
                    type="primary"
                    icon={<Icon name="Settings" size={16} />}
                    onClick={() => formToken.submit()}
                    loading={initTokenMutation.isPending}
                  >
                    {t('zns:action.setup')}
                  </Button>
                </div>
              ]}
            >
              <Form.Item
                name="accessToken"
                label={t('zns:field.accessToken')}
                rules={[{ required: true, message: placeholder }]}
                required
              >
                <Input
                  placeholder={placeholder}
                  suffix={
                    <Icon
                      name="Copy"
                      size={16}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleCopy(formToken.getFieldValue('accessToken'))}
                    />
                  }
                />
              </Form.Item>
              <Form.Item
                name="refreshToken"
                label={t('zns:field.refreshToken')}
                rules={[{ required: true, message: placeholder }]}
                required
              >
                <Input
                  placeholder={placeholder}
                  suffix={
                    <Icon
                      name="Copy"
                      size={16}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleCopy(formToken.getFieldValue('refreshToken'))}
                    />
                  }
                />
              </Form.Item>
            </Card>
          </Form>
        </Col>
        <Col xs={24}>
          <Form form={formOtp} layout="vertical" onFinish={onFinishOtp}>
            <Card
              title={t('zns:card.testSendOtp')}
              actions={[
                <div key="actions" className="flex justify-end pr-4">
                  <Button
                    type="primary"
                    icon={<Icon name="Send" size={16} />}
                    onClick={() => formOtp.submit()}
                    loading={testOtpMutation.isPending}
                  >
                    {t('zns:action.send')}
                  </Button>
                </div>
              ]}
            >
              <Form.Item
                name="phoneNumber"
                label={t('zns:field.phoneNumber')}
                rules={[{ required: true, message: placeholder }]}
                required
              >
                <Input placeholder={placeholder} />
              </Form.Item>
            </Card>
          </Form>
        </Col>
      </Row>
    </div>
  )
}

export default ZnsAdminManagement
