import React, { useCallback, useEffect, useMemo } from 'react'
import { Button, Card, Form, App, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import ActionHistoryTable from '../../components/table/ActionHistoryTable'
import Icon from '../../components/Icon'
import collaboratorService from '../../services/collaboratorService'
import { CUSTOMER_TYPE, DOCUMENT_TYPE, HTTP_STATUS, ADDRESS_MERGE_TYPE, ACCOUNT_TYPE } from '../../utils/constants'
import { getViewMode, getDocumentTitleViewMode, VIEW_MODE } from '../../utils'
import RepresentativeInfo from '../jobtikAccount/representativeInfo'
import {
  AccountInfoSection,
  AddressInfoSection,
  BankSection,
  BusinessInfoSection,
  PersonalInfoSection
} from '../../components/collaborator'
import { ROUTE_PATH } from '../../routes/routePath.jsx'
const CollaboratorRegistrationForm = () => {
  const { id } = useParams()
  const location = useLocation()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()
  const viewMode = getViewMode(location.pathname) ?? VIEW_MODE.VIEW
  const isView = viewMode === VIEW_MODE.VIEW
  const defaultType = location.state?.defaultType
  const navigate = useNavigate()
  useEffect(() => {
    document.title = t(getDocumentTitleViewMode(location.pathname))
  }, [t, location.pathname])

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['collaborator', id],
    queryFn: () => collaboratorService.getCollaboratorById(id),
    enabled: !!id,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  const d = detailData?.data
  const user = useMemo(() => d?.user ?? {}, [d?.user])
  const userType = user?.customerType
  const isBusiness = defaultType ? defaultType === CUSTOMER_TYPE.BUSINESS : userType === CUSTOMER_TYPE.BUSINESS
  let documentType = DOCUMENT_TYPE.PASSPORT
  if (d?.identityNumber) {
    documentType = DOCUMENT_TYPE.IDENTITY
  }

  const updateMutation = useMutation({
    mutationFn: async formData => {
      return collaboratorService.updateCollaborator(id, formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['registrationCollaborators'], refetchType: 'all' })
        notificationApi.success({ description: t('collaborator:message.updateSuccess') })
        navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_MANAGEMENT)
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const createMutation = useMutation({
    mutationFn: async formData => {
      return collaboratorService.createCollaborator(formData)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['registrationCollaborators'], refetchType: 'all' })
        notificationApi.success({ description: t('collaborator:message.createSuccess') })
        navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_MANAGEMENT)
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onFinish = useCallback(
    values => {
      const formData = collaboratorService.buildUpdateCollaboratorFormData(values, isBusiness)
      if (id) {
        updateMutation.mutate(formData)
      } else {
        createMutation.mutate(formData)
      }
    },
    [id, updateMutation, createMutation, isBusiness]
  )

  // Map API image URL to Ant Design Upload fileList format for view/edit
  const toFileItem = url => {
    if (!url) return null
    return { uid: String(url), name: url.split('/').pop() || 'image', status: 'done', url }
  }
  const toFileList = url => (url ? [toFileItem(url)] : undefined)
  // Get URL from media item (API: portraitMedia, identityFrontMedia, ... array of { url? } or string)
  const getMediaUrl = item =>
    typeof item === 'string' ? item : (item?.url ?? item?.fileUrl ?? item?.path ?? item?.filePath)

  useEffect(() => {
    if (!detailData?.data || !id) return
    const d = detailData.data
    const rep = d.representative || {}
    const user = d.user || {}
    let documentType = null
    if (d.identityNumber) documentType = DOCUMENT_TYPE.IDENTITY
    else if (d.passportNo) documentType = DOCUMENT_TYPE.PASSPORT
    const accountTypeLabel = user.type === ACCOUNT_TYPE.INTERNAL ? 'Internal' : 'External'

    const identityFrontUrl = getMediaUrl(d.identityFrontMedia?.[0])
    const identityBackUrl = getMediaUrl(d.identityBackMedia?.[0])
    const passportUrl = getMediaUrl(d.passportMedia?.[0])
    const portraitUrl = getMediaUrl(d.portraitMedia?.[0])

    form.setFieldsValue({
      id: d.id,
      userId: user.id,
      username: user.username,
      accountType: accountTypeLabel,
      status: user.status,
      regisStatus: d.status ? t(`common:registrationStatus.${d.status}`) : undefined,
      isVerified: user.isVerified,
      isElectronicContract: user.isElectronicContract,
      fullName: user.fullName ?? d.fullName ?? d.name,
      businessSector: d.businessSector ?? undefined,
      licenseNumber: d.licenseNumber ?? undefined,
      identityNumber: d.identityNumber || d.passportNo || undefined,
      identityIssuedDate:
        documentType === DOCUMENT_TYPE.PASSPORT
          ? d.passportDate
            ? dayjs(d.passportDate)
            : null
          : d.identityIssuedDate
            ? dayjs(d.identityIssuedDate)
            : null,
      identityIssuedPlace: d.identityIssuedPlace ?? undefined,
      identityExpiredDate:
        documentType === DOCUMENT_TYPE.PASSPORT
          ? d.passportExpiry
            ? dayjs(d.passportExpiry)
            : null
          : d.identityExpiredDate
            ? dayjs(d.identityExpiredDate)
            : null,
      documentType: documentType ?? undefined,
      gender: d.gender,
      birthday: d.birthday ? dayjs(d.birthday) : null,
      establishedDate: d.establishedDate ? dayjs(d.establishedDate) : null,
      licenseIssuePlace: d.licenseIssuePlace ?? undefined,
      currentJob: d.currentJob ?? undefined,
      phoneNumber: d.phoneNumber ?? user.phoneNumber ?? undefined,
      email: d.email ?? user.email ?? undefined,
      legalAddress: d.legalAddress ?? undefined,
      addressFull: d.addressFull ?? undefined,
      currentAddress: d.currentAddress ?? undefined,
      currentAddressFull: d.currentAddressFull ?? undefined,
      legalProvinceId: d.legalProvince?.id ?? d.legalProvinceId ?? undefined,
      legalDistrictId: d.legalDistrict?.id ?? d.legalDistrictId ?? undefined,
      legalCommuneId: d.legalCommune?.id ?? d.legalCommuneId ?? undefined,
      legalCommuneMerge: d.legalCommuneMerge ?? ADDRESS_MERGE_TYPE.AFTER,
      legalAddressFull: d.legalAddressFull ?? undefined,
      temporaryProvinceId: d.currentProvince?.id ?? d.temporaryProvinceId ?? undefined,
      currentDistrictId: d.currentDistrict?.id ?? d.currentDistrictId ?? undefined,
      currentCommuneId: d.currentCommune?.id ?? d.currentCommuneId ?? undefined,
      currentCommuneMerge: d.currentCommuneMerge ?? ADDRESS_MERGE_TYPE.AFTER,
      representativeFullName: rep.fullName ?? undefined,
      representativeBirthday: rep.birthday ? dayjs(rep.birthday) : null,
      representativeGender: rep.gender,
      representativePosition: rep.position ?? undefined,
      representativeDocumentType: rep.documentType ?? undefined,
      representativeIdentityNumber: rep.documentNumber ?? rep.identityNumber ?? undefined,
      representativePhoneNumber: rep.phoneNumber ?? undefined,
      representativeEmail: rep.email ?? undefined,
      representativeAddress: rep.address ?? undefined,
      representativeAddressFull: rep.addressFull ?? undefined,
      representativeCommuneId: rep.commune?.id ?? rep.communeId ?? undefined,
      representativeProvinceId: (typeof rep.provinceId === 'object' ? rep.provinceId?.id : rep.provinceId) ?? undefined,
      representativeDistrictId: (typeof rep.districtId === 'object' ? rep.districtId?.id : rep.districtId) ?? undefined,
      addressMergeType: rep.communeMerge ?? ADDRESS_MERGE_TYPE.AFTER,
      collaboratorBanks:
        d.collaboratorBanks?.length > 0
          ? d.collaboratorBanks.map(b => ({
              id: b.id,
              bankId: b.bankId,
              bankAccountName: b.bankAccountName,
              bankAccountNumber: b.bankAccountNumber
            }))
          : [{}],
      collaboratorLevelName: d.collaboratorLevel?.name,
      percentKpiAchieved: d.percentKpiAchieved,
      totalCommissionAmount: d.totalCommissionAmount,
      totalCommissionPaid: d.totalCommissionPaid,
      numberOfViolations: d.numberOfViolations ?? 0,
      numberOfCandidates: d.numberOfCandidates ?? 0,
      note: d.note ?? undefined,
      identityFront: identityFrontUrl ? toFileList(identityFrontUrl) : undefined,
      identityBack: identityBackUrl ? toFileList(identityBackUrl) : undefined,
      passport: passportUrl ? toFileList(passportUrl) : undefined,
      portrait: portraitUrl ? toFileList(portraitUrl) : undefined,
      registrationBusinessImages: Array.isArray(d.businessRegistrationMedia)
        ? d.businessRegistrationMedia.map(m => toFileItem(getMediaUrl(m))).filter(Boolean)
        : undefined,
      electronicContractImages: Array.isArray(d.electronicContractMedia)
        ? d.electronicContractMedia.map(m => toFileItem(getMediaUrl(m))).filter(Boolean)
        : undefined
    })
  }, [detailData, id, form])

  if (isLoadingDetail) {
    return <FormSkeleton />
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        collaboratorBanks: [{}],
        legalCommuneMerge: ADDRESS_MERGE_TYPE.AFTER,
        currentCommuneMerge: ADDRESS_MERGE_TYPE.AFTER,
        addressMergeType: ADDRESS_MERGE_TYPE.AFTER,
        gender: 0,
        documentType: DOCUMENT_TYPE.IDENTITY
      }}
    >
      <Card
        className="card-no-border"
        actions={[
          <Space key="actions" size="middle">
            <Button icon={<Icon name="X" />} onClick={() => navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_MANAGEMENT)}>
              {t('common:action.close')}
            </Button>
            {!isView && (
              <Button
                type="primary"
                icon={<Icon name="Save" />}
                onClick={() => form.submit()}
                loading={updateMutation.isPending || createMutation.isPending}
              >
                {t('common:action.save')}
              </Button>
            )}
          </Space>
        ]}
      >
        {isBusiness ? (
          <>
            <BusinessInfoSection isView={isView} />
            {!isView && <AddressInfoSection isView={isView} isBusiness={true} />}
            <RepresentativeInfo isView={isView} />
          </>
        ) : (
          <>
            <PersonalInfoSection isView={isView} />
            {!isView && <AddressInfoSection isView={isView} isBusiness={false} />}
          </>
        )}

        <AccountInfoSection
          isView={isView}
          isBusiness={isBusiness}
          documentType={documentType}
          isRegistrationCollaborator
        />
        <BankSection isView={isView} />

        {isView && (
          <ActionHistoryTable
            title={t('collaborator:form.section.history')}
            dataTable={d?.collaboratorHistories || []}
          />
        )}
      </Card>
    </Form>
  )
}

export default CollaboratorRegistrationForm
