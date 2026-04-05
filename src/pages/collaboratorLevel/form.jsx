import { Button, Card, Col, Form, Input, Row, App, Typography } from 'antd'
import { HTTP_STATUS, BASE_STATUS, INTEGER_MAX_VALUE, DATETIME_FORMATS } from '../../utils/constants'
import React, { useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import collaboratorLevelService from '../../services/collaboratorLevelService'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Icon from '../../components/Icon'
import { ROUTE_PATH } from '../../routes/routePath'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import { getViewMode, getDocumentTitleViewMode, VIEW_MODE, formatDate } from '../../utils'
import dayjs from 'dayjs'
import InputNumber from '../../components/form/InputNumber'
import DatePicker from '../../components/form/DatePicker'
import Select from '../../components/form/Select'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import SortableBenefitItem from './SortableBenefitItem'
const { TextArea } = Input
const { Text } = Typography

const CollaboratorLevelForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()
  const viewMode = getViewMode(location.pathname)
  const isEdit = viewMode === VIEW_MODE.EDIT
  const isView = viewMode === VIEW_MODE.VIEW

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  )

  useEffect(() => {
    document.title = t(getDocumentTitleViewMode(location.pathname))
  }, [t, location.pathname])

  // Fetch detail nếu là edit hoặc view
  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['collaboratorLevel', id],
    queryFn: () => collaboratorLevelService.getCollaboratorLevelById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  // Set form values khi có data
  useEffect(() => {
    if (detailData?.data && (isEdit || isView)) {
      const { data } = detailData
      const benefits = data.benefits
        ? data.benefits.map((benefit, index) => ({
            name: benefit.name,
            sortOrder: index + 1
          }))
        : []

      form.setFieldsValue({
        id: data.id,
        code: data.code,
        name: data.name,
        sortOrder: data.sortOrder,
        minOnboardCount: data.minOnboardCount,
        accumulationCycleMonths: data.accumulationCycleMonths,
        upgradeReward: data.upgradeReward,
        effectiveFrom: data.effectiveFrom ? dayjs(data.effectiveFrom) : null,
        effectiveTo: data.effectiveTo ? dayjs(data.effectiveTo) : null,
        status: data.status,
        note: data.note,
        benefits
      })
    }
  }, [detailData, isEdit, isView, form])

  const createMutation = useMutation({
    mutationFn: async formData => {
      return collaboratorLevelService.createCollaboratorLevel(formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorLevels'], refetchType: 'all' })
        notificationApi.success({ description: t('collaboratorLevel:message.createSuccess') })
        navigate(ROUTE_PATH.COLLABORATOR_LEVEL_MANAGEMENT)
      } else {
        notificationApi.error({
          description: t(res?.errors, { sortOrder: form.getFieldValue('sortOrder') })
        })
      }
    },
    onError: error => {
      notificationApi.error({
        description: t(error?.errors, { sortOrder: form.getFieldValue('sortOrder') })
      })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async formData => {
      return collaboratorLevelService.updateCollaboratorLevel(id, formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorLevels'], refetchType: 'all' })
        notificationApi.success({ description: t('collaboratorLevel:message.updateSuccess') })
        navigate(ROUTE_PATH.COLLABORATOR_LEVEL_MANAGEMENT)
      } else {
        notificationApi.error({
          description: t(res?.errors, { sortOrder: form.getFieldValue('sortOrder') })
        })
      }
    },
    onError: error => {
      notificationApi.error({
        description: t(error?.errors, { sortOrder: form.getFieldValue('sortOrder') })
      })
    }
  })

  const onFinish = useCallback(
    formData => {
      const benefits = formData.benefits || []
      const payload = {
        ...formData,
        effectiveFrom: formData.effectiveFrom ? formatDate(formData.effectiveFrom, DATETIME_FORMATS.DATE_ONLY) : null,
        effectiveTo: formData.effectiveTo ? formatDate(formData.effectiveTo, DATETIME_FORMATS.DATE_ONLY) : null,
        benefits: benefits.map((benefit, index) => ({
          name: benefit.name || '',
          sortOrder: benefit.sortOrder || index + 1
        }))
      }

      if (isEdit) {
        updateMutation.mutate(payload)
      } else {
        createMutation.mutate(payload)
      }
    },
    [isEdit, updateMutation, createMutation]
  )

  const handleDragEnd = useCallback(
    event => {
      const { active, over } = event

      if (active.id !== over?.id) {
        const benefits = form.getFieldValue('benefits') || []
        const oldIndex = benefits.findIndex((_, index) => `benefit-${index}` === active.id)
        const newIndex = benefits.findIndex((_, index) => `benefit-${index}` === over.id)

        const newBenefits = arrayMove(benefits, oldIndex, newIndex)
        // Update sortOrder based on new position
        const updatedBenefits = newBenefits.map((benefit, index) => ({
          ...benefit,
          sortOrder: index + 1
        }))

        form.setFieldsValue({ benefits: updatedBenefits })
      }
    },
    [form]
  )

  if ((isEdit || isView) && isLoadingDetail) {
    return <FormSkeleton />
  }

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          status: 1,
          sortOrder: 0,
          accumulationCycleMonths: 0,
          upgradeReward: 0,
          minOnboardCount: 0,
          effectiveFrom: dayjs().startOf('month'),
          effectiveTo: dayjs().endOf('month')
        }}
      >
        <Form.Item name="id" hidden>
          <Input />
        </Form.Item>

        {/* Card 1: Thông tin chung */}
        <Card
          className="card-no-border"
          actions={
            isView
              ? []
              : [
                  <Button
                    key="save"
                    type="primary"
                    icon={<Icon name="Save" />}
                    onClick={() => form.submit()}
                    loading={createMutation.isPending || updateMutation.isPending}
                  >
                    {t('common:action.save')}
                  </Button>
                ]
          }
        >
          <Card title={t('collaboratorLevel:form.generalInfo')}>
            <Row gutter={[40, 8]}>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.code')}
                  name="code"
                  rules={[{ required: true }, { whitespace: true }, { max: 255 }]}
                >
                  <Input placeholder={t('collaboratorLevel:form.field.code')} disabled={isView || isEdit} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.name')}
                  name="name"
                  rules={[{ required: true }, { whitespace: true }, { max: 255 }]}
                >
                  <Input placeholder={t('collaboratorLevel:form.field.name')} disabled={isView} />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.sortOrder')}
                  name="sortOrder"
                  rules={[{ required: true }]}
                >
                  <InputNumber
                    min={0}
                    max={INTEGER_MAX_VALUE}
                    placeholder={t('collaboratorLevel:form.field.sortOrder')}
                    disabled={isView}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.minOnboardCount')}
                  name="minOnboardCount"
                  rules={[{ required: true }]}
                >
                  <InputNumber
                    min={0}
                    max={INTEGER_MAX_VALUE}
                    placeholder={t('collaboratorLevel:form.field.minOnboardCount')}
                    disabled={isView}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.accumulationCycleMonths')}
                  name="accumulationCycleMonths"
                  rules={[{ required: true }]}
                >
                  <InputNumber
                    min={0}
                    max={INTEGER_MAX_VALUE}
                    placeholder={t('collaboratorLevel:form.field.accumulationCycleMonths')}
                    disabled={isView}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.upgradeReward')}
                  name="upgradeReward"
                  rules={[{ required: true }]}
                >
                  <InputNumber
                    min={0}
                    max={INTEGER_MAX_VALUE}
                    placeholder={t('collaboratorLevel:form.field.upgradeReward')}
                    disabled={isView}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.effectiveFrom')}
                  name="effectiveFrom"
                  rules={[{ required: true }]}
                >
                  <DatePicker
                    placeholder={t('collaboratorLevel:form.field.effectiveFrom')}
                    disabled={isView}
                    disabledDate={current => {
                      if (!current) return false
                      // Chỉ cho phép chọn ngày 1 của tháng
                      return current.date() !== 1
                    }}
                    onChange={value => {
                      if (value && value.date() !== 1) {
                        // Tự động set về ngày 1 của tháng
                        const firstDayOfMonth = value.startOf('month')
                        form.setFieldsValue({ effectiveFrom: firstDayOfMonth })
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item
                  label={t('collaboratorLevel:form.field.effectiveTo')}
                  name="effectiveTo"
                  rules={[{ required: true }]}
                >
                  <DatePicker
                    placeholder={t('collaboratorLevel:form.field.effectiveTo')}
                    disabled={isView}
                    disabledDate={current => {
                      if (!current) return false
                      // Chỉ cho phép chọn ngày cuối cùng của tháng
                      const lastDayOfMonth = current.endOf('month')
                      return current.date() !== lastDayOfMonth.date()
                    }}
                    onChange={value => {
                      if (value) {
                        // Tự động set về ngày cuối cùng của tháng
                        const lastDayOfMonth = value.endOf('month')
                        form.setFieldsValue({ effectiveTo: lastDayOfMonth })
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col md={8} sm={12} xs={24}>
                <Form.Item label={t('collaboratorLevel:form.field.status')} name="status" rules={[{ required: true }]}>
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
                <Form.Item label={t('collaboratorLevel:form.field.note')} name="note">
                  <TextArea
                    autoSize={{ minRows: 3 }}
                    placeholder={t('collaboratorLevel:form.field.note')}
                    disabled={isView}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Card 2: Danh sách quyền lợi */}
          <Card title={t('collaboratorLevel:form.benefitsList')}>
            <div className="mb-3">
              <Text italic style={{ color: '#758367' }}>
                {t('collaboratorLevel:form.benefitsListDescription')}
              </Text>
            </div>
            <Form.List name="benefits">
              {(fields, { add }) => (
                <>
                  {fields.length > 0 && (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                      <SortableContext
                        items={fields.map((_, index) => `benefit-${index}`)}
                        strategy={verticalListSortingStrategy}
                      >
                        {fields.map((field, index) => (
                          <SortableBenefitItem
                            key={field.key}
                            id={`benefit-${index}`}
                            index={index}
                            isView={isView}
                            t={t}
                            form={form}
                          />
                        ))}
                      </SortableContext>
                    </DndContext>
                  )}
                  {!isView && (
                    <Button
                      type="dashed"
                      icon={<Icon name="Plus" />}
                      onClick={() => {
                        add({ name: '' })
                      }}
                      block
                    >
                      {t('common:action.create')}
                    </Button>
                  )}
                </>
              )}
            </Form.List>
          </Card>
        </Card>
      </Form>
    </>
  )
}

export default CollaboratorLevelForm
