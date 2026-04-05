import Table from '../../components/table/Table'
import { App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ACTION_TYPE, SEARCH_TYPE, BASE_YES_NO, HTTP_STATUS, RECRUITMENT_POSTING_STATUS } from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import recruitmentPostingService, { RECRUITMENT_POSTING_API } from '../../services/recruitmentPostingService'
import { formatNumber, parseFilter, downloadMedia, formatDate } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import { CATEGORY_API } from '../../services/categoryService'
import { POSITION_API } from '../../services/positionService'
import { WORKING_TYPE_API } from '../../services/workingTypeService'
import CheckTag from '../../components/tags/CheckTag'
import { PARTNER_API } from '../../services/partnerService'
import CloneModal from './CloneModal'
import CloseModal from './CloseModal'
const RecruitmentPostingAdminManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [cloneModalOpen, setCloneModalOpen] = useState(false)
  const [closeModalOpen, setCloseModalOpen] = useState(false)
  const [cloneRecord, setCloneRecord] = useState(null)
  const [closeRecord, setCloseRecord] = useState(null)
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { state, dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('recruitmentPosting:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['recruitmentPostings', dataFilter],
    queryFn: () => recruitmentPostingService.getRecruitmentPostings(dataFilter)
  })

  const deleteMutation = useMutation({
    mutationFn: async id => {
      return recruitmentPostingService.deleteRecruitmentPosting(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['recruitmentPostings'] })
        notificationApi.success({ description: t('recruitmentPosting:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error) })
    }
  })

  const onAction = useCallback(
    (action, record) => {
      if (action === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.RECRUITMENT_POSTING_VIEW.replace(':id', record.id))
      } else if (action === ACTION_TYPE.CREATE) {
        navigate(ROUTE_PATH.RECRUITMENT_POSTING_CREATE)
      } else if (action === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.RECRUITMENT_POSTING_EDIT.replace(':id', record.id))
      }
    },
    [navigate]
  )

  const onDelete = useCallback(
    record => {
      deleteMutation.mutate(record.id)
    },
    [deleteMutation]
  )

  const onOpenClone = useCallback(record => {
    setCloneRecord(record)
    setCloneModalOpen(true)
  }, [])

  const cloneMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      return recruitmentPostingService.cloneRecruitmentPosting(id, payload)
    },
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['recruitmentPostings'] })
        notificationApi.success({ description: t('recruitmentPosting:message.cloneSuccess') })
        setCloneModalOpen(false)
        setCloneRecord(null)
        navigate(ROUTE_PATH.RECRUITMENT_POSTING_EDIT.replace(':id', res.data.id))
      } else {
        notificationApi.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.response?.data?.errors) })
    }
  })

  const onConfirmClone = useCallback(
    values => {
      if (!cloneRecord) return
      cloneMutation.mutate({
        id: cloneRecord.id,
        payload: { title: values.title, note: values.note || null }
      })
    },
    [cloneRecord, cloneMutation]
  )

  const onOpenClose = useCallback(record => {
    setCloseRecord(record)
    setCloseModalOpen(true)
  }, [])

  const closeMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      return recruitmentPostingService.closeRecruitmentPosting(id, payload)
    },
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['recruitmentPostings'] })
        notificationApi.success({ description: t('recruitmentPosting:message.closeSuccess') })
        setCloseModalOpen(false)
        setCloseRecord(null)
      } else {
        notificationApi.error({
          description: res?.errors ? t(res.errors) : t('recruitmentPosting:message.alreadyClosed')
        })
      }
    },
    onError: error => {
      const errMsg = error?.response?.data?.errors
      notificationApi.error({
        description: errMsg ? t(errMsg) : t('recruitmentPosting:message.alreadyClosed')
      })
    }
  })

  const onConfirmClose = useCallback(
    values => {
      if (!closeRecord) return
      closeMutation.mutate({
        id: closeRecord.id,
        payload: { note: values.note?.trim() || '' }
      })
    },
    [closeRecord, closeMutation]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:action.label'),
        key: 'action',
        align: 'center',
        render: (_, record) => {
          const canEdit = [
            RECRUITMENT_POSTING_STATUS.DRAFT,
            RECRUITMENT_POSTING_STATUS.PUBLISHED,
            RECRUITMENT_POSTING_STATUS.SCHEDULED
          ].includes(record.status)

          const canClose = record.status === RECRUITMENT_POSTING_STATUS.PUBLISHED

          const hasApplications = (record.numberOfApplications || 0) > 0
          // Nháp, Đặt lịch: không check điều kiện được xóa. Đã đăng, Hết hạn, Đã đóng: chỉ cho xóa khi không có hồ sơ ứng tuyển.
          const isStatusCheckApplications = [
            RECRUITMENT_POSTING_STATUS.PUBLISHED,
            RECRUITMENT_POSTING_STATUS.EXPIRED,
            RECRUITMENT_POSTING_STATUS.CLOSED
          ].includes(record.status)
          const canDelete = !isStatusCheckApplications || (isStatusCheckApplications && !hasApplications)

          return (
            <Space>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, record)}
                title={t('common:action.view')}
              />

              {canEdit && (
                <ButtonActionTable
                  icon={<Icon name="Edit" />}
                  onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
                  title={t('common:action.edit')}
                  permissionKey={PERMISSION_KEY.RECRUITMENT_POSTING.UPDATE}
                />
              )}

              <ButtonActionTable
                icon={<Icon name="Copy" />}
                onClick={() => onOpenClone(record)}
                title={t('recruitmentPosting:clone.action')}
                permissionKey={PERMISSION_KEY.RECRUITMENT_POSTING.CLONE}
              />

              {canClose && (
                <ButtonActionTable
                  icon={<Icon name="CaptionsOff" />}
                  onClick={() => onOpenClose(record)}
                  title={t('recruitmentPosting:close.action')}
                  permissionKey={PERMISSION_KEY.RECRUITMENT_POSTING.CLOSE}
                />
              )}

              <ButtonConfirmDelete
                onConfirm={() => onDelete(record)}
                loading={deleteMutation.isPending}
                title={t('recruitmentPosting:confirm.delete.title')}
                description={t('recruitmentPosting:confirm.delete.description')}
                permissionKey={PERMISSION_KEY.RECRUITMENT_POSTING.DELETE}
                disabled={!canDelete}
              />
            </Space>
          )
        }
      },
      {
        title: t('recruitmentPosting:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('recruitmentPosting:table.jobCode'),
        dataIndex: 'jobCode'
      },
      {
        title: t('recruitmentPosting:table.title'),
        dataIndex: 'title'
      },
      {
        title: t('recruitmentPosting:table.status'),
        dataIndex: 'status',
        render: (_, record) => {
          if (record.status === RECRUITMENT_POSTING_STATUS.PUBLISHED) {
            return t(`recruitmentPosting:status.IN_PROGRESS`)
          }
          return t(`recruitmentPosting:status.${record.status}`)
        }
      },
      {
        title: t('recruitmentPosting:table.workingType'),
        dataIndex: 'workType',
        render: val => t(`recruitmentPosting:options.${val}`) || val
      },
      {
        title: t('recruitmentPosting:table.partner'),
        dataIndex: 'partnerName'
      },
      {
        title: t('recruitmentPosting:table.category'),
        dataIndex: 'categoryName'
      },
      {
        title: t('recruitmentPosting:table.position'),
        dataIndex: 'positionName'
      },
      {
        title: t('recruitmentPosting:table.workType'),
        dataIndex: 'workingTypeName'
      },
      {
        title: t('recruitmentPosting:table.numberOfAddresses'),
        dataIndex: 'numberOfAddresses',
        align: 'center',
        render: val => formatNumber(val)
      },
      {
        title: t('recruitmentPosting:table.numberOfRecruitments'),
        dataIndex: 'numberOfRecruitments',
        align: 'center',
        render: val => formatNumber(val)
      },
      {
        title: t('recruitmentPosting:table.expiryAt'),
        dataIndex: 'expiryAt',
        render: val => formatDate(val)
      },
      {
        title: t('recruitmentPosting:table.numberOfProcesses'),
        dataIndex: 'numberOfProcesses',
        align: 'center',
        render: val => formatNumber(val)
      },
      {
        title: t('recruitmentPosting:table.warrantyPeriodDays'),
        dataIndex: 'warrantyPeriod',
        align: 'center',
        render: val => formatNumber(val)
      },
      {
        title: t('recruitmentPosting:table.numberOfBonus'),
        dataIndex: 'numberOfBonus',
        align: 'center',
        render: val => formatNumber(val)
      },
      {
        title: t('recruitmentPosting:table.isUrgent'),
        dataIndex: 'isUrgent',
        align: 'center',
        render: (_, record) => <CheckTag value={record.isUrgent} />
      },
      {
        title: t('recruitmentPosting:table.isHot'),
        dataIndex: 'isHot',
        align: 'center',
        render: (_, record) => <CheckTag value={record.isHot} />
      },
      {
        title: t('recruitmentPosting:table.applicationCount'),
        dataIndex: 'numberOfApplications',
        render: (_, record) => {
          const count = record.numberOfApplications ?? 0
          const hasApplications = Number(count) > 0
          return hasApplications ? (
            <Link
              to={ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT}
              state={{
                dataFilter: { jobCode: record.jobCode }
              }}
            >
              {formatNumber(count)}
            </Link>
          ) : (
            formatNumber(count)
          )
        }
      },
      {
        title: t('recruitmentPosting:table.onboardCount'),
        dataIndex: 'numberOfOnboards',
        render: (_, record) => formatNumber(record.numberOfOnboards)
      },
      {
        title: t('recruitmentPosting:table.warrantyPeriod'),
        dataIndex: 'numberOfWarrentyOnboards',
        width: 170,
        render: (_, record) => formatNumber(record.numberOfWarrentyOnboards)
      },
      {
        title: t('recruitmentPosting:table.publishedBy'),
        dataIndex: 'publishedBy'
      },
      {
        title: t('recruitmentPosting:table.publishedDate'),
        dataIndex: 'publishedDate',
        render: (_, record) => formatDate(record.publishedDate)
      }
    ],
    [t, onAction, onDelete, onOpenClone, onOpenClose, deleteMutation.isPending]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'code',
        label: t('recruitmentPosting:search.code')
      },
      {
        name: 'jobCode',
        label: t('recruitmentPosting:search.jobCode')
      },
      {
        name: 'title',
        label: t('recruitmentPosting:search.title')
      },
      {
        name: 'workingTypeId',
        label: t('recruitmentPosting:search.workingType'),
        type: SEARCH_TYPE.SELECT,
        url: WORKING_TYPE_API.LIST,
        mapFunction: ({ workingTypeName, id }) => ({ label: workingTypeName, value: id })
      },
      {
        name: 'partnerId',
        label: t('recruitmentPosting:search.partner'),
        type: SEARCH_TYPE.SELECT,
        url: PARTNER_API.LIST,
        mapFunction: ({ name, id }) => ({ label: name, value: id })
      },
      {
        name: 'categoryId',
        label: t('recruitmentPosting:search.category'),
        type: SEARCH_TYPE.SELECT,
        url: CATEGORY_API.LIST,
        mapFunction: ({ name, id }) => ({ label: name, value: id })
      },
      {
        name: 'positionId',
        label: t('recruitmentPosting:search.position'),
        type: SEARCH_TYPE.SELECT,
        url: POSITION_API.LIST,
        mapFunction: ({ name, id }) => ({ label: name, value: id })
      },
      {
        name: 'status',
        label: t('recruitmentPosting:search.status'),
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(RECRUITMENT_POSTING_STATUS).map(key => ({
          value: key,
          label:
            key === RECRUITMENT_POSTING_STATUS.PUBLISHED
              ? t('recruitmentPosting:status.IN_PROGRESS')
              : t(`common:recruitmentPostingStatus.${key}`)
        }))
      },
      {
        name: 'isHot',
        label: t('recruitmentPosting:search.isHot'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({ label: t(ele), value: index }))
      },
      {
        name: 'isUrgent',
        label: t('recruitmentPosting:search.isUrgent'),
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({ label: t(ele), value: index }))
      },
      {
        name: 'publishedDateFrom',
        label: t('recruitmentPosting:search.publishedDateFrom'),
        type: SEARCH_TYPE.DATE
      },
      {
        name: 'publishedDateTo',
        label: t('recruitmentPosting:search.publishedDateTo'),
        type: SEARCH_TYPE.DATE
      },
      {
        name: 'createdDateFrom',
        label: t('recruitmentPosting:search.createdDateFrom'),
        type: SEARCH_TYPE.DATE
      },
      {
        name: 'createdDateTo',
        label: t('recruitmentPosting:search.createdDateTo'),
        type: SEARCH_TYPE.DATE
      }
    ],
    [t]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    const exportUrl = `${RECRUITMENT_POSTING_API.EXPORT}?${parseFilter(dataFilter || {})}`
    downloadMedia(
      exportUrl,
      t('recruitmentPosting:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notificationApi.error({ description: t(err) })
      }
    )
  }, [dataFilter, t, dispatch, notificationApi])

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          title={t('common:action.create')}
          text={t('common:action.create')}
          icon={<Icon name="Plus" />}
          onClick={() => navigate(ROUTE_PATH.RECRUITMENT_POSTING_CREATE)}
          variant="solid"
          permissionKey={PERMISSION_KEY.RECRUITMENT_POSTING.CREATE}
        />
        <ButtonActionTable
          loading={state?.isLoadingButton}
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={() => onExport()}
          variant="solid"
          permissionKey={PERMISSION_KEY.RECRUITMENT_POSTING.EXPORT}
        />
      </>
    ),
    [t, navigate, onExport, state?.isLoadingButton]
  )

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        isAuditTrail
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        extra={renderExtra}
      />
      <CloneModal
        open={cloneModalOpen}
        record={cloneRecord}
        onCancel={() => {
          setCloneModalOpen(false)
          setCloneRecord(null)
        }}
        onConfirm={onConfirmClone}
      />
      <CloseModal
        open={closeModalOpen}
        record={closeRecord}
        onCancel={() => {
          setCloseModalOpen(false)
          setCloseRecord(null)
        }}
        onConfirm={onConfirmClose}
        loading={closeMutation.isPending}
      />
    </>
  )
}

export default RecruitmentPostingAdminManagement
