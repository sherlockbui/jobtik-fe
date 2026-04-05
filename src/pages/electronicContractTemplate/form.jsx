import { Button, Card, Col, Form, Input, Row, App, Space } from 'antd'
import React, { useEffect, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import RichTextEditor from '../../components/RichTextEditor'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import electronicContractTemplateService from '../../services/electronicContractTemplateService'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { ROUTE_PATH } from '../../routes/routePath'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import { getViewMode, getDocumentTitleViewMode, VIEW_MODE } from '../../utils'
import { HTTP_STATUS, CUSTOMER_TYPE, BASE_STATUS } from '../../utils/constants'
import Select from '../../components/form/Select'
import Icon from '../../components/Icon'
import ElectronicContractTemplatePreviewModal from './ElectronicContractTemplatePreviewModal'

const ElectronicContractTemplateForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const location = useLocation()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()
  const viewMode = getViewMode(location.pathname)
  const isEdit = viewMode === VIEW_MODE.EDIT
  const isView = viewMode === VIEW_MODE.VIEW
  const [previewModalVisible, setPreviewModalVisible] = useState(false)
  useEffect(() => {
    document.title = t(getDocumentTitleViewMode(location.pathname))
  }, [t, location.pathname])

  // Fetch detail nếu là edit hoặc view
  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['electronicContractTemplate', id],
    queryFn: () => electronicContractTemplateService.getElectronicContractTemplateById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  const customerTypeWatch = Form.useWatch('customerType', form)

  // Set form values khi có data
  useEffect(() => {
    if (detailData?.data && (isEdit || isView)) {
      const { data } = detailData
      form.setFieldsValue({
        id: data.id,
        code: data.code,
        name: data.name,
        customerType: data.customerType,
        content: data.content,
        note: data.note,
        status: data.status ? 1 : 0
      })
    }
  }, [detailData, isEdit, isView, form])

  const createMutation = useMutation({
    mutationFn: async formData => {
      return electronicContractTemplateService.createElectronicContractTemplate(formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK || res.status === HTTP_STATUS.CREATED) {
        queryClient.invalidateQueries({
          queryKey: ['electronicContractTemplates'],
          refetchType: 'all'
        })
        notificationApi.success({
          description: t('electronicContractTemplate:message.createSuccess')
        })
        navigate(ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_MANAGEMENT)
      } else {
        notificationApi.error({
          description:
            t(res?.errors, {
              customerType: t(`electronicContractTemplate:form.customerType.${form.getFieldValue('customerType')}`)
            }) || t('common:error.unknown')
        })
      }
    },
    onError: error => {
      notificationApi.error({
        description:
          t(error?.errors, {
            customerType: t(`electronicContractTemplate:form.customerType.${form.getFieldValue('customerType')}`)
          }) || t('common:error.unknown')
      })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      return electronicContractTemplateService.updateElectronicContractTemplate(id, formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({
          queryKey: ['electronicContractTemplates'],
          refetchType: 'all'
        })
        notificationApi.success({
          description: t('electronicContractTemplate:message.updateSuccess')
        })
        navigate(ROUTE_PATH.ELECTRONIC_CONTRACT_TEMPLATE_MANAGEMENT)
      } else {
        notificationApi.error({
          description:
            t(res?.errors, {
              customerType: t(`electronicContractTemplate:form.customerType.${form.getFieldValue('customerType')}`)
            }) || t('common:error.unknown')
        })
      }
    },
    onError: error => {
      notificationApi.error({
        description:
          t(error?.errors, {
            customerType: t(`electronicContractTemplate:form.customerType.${form.getFieldValue('customerType')}`)
          }) || t('common:error.unknown')
      })
    }
  })

  const onFinish = useCallback(
    values => {
      const formData = {
        code: values.code,
        name: values.name,
        customerType: values.customerType,
        content: values.content,
        note: values.note,
        status: values.status
      }

      if (isEdit) {
        updateMutation.mutate({ id, formData })
      } else {
        createMutation.mutate(formData)
      }
    },
    [isEdit, id, updateMutation, createMutation]
  )

  const onPreview = useCallback(() => {
    setPreviewModalVisible(true)
  }, [])

  const handlePreviewCancel = useCallback(() => {
    setPreviewModalVisible(false)
  }, [])

  if (isLoadingDetail && (isEdit || isView)) {
    return <FormSkeleton />
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        customerType: 'PERSONAL',
        status: 1
      }}
    >
      <Card
        className="card-no-border"
        actions={
          isView
            ? [
                <Button key="preview" onClick={onPreview} variant="outlined" color="primary" icon={<Icon name="Eye" />}>
                  {t('common:action.preview')}
                </Button>
              ]
            : [
                <Space key="space">
                  <Button
                    key="preview"
                    onClick={onPreview}
                    variant="outlined"
                    color="primary"
                    icon={<Icon name="Eye" />}
                  >
                    {t('common:action.preview')}
                  </Button>
                  <Button
                    key="save"
                    type="primary"
                    icon={<Icon name="Save" />}
                    htmlType="submit"
                    loading={createMutation.isPending || updateMutation.isPending}
                  >
                    {t('common:action.save')}
                  </Button>
                </Space>
              ]
        }
      >
        <Card title={t('electronicContractTemplate:form.generalInfo')}>
          <Row gutter={16}>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="id" hidden>
                <Input />
              </Form.Item>
              <Form.Item
                label={t('electronicContractTemplate:form.field.customerType')}
                name="customerType"
                rules={[{ required: true }]}
              >
                <Select
                  disabled={isView || isEdit}
                  options={Object.keys(CUSTOMER_TYPE).map(key => ({
                    value: key,
                    label: t(`electronicContractTemplate:form.customerType.${key}`)
                  }))}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                label={t('electronicContractTemplate:form.field.code')}
                name="code"
                rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
              >
                <Input placeholder={t('electronicContractTemplate:form.field.code')} disabled={isView || isEdit} />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                label={t('electronicContractTemplate:form.field.name')}
                name="name"
                rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
              >
                <Input placeholder={t('electronicContractTemplate:form.field.name')} disabled={isView} />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                label={t('electronicContractTemplate:form.field.status')}
                name="status"
                rules={[{ required: true }]}
              >
                <Select
                  disabled={isView}
                  options={BASE_STATUS.map((ele, index) => ({
                    value: index,
                    label: t(ele)
                  }))}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item label={t('electronicContractTemplate:form.field.note')} name="note">
                <Input.TextArea
                  placeholder={t('electronicContractTemplate:form.field.note')}
                  disabled={isView}
                  autoSize={{ minRows: 3 }}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card title={t('electronicContractTemplate:form.contentInfo')}>
          <Form.Item name="content">
            <RichTextEditor
              value={form.getFieldValue('content') || ''}
              onChange={html => form.setFieldsValue({ content: html })}
              placeholder={t('electronicContractTemplate:form.field.content')}
              readOnly={isView || detailData?.data?.numberOfContracts > 0}
              minHeight={400}
              showContractFields={true}
              customerType={customerTypeWatch}
            />
          </Form.Item>
        </Card>
      </Card>

      <ElectronicContractTemplatePreviewModal
        open={previewModalVisible}
        onCancel={handlePreviewCancel}
        content={form.getFieldValue('content')}
        customerType={form.getFieldValue('customerType') || 'PERSONAL'}
      />
    </Form>
  )
}

export default ElectronicContractTemplateForm
