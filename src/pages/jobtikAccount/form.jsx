import React, { useCallback, useEffect } from 'react'
import { App, Button, Card, Form } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Icon from '../../components/Icon'
import { FormSkeleton } from '../../components/feedback/Skeleton'
import { ROUTE_PATH } from '../../routes/routePath'
import jobtikAccountService from '../../services/jobtikAccountService'
import { getViewMode, VIEW_MODE } from '../../utils'
import { HTTP_STATUS, CUSTOMER_TYPE } from '../../utils/constants'
import BusinessInfo from './businessInfo'
import PersonalInfo from './personalInfo'
import BusinessAccount from './businessAccount'
import PersonalAccount from './personalAccount'
import ActionHistoryTable from '../../components/table/ActionHistoryTable'
const JobtikAccountForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const { notification } = App.useApp()
  const queryClient = useQueryClient()
  const viewMode = getViewMode(location.pathname)
  const isEdit = viewMode === VIEW_MODE.EDIT
  const isView = viewMode === VIEW_MODE.VIEW

  useEffect(() => {
    document.title = isView ? t('jobtikAccount:form.viewTitle') : t('jobtikAccount:form.editTitle')
  }, [t, isView])

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['jobtikAccount', id],
    queryFn: () => jobtikAccountService.getById(id),
    enabled: !!id
  })

  useEffect(() => {
    if (detailData?.data && (isEdit || isView)) {
      const { data } = detailData
      form.setFieldsValue({
        id: data.id,
        username: data.username,
        fullName: data.fullName,
        licenseNumber: data.licenseNumber,
        phoneNumber: data.phoneNumber,
        email: data.email,
        status: data.status,
        note: data.note,
        isSuper: !!data.isSuper,
        isVerified: !!data.isVerified,
        isElectronicContract: !!data.isElectronicContract,
        accountType: data.type === 'INTERNAL' ? 'Internal' : 'External'
      })
    }
  }, [detailData, isEdit, isView, form, t])

  const updateMutation = useMutation({
    mutationFn: async formData => {
      return jobtikAccountService.update(id, {
        fullName: formData.fullName,
        email: formData.email,
        note: formData.note
      })
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['jobtikAccounts'], refetchType: 'all' })
        notification.success({ description: t('jobtikAccount:messages.updateSuccess') })
        navigate(ROUTE_PATH.JOBTIK_ACCOUNT_MANAGEMENT)
      } else {
        notification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const onFinish = useCallback(
    values => {
      updateMutation.mutate(values)
    },
    [updateMutation]
  )

  if ((isEdit || isView) && isLoadingDetail) {
    return <FormSkeleton />
  }

  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
      <Card
        className="card-no-border"
        actions={
          !isView && [
            <Button
              key="save"
              type="primary"
              icon={<Icon name="Save" />}
              onClick={() => form.submit()}
              loading={updateMutation.isPending}
            >
              {t('common:action.save')}
            </Button>
          ]
        }
      >
        {detailData?.data?.type === CUSTOMER_TYPE.BUSINESS ? (
          <BusinessInfo isView={isView} />
        ) : (
          <PersonalInfo isView={isView} />
        )}
        {detailData?.data?.type === CUSTOMER_TYPE.BUSINESS ? (
          <BusinessAccount isView={isView} />
        ) : (
          <PersonalAccount isView={isView} />
        )}
        {isView && (
          <ActionHistoryTable
            title={t('jobtikAccount:label.actionHistory')}
            dataTable={detailData?.data?.userHistories}
          />
        )}
      </Card>
    </Form>
  )
}

export default JobtikAccountForm
