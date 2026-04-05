import React, { useCallback, useEffect } from 'react'
import { Button, Card, Checkbox, Col, Form, Input, Row, App } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import recruitmentProcessService from '../../services/recruitmentProcessService'
import Icon from '../../components/Icon'
import { ROUTE_PATH } from '../../routes/routePath'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import { getDocumentTitleViewMode, getViewMode, VIEW_MODE } from '../../utils'
import { HTTP_STATUS, RECRUITMENT_PROCESS_STATUS, BASE_STATUS, RECRUITMENT_PROCESS_STAGE } from '../../utils/constants'
import Select from '../../components/form/Select'

const RecruitmentProcessForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()
  const viewMode = getViewMode(location.pathname)
  const isView = viewMode === VIEW_MODE.VIEW
  const isEdit = viewMode === VIEW_MODE.EDIT

  useEffect(() => {
    document.title = t(getDocumentTitleViewMode(location.pathname))
  }, [t, location.pathname])

  const { data: detailData, isLoading } = useQuery({
    queryKey: ['recruitmentProcess', id],
    queryFn: () => recruitmentProcessService.getById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  const visibleStatusKeys = React.useMemo(() => {
    const { processCode } = detailData?.data ?? {}
    if (!processCode) return []
    const isFinish = processCode === 'FINISH'
    const allStatusKeys = Object.keys(RECRUITMENT_PROCESS_STATUS)
    if (isFinish) {
      return allStatusKeys.filter(s => s === 'OFFBOARD')
    }
    if (processCode === 'SUBMIT') {
      return allStatusKeys.filter(s => s === 'PASS')
    }
    if (processCode === 'SCAN') {
      return allStatusKeys.filter(s => s === 'PASS' || s === 'FAIL')
    }
    if (processCode === 'ONB_START') {
      return allStatusKeys.filter(s => s === 'PASS')
    }
    return allStatusKeys.filter(s => s !== 'OFFBOARD')
  }, [detailData?.data])

  useEffect(() => {
    if (detailData?.data && (isEdit || isView)) {
      const d = detailData.data
      const statusCodesList = Array.isArray(d.statusCodes) ? d.statusCodes : []
      const list = visibleStatusKeys.map(key => {
        const matched = statusCodesList.find(s => s.statusCode === key)
        return {
          statusId: key,
          checked: !!matched,
          note: matched?.description ?? matched?.note ?? ''
        }
      })
      form.setFieldsValue({
        id: d.id,
        processCode: d.processCode,
        processName: d.processName,
        stage: d.stage,
        status: d.status ?? 1,
        note: d.note,
        attachStatuses: list
      })
    }
  }, [detailData, isEdit, isView, form, visibleStatusKeys])

  const updateMutation = useMutation({
    mutationFn: ({ id: processId, payload }) => recruitmentProcessService.update(processId, payload),
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({
          queryKey: ['recruitmentProcesses'],
          refetchType: 'all'
        })
        notificationApi.success({
          description: t('recruitmentProcess:message.updateSuccess')
        })
        navigate(ROUTE_PATH.RECRUITMENT_PROCESS_MANAGEMENT)
      } else {
        notificationApi.error({
          description: res?.errors || t('recruitmentProcess:message.saveError')
        })
      }
    },
    onError: err => {
      notificationApi.error({
        description: err?.errors || t('recruitmentProcess:message.saveError')
      })
    }
  })

  const onFinish = useCallback(
    values => {
      updateMutation.mutate({
        id: values.id,
        payload: {
          status: values.status,
          note: values.note,
          attachStatuses: values.attachStatuses
        }
      })
    },
    [updateMutation]
  )

  if (isLoading || !detailData?.data) {
    return <FormSkeleton />
  }

  return (
    <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ status: 1 }}>
      <Card
        className="card-no-border"
        actions={
          isView
            ? []
            : [
                <Button
                  key="save"
                  htmlType="submit"
                  type="primary"
                  icon={<Icon name="Save" />}
                  loading={updateMutation.isPending}
                >
                  {t('common:action.save')}
                </Button>
              ]
        }
      >
        <Form.Item name="id" hidden>
          <Input />
        </Form.Item>
        <Card title={t('recruitmentProcess:form.generalInfo')}>
          <Row gutter={[40, 8]}>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                name="processCode"
                label={t('recruitmentProcess:form.field.processCode')}
                rules={[{ required: true }]}
              >
                <Input disabled />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item
                name="processName"
                label={t('recruitmentProcess:form.field.processName')}
                rules={[{ required: true }]}
              >
                <Input disabled />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="stage" label={t('recruitmentProcess:form.field.stage')} rules={[{ required: true }]}>
                <Select
                  options={Object.keys(RECRUITMENT_PROCESS_STAGE).map(key => ({
                    value: key,
                    label: t(`recruitmentProcess:stage.${key}`)
                  }))}
                  disabled
                  placeholder={t('recruitmentProcess:form.field.stage')}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="status" label={t('common:search.status')} rules={[{ required: true }]}>
                <Select
                  options={BASE_STATUS.map((status, index) => ({ value: index, label: t(status) }))}
                  disabled={isView}
                  placeholder={t('common:search.status')}
                />
              </Form.Item>
            </Col>
            <Col md={8} sm={12} xs={24}>
              <Form.Item name="note" label={t('recruitmentProcess:form.field.note')}>
                <Input.TextArea
                  autoSize={{ minRows: 3 }}
                  disabled={isView}
                  placeholder={t('recruitmentProcess:form.field.note')}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card title={t('recruitmentProcess:form.attachStatus')}>
          {visibleStatusKeys.map((s, idx) => (
            <Form.Item key={s} noStyle shouldUpdate={(prev, curr) => prev?.attachStatuses !== curr?.attachStatuses}>
              {() => {
                const list = form.getFieldValue('attachStatuses') || []
                const checked = !!list[idx]?.checked
                return (
                  <Row gutter={[8, 40]} style={{ marginBottom: 8 }}>
                    <Col flex="none">
                      <Form.Item name={['attachStatuses', idx, 'statusId']} initialValue={s} hidden>
                        <Input />
                      </Form.Item>
                      <Form.Item name={['attachStatuses', idx, 'checked']} valuePropName="checked" noStyle>
                        <Checkbox
                          disabled={isView}
                          id={s}
                          onChange={() => form.validateFields([['attachStatuses', idx, 'note']])}
                        />
                      </Form.Item>
                    </Col>
                    <Col flex="120px">
                      <label htmlFor={s}>{t(`recruitmentProcess:status.${s}`)}</label>
                    </Col>
                    <Col flex="500px">
                      <Form.Item
                        name={['attachStatuses', idx, 'note']}
                        noStyle
                        rules={[
                          {
                            validator: (_, value) => {
                              const list = form.getFieldValue('attachStatuses') || []
                              const checked = list[idx]?.checked
                              if (!checked) return Promise.resolve()
                              if (!value || !String(value).trim()) {
                                return Promise.reject(new Error(t('recruitmentProcess:form.attachStatusNoteRequired')))
                              }
                              if (String(value).length > 255) {
                                return Promise.reject(new Error(t('recruitmentProcess:form.attachStatusNoteMax255')))
                              }
                              return Promise.resolve()
                            }
                          }
                        ]}
                      >
                        <Input
                          placeholder={t('recruitmentProcess:form.attachStatusNotePlaceholder')}
                          maxLength={255}
                          width="200px"
                          disabled={isView || !checked}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                )
              }}
            </Form.Item>
          ))}
        </Card>
      </Card>
    </Form>
  )
}

export default RecruitmentProcessForm
