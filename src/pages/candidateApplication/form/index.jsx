import { Button, Card, Form, App } from 'antd'
import React, { useEffect, useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import candidateApplicationService from '../../../services/candidateApplicationService'
import Icon from '../../../components/Icon'
import { ROUTE_PATH } from '../../../routes/routePath'
import { FormSkeleton } from '../../../components/feedback/Skeleton'
import { HTTP_STATUS, ADDRESS_MERGE_TYPE } from '../../../utils/constants'
import { getViewMode, VIEW_MODE, getAbsoluteMediaUrl } from '../../../utils'
import communeService from '../../../services/communeService'
import dayjs from 'dayjs'
import { convertStringToDateTime } from '../../../utils/timezone'
import GeneralInfoSection from './GeneralInfoSection'
import StatusHistoryTable from './StatusHistoryTable'
import PermanentAddressSection from './PermanentAddressSection'
import ApplicationInfoSection from './ApplicationInfoSection'
import CvPreviewModal from './CvPreviewModal'

const mapStatusHistoryItem = item => {
  if (!item || typeof item !== 'object') return item
  return {
    ...item,
    description: item.description ?? item.note,
    createdBy: item.createdBy ?? item.created_by,
    createdAt: item.createdAt ?? item.created_at,
    actionName: item.actionName ?? item.recruitment_process_status_name
  }
}

const mapDetailToApplicationData = raw => {
  if (!raw || typeof raw !== 'object') return {}
  const g = raw.generalInfo
  const a = raw.applicationInfo
  if (g || a) {
    return {
      id: raw.id,
      applicationId: g?.applicationId,
      candidateId: g?.candidateId,
      candidateCode: g?.candidateCode,
      recruitmentPostingId: g?.recruitmentPostingId,
      recruitmentPostingTitle: g?.recruitmentPostingCode,
      recruitmentPostingCode: g?.recruitmentPostingCode,
      workingTypeName: g?.workingTypeName,
      candidateName: g?.fullNamee,
      fullName: g?.fullName,
      birthday: g?.birthday,
      gender: g?.gender,
      phoneNumber: g?.phoneNumber,
      email: g?.email,
      identityOrPassport: g?.identityNumber,
      legalAddress: g?.legalAddress,
      addressFull: g?.addressFull,
      heightCm: (() => {
        const v = g?.heightCm ?? raw.heightCm
        return v != null && v !== '' ? Math.round(Number(v)) : v
      })(),
      weightKg: (() => {
        const v = g?.weightKg ?? raw.weightKg
        return v != null && v !== '' ? Math.round(Number(v)) : v
      })(),
      portraitPhotoUrl: g?.portraitPhotoUrl,
      fullBodyPhotoUrl: g?.fullBodyPhotoUrl,
      legalCommuneMerge: g.legalCommuneMerge,
      legalProvinceId: g.legalProvince ? g.legalProvince.id : null,
      legalDistrictId: g.legalDistrict ? g.legalDistrict.id : null,
      legalCommuneId: g.legalCommune ? g.legalCommune.id : null,
      recruitmentAddressId: a.recruitmentAddressId,
      recruitmentProcessName: a?.recruitmentProcessName,
      recruitmentProcessStatusCode: a?.recruitmentProcessStatusCode,
      recruitmentProcessStatusName: a?.recruitmentProcessStatusName,
      stage: a?.stage,
      experienceYears: a?.experienceYears,
      cvUrl: a?.cvUrl,
      cvFileName: a?.cvFileName,
      experienceDescription: a?.experienceDescription,
      statusHistories: (raw.statusHistories ?? []).map(mapStatusHistoryItem)
    }
  }
  return raw
}

const CandidateApplicationForm = () => {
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

  const [cvPreviewVisible, setCvPreviewVisible] = useState(false)
  const [cvPreviewUrl, setCvPreviewUrl] = useState('')

  useEffect(() => {
    if (isView) {
      document.title = t('candidateApplication:form.action.view')
    } else if (isEdit) {
      document.title = t('candidateApplication:form.action.update')
    }
  }, [t, isView, isEdit])

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['candidateApplication', id],
    queryFn: () => candidateApplicationService.getCandidateApplicationById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  const applicationData = useMemo(() => mapDetailToApplicationData(detailData?.data || {}), [detailData])

  const legalProvinceId = Form.useWatch('legalProvinceId', form)
  const legalDistrictId = Form.useWatch('legalDistrictId', form)
  const legalCommuneId = Form.useWatch('legalCommuneId', form)
  const legalCommuneMerge = Form.useWatch('legalCommuneMerge', form)
  const isLegalMerged = legalCommuneMerge === ADDRESS_MERGE_TYPE.AFTER

  const { data: legalCommuneData } = useQuery({
    queryKey: ['commune', legalCommuneId],
    queryFn: () => communeService.getCommuneById(legalCommuneId),
    enabled: !!legalCommuneId && !legalProvinceId,
    refetchOnWindowFocus: false
  })

  useEffect(() => {
    if (legalCommuneData?.data && !legalProvinceId) {
      const commune = legalCommuneData.data
      if (commune.district?.province?.id) {
        form.setFieldsValue({
          legalProvinceId: commune.district.province.id,
          legalDistrictId: commune.district?.id
        })
      }
    }
  }, [legalCommuneData, legalProvinceId, form])

  useEffect(() => {
    if (applicationData && Object.keys(applicationData).length > 0 && (isEdit || isView)) {
      const toFileItem = url => {
        if (!url) return null
        return { uid: String(url), name: url.split('/').pop() || 'image', status: 'done', url }
      }
      const toFileList = url => (url ? [toFileItem(url)] : undefined)
      const portraitPhotoUrl = applicationData.portraitPhotoUrl
        ? getAbsoluteMediaUrl(applicationData.portraitPhotoUrl)
        : null
      const fullBodyPhotoUrl = applicationData.fullBodyPhotoUrl
        ? getAbsoluteMediaUrl(applicationData.fullBodyPhotoUrl)
        : null

      form.setFieldsValue({
        id: applicationData.id,
        candidateId: applicationData.candidateId,
        recruitmentPostingId: applicationData.recruitmentPostingId,
        applicationId: applicationData.applicationId,
        candidateCode: applicationData.candidateCode,
        recruitmentPostingCode: applicationData.recruitmentPostingCode ?? applicationData.recruitmentPostingTitle,
        workingTypeName: applicationData.workingTypeName,
        status: applicationData.status,
        appliedAt: convertStringToDateTime(applicationData.appliedAt),
        onboardDate: convertStringToDateTime(applicationData.onboardDate),
        warrantyEndDate: convertStringToDateTime(applicationData.warrantyEndDate),
        note: applicationData.note,
        legalCommuneMerge: applicationData.legalCommuneMerge,
        legalProvinceId: applicationData.legalProvinceId,
        legalDistrictId: applicationData.legalDistrictId,
        legalCommuneId: applicationData.legalCommuneId,
        legalAddressFull: applicationData.addressFull,
        legalAddress: applicationData.legalAddress,
        phoneNumber: applicationData.phoneNumber,
        email: applicationData.email,
        fullName: applicationData.fullName,
        identityOrPassport: applicationData.identityOrPassport,
        heightCm: applicationData.heightCm,
        weightKg: applicationData.weightKg,
        portraitPhoto: portraitPhotoUrl ? toFileList(portraitPhotoUrl) : undefined,
        fullBodyPhoto: fullBodyPhotoUrl ? toFileList(fullBodyPhotoUrl) : undefined,
        workLocation: applicationData.workLocation,
        recruitmentAddressId: applicationData.recruitmentAddressId ?? null,
        recruitmentProcessName: applicationData.recruitmentProcessName,
        recruitmentProcessStatusCode: applicationData.recruitmentProcessStatusCode,
        recruitmentProcessStatusDisplay: applicationData.recruitmentProcessStatusName,
        stage: applicationData.stage,
        stageDisplay:
          applicationData.stage != null && applicationData.stage !== ''
            ? t(`recruitmentProcess:stage.${applicationData.stage}`)
            : '-',
        experienceYears: applicationData.experienceYears ?? 0,
        experienceDescription: applicationData.experienceDescription || '',
        candidateName: applicationData.candidateName || '',
        birthday: applicationData.birthday ? dayjs(applicationData.birthday) : null,
        gender: applicationData.gender
      })

      const cvUrl = applicationData.cvUrl || applicationData.cvDocument || applicationData.document
      if (cvUrl) {
        const fileUrl = getAbsoluteMediaUrl(cvUrl)
        let fileName =
          applicationData.cvFileName || applicationData.cvDocumentFileName || applicationData.documentFileName
        if (!fileName) {
          const urlFileName = (typeof cvUrl === 'string' ? cvUrl : '').split('/').pop() || ''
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
            const ext = mimeToExt[applicationData.cvMimeType || applicationData.documentMimeType] || ''
            fileName = urlFileName || `cv${ext}`
          }
        }
        form.setFieldsValue({
          cvFile: [
            {
              uid: '-1',
              name: fileName,
              status: 'done',
              url: fileUrl,
              size: applicationData.cvFileSize || applicationData.documentFileSize || 0,
              type: applicationData.cvMimeType || applicationData.documentMimeType || 'application/octet-stream'
            }
          ]
        })
      } else {
        form.setFieldsValue({ cvFile: [] })
      }
    }
  }, [applicationData, isEdit, isView, form, t])

  const updateMutation = useMutation({
    mutationFn: async formData => {
      return candidateApplicationService.updateCandidateApplication(id, formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['candidateApplications'], refetchType: 'all' })
        notificationApi.success({ description: t('candidateApplication:message.updateSuccess') })
        navigate(ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT)
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onFinish = useCallback(
    formData => {
      if (isEdit) {
        const cvFile = form.getFieldValue('cvFile')
        updateMutation.mutate({ ...formData, cvFile: cvFile ?? formData.cvFile })
      }
    },
    [isEdit, updateMutation, form]
  )

  const handleCvPreview = useCallback(file => {
    if (file?.url) {
      setCvPreviewUrl(getAbsoluteMediaUrl(file.url))
      setCvPreviewVisible(true)
    } else if (file?.originFileObj) {
      setCvPreviewUrl(URL.createObjectURL(file.originFileObj))
      setCvPreviewVisible(true)
    }
  }, [])

  const handleCvPreviewClose = useCallback(() => {
    setCvPreviewVisible(false)
    if (cvPreviewUrl?.startsWith('blob:')) URL.revokeObjectURL(cvPreviewUrl)
    setCvPreviewUrl('')
  }, [cvPreviewUrl])

  if ((isEdit || isView) && isLoadingDetail) {
    return <FormSkeleton />
  }

  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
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
                  loading={updateMutation.isPending}
                >
                  {t('common:action.update')}
                </Button>
              ]
        }
      >
        <GeneralInfoSection form={form} applicationData={applicationData} isView={isView} t={t} />
        {!isView && (
          <PermanentAddressSection
            form={form}
            isView={isView}
            legalProvinceId={legalProvinceId}
            legalDistrictId={legalDistrictId}
            legalCommuneMerge={legalCommuneMerge}
            isLegalMerged={isLegalMerged}
            t={t}
          />
        )}
        <ApplicationInfoSection
          recruitmentPostingId={applicationData?.recruitmentPostingId}
          isView={isView}
          handleCvPreview={handleCvPreview}
          t={t}
        />
        {isView && (
          <StatusHistoryTable
            title={t('candidateApplication:form.section.actionHistory')}
            dataTable={applicationData.statusHistories ?? []}
            t={t}
          />
        )}
      </Card>

      <CvPreviewModal
        open={cvPreviewVisible}
        onClose={handleCvPreviewClose}
        cvPreviewUrl={cvPreviewUrl}
        candidateName={applicationData.fullName}
        t={t}
      />
    </Form>
  )
}

export default CandidateApplicationForm
