import { Button, Card, Col, Form, Input, Row, Radio, App, Upload, Modal, Space } from 'antd'
import React, { useEffect, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import RichTextEditor from '../../components/RichTextEditor'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import policyService from '../../services/policyService'
import Icon from '../../components/Icon'
import { ROUTE_PATH } from '../../routes/routePath'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import {
  getViewMode,
  getDocumentTitleViewMode,
  VIEW_MODE,
  normFile,
  downloadMedia,
  getAbsoluteMediaUrl
} from '../../utils'
import { HTTP_STATUS, POLICY_TYPE, BASE_STATUS } from '../../utils/constants'
import Select from '../../components/form/Select'
import { InboxOutlined } from '@ant-design/icons'
import PolicyPreviewModal from './PolicyPreviewModal'
import CvPreviewModal from '../candidateApplication/form/CvPreviewModal'
const { Dragger } = Upload
const PolicyForm = () => {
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
  const isCreate = viewMode === VIEW_MODE.CREATE

  const [contentType, setContentType] = useState('richtext')
  const [previewModalVisible, setPreviewModalVisible] = useState(false)
  const [cvPreviewOpen, setCvPreviewOpen] = useState(false)
  const [cvPreviewUrl, setCvPreviewUrl] = useState(null)

  useEffect(() => {
    document.title = t(getDocumentTitleViewMode(location.pathname))
  }, [t, location.pathname])

  // Fetch detail nếu là edit hoặc view
  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['policy', id],
    queryFn: () => policyService.getPolicyById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  // Set form values khi có data
  useEffect(() => {
    if (detailData?.data && (isEdit || isView)) {
      const { data } = detailData
      const contentTypeValue = data.contentType || 'richtext'
      setContentType(contentTypeValue)

      form.setFieldsValue({
        id: data.id,
        code: data.code,
        name: data.name,
        type: data.type,
        description: data.description,
        content: data.content,
        contentType: contentTypeValue,
        document: data.document,
        status: data.status
      })

      // Set fileList nếu có document (getLastMediaUrl from API)
      if (contentTypeValue === 'file' && data.document) {
        const fileUrl = getAbsoluteMediaUrl(data.document)
        let fileName = data.documentFileName
        if (!fileName) {
          const urlFileName = (typeof data.document === 'string' ? data.document : '').split('/').pop() || ''
          if (urlFileName.includes('.')) {
            fileName = urlFileName
          } else {
            const mimeToExt = {
              'application/pdf': '.pdf',
              'application/msword': '.doc',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
              'image/jpeg': '.jpg',
              'image/png': '.png'
            }
            const ext = mimeToExt[data.documentMimeType] || ''
            fileName = urlFileName || `cv${ext}`
          }
        }
        form.setFieldsValue({
          documentFile: [
            {
              uid: '-1',
              name: fileName,
              status: 'done',
              url: fileUrl,
              size: data.documentFileSize || 0,
              type: data.documentMimeType || 'application/octet-stream'
            }
          ]
        })
      }
    }
  }, [detailData, isEdit, isView, form])

  // Watch contentType change
  const formContentType = Form.useWatch('contentType', form)
  useEffect(() => {
    if (formContentType) {
      setContentType(formContentType)
    }
  }, [formContentType])

  const createMutation = useMutation({
    mutationFn: async formData => {
      return policyService.createPolicy(formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['policies'], refetchType: 'all' })
        notificationApi.success({ description: t('policy:message.createSuccess') })
        navigate(ROUTE_PATH.POLICY_MANAGEMENT)
      } else {
        notificationApi.error({
          description:
            t(res?.errors, { type: t(`policy:type.${form.getFieldValue('type')}`) }) || t('common:error.unknown')
        })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async formData => {
      return policyService.updatePolicy(id, formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['policies'], refetchType: 'all' })
        notificationApi.success({ description: t('policy:message.updateSuccess') })
        navigate(ROUTE_PATH.POLICY_MANAGEMENT)
      } else {
        notificationApi.error({
          description:
            t(res?.errors, { type: t(`policy:type.${form.getFieldValue('type')}`) }) || t('common:error.unknown')
        })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onFinish = useCallback(
    formData => {
      if (isEdit) {
        updateMutation.mutate(formData)
      } else {
        createMutation.mutate(formData)
      }
    },
    [isEdit, updateMutation, createMutation]
  )

  const handlePreview = useCallback(() => {
    if (contentType !== 'richtext') return
    setPreviewModalVisible(true)
  }, [contentType])

  const handlePreviewCancel = useCallback(() => {
    setPreviewModalVisible(false)
  }, [])

  const handleFilePreview = useCallback(
    file => {
      if (file?.originFileObj && !file?.url && !file?.response?.url) {
        const blobUrl = URL.createObjectURL(file.originFileObj)
        setCvPreviewUrl(blobUrl)
        setCvPreviewOpen(true)
        return
      }

      const rawUrl = file?.url ?? file?.response?.url
      if (!rawUrl) {
        notificationApi.warning({
          description: t('policy:form.upload.saveFirstToDownload')
        })
        return
      }
      const fileUrl = getAbsoluteMediaUrl(rawUrl)
      if (!fileUrl) {
        notificationApi.error({ description: t('common:message.downloadError') })
        return
      }
      setCvPreviewUrl(fileUrl)
      setCvPreviewOpen(true)
    },
    [notificationApi, t]
  )

  const handleDownloadFile = useCallback(
    file => {
      // Nếu được gọi từ danh sách upload (click icon download)
      if (file) {
        const rawUrl = file?.url ?? file?.response?.url
        if (!rawUrl) {
          notificationApi.warning({
            description: t('policy:form.upload.saveFirstToDownload')
          })
          return
        }
        const fileUrl = getAbsoluteMediaUrl(rawUrl)
        if (!fileUrl) {
          notificationApi.error({ description: t('common:message.downloadError') })
          return
        }
        const fileName = file.name || file?.response?.name || 'document'
        const isPrivateMedia = rawUrl.includes('/media/') || rawUrl.includes('media/')
        if (isPrivateMedia) {
          downloadMedia(
            fileUrl,
            fileName,
            () => {
              notificationApi.success({ description: t('common:message.downloadSuccess') })
            },
            err => {
              notificationApi.error({ description: t(err) })
            }
          )
        } else {
          window.open(fileUrl, '_blank')
        }
        return
      }

      // Nếu được gọi từ PolicyPreviewModal (footer download)
      const documentUrl = form.getFieldValue('document')
      const documentFile = form.getFieldValue('documentFile')
      const fileName = documentFile?.[0]?.name || 'document'

      if (documentUrl) {
        const fileUrl = getAbsoluteMediaUrl(documentUrl)
        if (documentUrl.includes('/media/') || documentUrl.includes('media/')) {
          downloadMedia(
            fileUrl,
            fileName,
            () => {
              notificationApi.success({ description: t('common:message.downloadSuccess') })
            },
            err => {
              notificationApi.error({ description: t(err) })
            }
          )
        } else {
          window.open(fileUrl, '_blank')
        }
      }
    },
    [form, notificationApi, t]
  )

  if ((isEdit || isView) && isLoadingDetail) {
    return <FormSkeleton />
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        contentType: 'richtext',
        status: 1,
        type: 'ACCOUNT_REGISTRATION'
      }}
    >
      <Card
        className="card-no-border"
        actions={[
          <Space key="space">
            {contentType === 'richtext' && (
              <Button
                key="preview"
                color="primary"
                variant="outlined"
                icon={<Icon name="Eye" />}
                onClick={handlePreview}
              >
                {t('policy:form.action.preview')}
              </Button>
            )}
            {!isView && (
              <Button
                key="save"
                type="primary"
                icon={<Icon name="Save" />}
                onClick={() => form.submit()}
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {t('common:action.save')}
              </Button>
            )}
          </Space>
        ]}
      >
        <Card title={t('policy:form.generalInfo')}>
          <Form.Item name="id" hidden>
            <Input />
          </Form.Item>

          <Row gutter={[40, 8]}>
            <Col md={8} sm={12} xs={24}>
              <Form.Item label={t('policy:form.field.type')} name="type" rules={[{ required: true }]}>
                <Select
                  placeholder={t('policy:form.field.type')}
                  disabled={isView || isEdit}
                  options={Object.keys(POLICY_TYPE).map(type => ({
                    value: type,
                    label: t(`policy:type.${type}`)
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8} hidden={isCreate}>
              <Form.Item label={t('policy:form.field.code')} name="code">
                <Input placeholder={t('policy:form.field.code')} disabled={true} />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                label={t('policy:form.field.name')}
                name="name"
                rules={[{ required: true }, { max: 255 }, { whitespace: true }]}
              >
                <Input placeholder={t('policy:form.field.name')} disabled={isView} />
              </Form.Item>
            </Col>

            <Col md={8} sm={12} xs={24}>
              <Form.Item label={t('policy:form.field.status')} name="status" rules={[{ required: true }]}>
                <Select
                  disabled={isView}
                  options={BASE_STATUS.map((status, index) => ({
                    value: index,
                    label: t(status)
                  }))}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item label={t('policy:form.field.note')} name="description">
                <Input.TextArea placeholder={t('policy:form.field.note')} disabled={isView} autoSize={{ minRows: 3 }} />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card title={t('policy:form.contentInfo')}>
          <Form.Item name="contentType" rules={[{ required: true }]}>
            <Radio.Group
              disabled={isView}
              onChange={e => {
                setContentType(e.target.value)
                if (e.target.value === 'richtext') {
                  form.setFieldsValue({ document: null })
                } else {
                  form.setFieldsValue({ content: null })
                }
              }}
            >
              <Radio value="richtext">{t('policy:contentType.richtext')}</Radio>
              <Radio value="file">{t('policy:contentType.file')}</Radio>
            </Radio.Group>
          </Form.Item>
          {contentType === 'richtext' ? (
            <Form.Item
              label={t('policy:form.field.content')}
              name="content"
              rules={[{ required: contentType === 'richtext' }]}
            >
              <RichTextEditor
                value={form.getFieldValue('content') || ''}
                onChange={html => form.setFieldsValue({ content: html })}
                placeholder={t('policy:form.field.content')}
                readOnly={isView}
                minHeight={400}
              />
            </Form.Item>
          ) : (
            <Row>
              <Col span={6}>
                <Form.Item
                  name="documentFile"
                  rules={[{ required: contentType === 'file', message: t('policy:form.upload.required') }]}
                  valuePropName="fileList"
                  getValueFromEvent={normFile}
                >
                  <Dragger
                    maxCount={1}
                    beforeUpload={() => false}
                    disabled={isView}
                    accept="*/*"
                    onPreview={handleFilePreview}
                    showUploadList={{
                      showPreviewIcon: true,
                      showRemoveIcon: !isView,
                      showDownloadIcon: true
                    }}
                  >
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">{t('common:action.clickOrDrag')}</p>
                    <p className="ant-upload-hint">{t('policy:form.upload.onlyOneFile')}</p>
                  </Dragger>
                </Form.Item>
              </Col>
            </Row>
          )}
        </Card>
      </Card>

      {contentType === 'richtext' && (
        <PolicyPreviewModal
          open={previewModalVisible}
          onCancel={handlePreviewCancel}
          contentType={contentType}
          content={form.getFieldValue('content')}
          document={form.getFieldValue('document')}
          onDownload={() => handleDownloadFile()}
        />
      )}
      {contentType === 'file' && (
        <CvPreviewModal
          open={cvPreviewOpen}
          onClose={() => {
            if (cvPreviewUrl?.startsWith('blob:')) {
              URL.revokeObjectURL(cvPreviewUrl)
            }
            setCvPreviewOpen(false)
            setCvPreviewUrl(null)
          }}
          cvPreviewUrl={cvPreviewUrl}
          candidateName={form.getFieldValue('name')}
          t={t}
        />
      )}
    </Form>
  )
}

export default PolicyForm
