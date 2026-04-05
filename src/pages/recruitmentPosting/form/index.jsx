import React, { useEffect, useState } from 'react'
import { App, Button, Card, Col, Form, Row, Space, Steps } from 'antd'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { SaveOutlined } from '@ant-design/icons'
import recruitmentPostingService from '../../../services/recruitmentPostingService'
import { ROUTE_PATH } from '../../../routes/routePath'
import { HTTP_STATUS, RECRUITMENT_POSTING_STATUS } from '../../../utils/constants'
import { getViewMode, VIEW_MODE } from '../../../utils'
import { FormSkeleton } from '../../../components/feedback/Skeleton'
import StepGeneralInfo from './StepGeneralInfo'
import StepDescription from './StepDescription'
import StepLocation from './StepLocation'
import StepPolicy from './StepPolicy'
import { BadgeDollarSign, FilePenLine, FileText, MapPin } from 'lucide-react'

const STEP_GENERAL = 0
const STEP_DESCRIPTION = 1
const STEP_LOCATION = 2

const RecruitmentPostingForm = () => {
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

  const [currentStep, setCurrentStep] = useState(STEP_GENERAL)
  const [isPublic, setIsPublic] = useState(false)

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['recruitmentPosting', id],
    queryFn: () => recruitmentPostingService.getRecruitmentPostingById(id),
    enabled: !!id
  })

  useEffect(() => {
    if (detailData?.data && (isEdit || isView)) {
      const { data } = detailData
      const mappedAddresses =
        data.addresses?.map(addr => {
          const isMergeAfter = addr.communeMerge === 'AFTER'
          const commune = addr.commune || {}
          const district = isMergeAfter ? null : commune.district
          const province = isMergeAfter ? commune.province : district ? district?.province : {}

          return {
            id: addr.id,
            addressType: addr.communeMerge,
            addressDetail: addr.addressLine,
            quantity: addr.quantity,

            wardId: commune.id,
            wardName: commune.name,
            districtId: district?.id,
            districtName: district?.name,
            cityId: province?.id,
            cityName: province?.name,
            code: addr.code
          }
        }) || []

      // --- XỬ LÝ MAPPING PROCESSES ---
      // Form mong đợi dạng: { "1": { enabled: true, commission: 123 }, "2": ... }
      const mappedProcesses = {}
      if (data.processes) {
        data.processes.forEach(proc => {
          mappedProcesses[proc.id] = {
            enabled: true,
            commission: proc.commission ? Number.parseInt(proc.commission) : null
          }
        })
      }
      form.setFieldsValue({
        ...data,
        partnerId: data.partner?.id,
        categoryId: data.category?.id,
        positionId: data.position?.id,
        workingTypeId: data.workingType?.id,
        levelIds: data.levels?.map(lvl => lvl.id),
        publishedDate: data.publishedDate ? dayjs(data.publishedDate) : null,
        expiryAt: data.expiryAt ? dayjs(data.expiryAt) : null,
        postingAddresses: mappedAddresses,
        processes: mappedProcesses
      })
      setIsPublic(data.status === RECRUITMENT_POSTING_STATUS.PUBLISHED)
    }
  }, [detailData, isEdit, isView, form])

  const mutationConfig = {
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['recruitmentPostings'], refetchType: 'all' })
        queryClient.invalidateQueries({ queryKey: ['recruitmentPosting'] })
        notificationApi.success({
          description: isEdit
            ? t('recruitmentPosting:message.updateSuccess')
            : t('recruitmentPosting:message.createSuccess')
        })
        navigate(ROUTE_PATH.RECRUITMENT_POSTING_MANAGEMENT)
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  }

  const createMutation = useMutation({
    mutationFn: formData => recruitmentPostingService.createRecruitmentPosting(formData),
    ...mutationConfig
  })

  const updateMutation = useMutation({
    mutationFn: formData => recruitmentPostingService.updateRecruitmentPosting(id, formData),
    ...mutationConfig
  })

  const onFinish = values => {
    const allValues = { ...values, ...form.getFieldsValue(true) }

    const processesPayload = []
    if (allValues.processes) {
      Object.entries(allValues.processes).forEach(([key, val]) => {
        if (val && val.enabled) {
          processesPayload.push({
            recruitmentProcessId: Number(key),
            commission: val.commission || 0,
            status: 1
          })
        }
      })
    }

    const addressesPayload =
      allValues.postingAddresses?.map(item => ({
        id: item.id,
        communeId: item.wardId,
        communeMerge: item.addressType,
        addressLine: item.addressDetail,
        quantity: Number(item.quantity),
        districtId: item.districtId || null
      })) || []

    const payload = {
      ...allValues,
      publishedDate: allValues.publishedDate ? allValues.publishedDate?.format('YYYY-MM-DD HH:mm:ss') : null,
      expiryAt: allValues.expiryAt ? allValues.expiryAt?.format('YYYY-MM-DD HH:mm:ss') : null,
      processes: processesPayload,
      addresses: addressesPayload
    }
    delete payload.postingAddresses

    if (isEdit) updateMutation.mutate(payload)
    else createMutation.mutate(payload)
  }

  const handleNext = async () => {
    try {
      if (isView) {
        setCurrentStep(prev => prev + 1)
        return
      }

      let fieldsToValidate = []

      if (currentStep === STEP_GENERAL) {
        fieldsToValidate = [
          'jobCode',
          'title',
          'partnerId',
          'workType',
          'categoryId',
          'positionId',
          'warrantyPeriod',
          'status',
          'expiryAt'
        ]
        const status = form.getFieldValue('status')
        if (status === RECRUITMENT_POSTING_STATUS.SCHEDULED) {
          fieldsToValidate.push('publishedDate')
        }
      } else if (currentStep === STEP_DESCRIPTION) {
        const { description, requirement, benefits } = form.getFieldsValue(['description', 'requirement', 'benefits'])

        const isEmpty = value => !value || value.replace(/<[^>]*>/g, '').trim() === ''

        if (isEmpty(description) && isEmpty(requirement) && isEmpty(benefits)) {
          notificationApi.warning({
            message: t('recruitmentPosting:message.atLeastOneDescription')
          })
          return
        }
      } else if (currentStep === STEP_LOCATION) {
        const addresses = form.getFieldValue('postingAddresses')
        if (!addresses || addresses.length === 0) {
          notificationApi.warning({ message: t('recruitmentPosting:message.atLeastOneAddress') })
          return
        }
      }

      if (fieldsToValidate.length > 0) {
        await form.validateFields(fieldsToValidate)
      }
      setCurrentStep(prev => prev + 1)
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const steps = [
    {
      title: t('recruitmentPosting:steps.general'),
      content: (
        <StepGeneralInfo isView={isView} isEdit={isEdit} isPublic={isPublic} form={form} data={detailData?.data} />
      ),
      icon: <FileText size={30} />
    },
    {
      title: t('recruitmentPosting:steps.description'),
      content: <StepDescription isView={isView} form={form} />,
      icon: <FilePenLine size={30} />
    },
    {
      title: t('recruitmentPosting:steps.location'),
      content: <StepLocation isView={isView} form={form} />,
      icon: <MapPin size={30} />
    },
    {
      title: t('recruitmentPosting:steps.policy'),
      content: <StepPolicy isView={isView} />,
      icon: <BadgeDollarSign size={30} />
    }
  ]

  if ((isEdit || isView) && isLoadingDetail) return <FormSkeleton />

  const renderActions = () => {
    const buttons = []

    if (currentStep > 0) {
      buttons.push(
        <Button key="back" onClick={() => setCurrentStep(p => p - 1)}>
          {t('common:action.back')}
        </Button>
      )
    }

    if (currentStep < steps.length - 1) {
      buttons.push(
        <Button key="next" variant="outlined" color="primary" onClick={handleNext}>
          {t('common:action.next')}
        </Button>
      )
    }

    if (currentStep === steps.length - 1 && !isView) {
      buttons.push(
        <Button
          key="save"
          type="primary"
          icon={<SaveOutlined />}
          onClick={() => form.submit()}
          loading={createMutation.isPending || updateMutation.isPending}
        >
          {isEdit ? t('common:action.update') : t('common:action.save')}
        </Button>
      )
    }

    return buttons.length > 0 ? [<Space key="actions">{buttons}</Space>] : []
  }

  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
      <Card className="card-no-border" actions={renderActions()}>
        <Card>
          <Steps
            current={currentStep}
            items={steps.map((s, index) => ({
              title: s.title,
              icon: s.icon,
              status: index <= currentStep ? 'finish' : 'wait'
            }))}
          />
        </Card>
        {steps[currentStep].content}
      </Card>
    </Form>
  )
}

export default RecruitmentPostingForm
