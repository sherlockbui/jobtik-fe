import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { App, Button, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import Table from '../../components/table/Table'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ConfirmCollaboratorActionModal, {
  CONFIRM_ACTION_TYPE
} from '../../components/modals/ConfirmCollaboratorActionModal'
import BatchConfirmCollaboratorModal, { BATCH_ACTION_TYPE } from '../../components/modals/BatchConfirmCollaboratorModal'
import ViewVerificationDocumentsModal from '../../components/modals/ViewVerificationDocumentsModal'
import {
  ACTION_TYPE,
  CUSTOMER_TYPE,
  SEARCH_TYPE,
  HTTP_STATUS,
  BASE_GENDER,
  REGISTRATION_STATUS,
  ACCOUNT_TYPE
} from '../../utils/constants'
import { hasPermission, parseFilter, downloadMedia, formatDate } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { ROUTE_PATH } from '../../routes/routePath'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import registrationCollaboratorService, {
  REGISTRATION_COLLABORATOR_API
} from '../../services/registrationCollaboratorService'
import { useSelector } from 'react-redux'
import StatusTag from '../../components/tags/StatusTag'
const RegistrationCollaboratorManagement = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { notification } = App.useApp()
  const [dataFilter, setDataFilter] = useState({ status: REGISTRATION_STATUS.PENDING })
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [actionModalOpen, setActionModalOpen] = useState(false)
  const [actionModalType, setActionModalType] = useState(CONFIRM_ACTION_TYPE.APPROVE)
  const [actionModalRecord, setActionModalRecord] = useState(null)
  const [docModalOpen, setDocModalOpen] = useState(false)
  const [docModalCollaboratorId, setDocModalCollaboratorId] = useState(null)
  const [batchModalOpen, setBatchModalOpen] = useState(false)
  const [batchModalType, setBatchModalType] = useState(BATCH_ACTION_TYPE.APPROVE)
  const [batchRecords, setBatchRecords] = useState([])
  const [batchLoading, setBatchLoading] = useState(false)
  const { state, dispatch } = useContextGlobal()
  const auth = useSelector(s => s.auth)
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('registrationCollaborator:management.title')
  }, [t])

  const { data: dataTable, isFetching } = useQuery({
    queryKey: ['registrationCollaborators', dataFilter],
    queryFn: () => registrationCollaboratorService.getPage(dataFilter),
    refetchOnWindowFocus: false
  })

  const approveMutation = useMutation({
    mutationFn: ({ id, payload }) => registrationCollaboratorService.approve(id, payload),
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK || res?.data !== undefined) {
        queryClient.invalidateQueries({ queryKey: ['registrationCollaborators'] })
        queryClient.invalidateQueries({ queryKey: ['collaborators'], refetchType: 'all' })
        notification.success({ description: t('registrationCollaborator:messages.approveSuccess') })
        setSelectedRowKeys(prev => prev.filter(k => !selectedRowKeys.includes(k)))
        setActionModalOpen(false)
        setActionModalRecord(null)
      } else {
        notification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, payload }) => registrationCollaboratorService.reject(id, payload),
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK || res?.data !== undefined) {
        queryClient.invalidateQueries({ queryKey: ['registrationCollaborators'] })
        notification.success({ description: t('registrationCollaborator:messages.rejectSuccess') })
        setSelectedRowKeys(prev => prev.filter(k => !selectedRowKeys.includes(k)))
        setActionModalOpen(false)
        setActionModalRecord(null)
      } else {
        notification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const rollbackMutation = useMutation({
    mutationFn: ({ id, payload }) => registrationCollaboratorService.rollback(id, payload),
    onSuccess: res => {
      if (res?.status === HTTP_STATUS.OK || res?.data !== undefined) {
        queryClient.invalidateQueries({ queryKey: ['registrationCollaborators'] })
        notification.success({
          description: t('registrationCollaborator:messages.reopenSuccess')
        })
        setActionModalOpen(false)
        setActionModalRecord(null)
      } else {
        notification.error({ description: t(res.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const onAction = useCallback(
    (type, record) => {
      if (type === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_VIEW.replace(':id', record.id))
      } else if (type === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_EDIT.replace(':id', record.id))
      }
    },
    [navigate]
  )

  const openActionModal = useCallback((record, type) => {
    setActionModalRecord(record)
    setActionModalType(type)
    setActionModalOpen(true)
  }, [])

  const handleActionModalConfirm = useCallback(
    payload => {
      if (!actionModalRecord?.id) return
      if (actionModalType === CONFIRM_ACTION_TYPE.APPROVE) {
        approveMutation.mutate({ id: actionModalRecord.id, payload })
      } else if (actionModalType === CONFIRM_ACTION_TYPE.REJECT) {
        rejectMutation.mutate({ id: actionModalRecord.id, payload })
      } else if (actionModalType === CONFIRM_ACTION_TYPE.ROLLBACK) {
        rollbackMutation.mutate({ id: actionModalRecord.id, payload })
      }
    },
    [actionModalRecord, actionModalType, approveMutation, rejectMutation, rollbackMutation]
  )

  const onBatchApprove = useCallback(() => {
    const pendingRecords = (dataTable?.data || []).filter(
      r =>
        r.id && selectedRowKeys.includes(r.id) && r.registrationStatus === REGISTRATION_STATUS.PENDING && r.status === 1
    )
    if (pendingRecords.length === 0) {
      notification.warning({
        description: t('registrationCollaborator:messages.selectPendingToApprove')
      })
      return
    }
    setBatchRecords(pendingRecords)
    setBatchModalType(BATCH_ACTION_TYPE.APPROVE)
    setBatchModalOpen(true)
  }, [dataTable?.data, selectedRowKeys, notification, t])

  const onBatchReject = useCallback(() => {
    const pendingRecords = (dataTable?.data || []).filter(
      r =>
        r.id && selectedRowKeys.includes(r.id) && r.registrationStatus === REGISTRATION_STATUS.PENDING && r.status === 1
    )
    if (pendingRecords.length === 0) {
      notification.warning({
        description: t('registrationCollaborator:messages.selectPendingToReject')
      })
      return
    }
    setBatchRecords(pendingRecords)
    setBatchModalType(BATCH_ACTION_TYPE.REJECT)
    setBatchModalOpen(true)
  }, [dataTable?.data, selectedRowKeys, notification, t])

  const handleBatchModalConfirm = useCallback(
    payload => {
      const ids = batchRecords.map(r => r.id)
      setBatchLoading(true)
      const promise =
        batchModalType === BATCH_ACTION_TYPE.APPROVE
          ? registrationCollaboratorService.batchApprove(ids, payload)
          : registrationCollaboratorService.batchReject(ids, payload)
      promise
        .then(res => {
          queryClient.invalidateQueries({ queryKey: ['registrationCollaborators'] })
          queryClient.invalidateQueries({ queryKey: ['collaborators'], refetchType: 'all' })
          const data = res?.data ?? res
          const successCount = data?.successCount ?? 0
          const failed = data?.failed ?? {}
          const failedCount = Object.keys(failed).length
          if (failedCount === 0) {
            notification.success({
              description: t(
                batchModalType === BATCH_ACTION_TYPE.APPROVE
                  ? 'registrationCollaborator:messages.batchApproveSuccess'
                  : 'registrationCollaborator:messages.batchRejectSuccess',
                { count: successCount }
              )
            })
            setSelectedRowKeys([])
            setBatchModalOpen(false)
            setBatchRecords([])
          } else if (successCount > 0) {
            notification.warning({
              description: t('registrationCollaborator:messages.batchPartialFail', {
                success: successCount,
                failed: failedCount
              })
            })
            setSelectedRowKeys([])
            setBatchModalOpen(false)
            setBatchRecords([])
          } else {
            const firstMsg = Object.values(failed)[0]
            notification.error({ description: t(firstMsg) })
          }
        })
        .catch(err => {
          notification.error({ description: t(err?.response?.data?.message) })
        })
        .finally(() => {
          setBatchLoading(false)
        })
    },
    [batchRecords, batchModalType, queryClient, notification, t]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${REGISTRATION_COLLABORATOR_API.EXPORT}?${parseFilter(dataFilter || {})}`,
      t('registrationCollaborator:export.fileName'),
      () => dispatch({ type: ACTION_LOADING_BUTTON, payload: false }),
      err => {
        notification.error({ description: t(err?.response?.data?.message) })
      }
    )
  }, [dataFilter, t, dispatch, notification])

  const onAddBusiness = useCallback(() => {
    navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_CREATE, { state: { defaultType: CUSTOMER_TYPE.BUSINESS } })
  }, [navigate])

  const onAddPersonal = useCallback(() => {
    navigate(ROUTE_PATH.REGISTRATION_COLLABORATOR_CREATE, { state: { defaultType: CUSTOMER_TYPE.PERSONAL } })
  }, [navigate])

  const columns = useMemo(
    () => [
      {
        title: t('common:table.action'),
        key: 'action',
        align: 'center',
        render: (_, record) => {
          const isPending = record.registrationStatus === REGISTRATION_STATUS.PENDING
          const isRejected =
            record.registrationStatus === REGISTRATION_STATUS.REJECTED ||
            record.registrationStatus === REGISTRATION_STATUS.UNAUTHENTICATED
          const isActive = record.status === 1
          const canApprove =
            hasPermission(auth?.permissions, PERMISSION_KEY.REGISTRATION_COLLABORATOR.APPROVE) && isActive
          const canReject =
            hasPermission(auth?.permissions, PERMISSION_KEY.REGISTRATION_COLLABORATOR.REJECT) && isActive
          const canRollback = hasPermission(auth?.permissions, PERMISSION_KEY.REGISTRATION_COLLABORATOR.ROLLBACK)
          return (
            <Space wrap>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, record)}
                title={t('common:action.view')}
              />
              {isActive && (
                <ButtonActionTable
                  icon={<Icon name="Edit" />}
                  onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
                  title={t('common:action.edit')}
                />
              )}
              <ButtonActionTable
                icon={<Icon name="Image" />}
                onClick={() => {
                  setDocModalCollaboratorId(record.id)
                  setDocModalOpen(true)
                }}
                title={t('registrationCollaborator:verificationDoc.modalTitle')}
              />
              {isPending && canApprove && isActive && (
                <ButtonActionTable
                  icon={<Icon name="Check" />}
                  title={t('registrationCollaborator:action.approve')}
                  onClick={() => openActionModal(record, CONFIRM_ACTION_TYPE.APPROVE)}
                />
              )}
              {isPending && canReject && isActive && (
                <ButtonActionTable
                  danger
                  color="danger"
                  icon={<Icon name="X" />}
                  title={t('registrationCollaborator:action.reject')}
                  onClick={() => openActionModal(record, CONFIRM_ACTION_TYPE.REJECT)}
                />
              )}
              {isRejected && canRollback && (
                <ButtonActionTable
                  icon={<Icon name="RotateCcw" />}
                  title={t('registrationCollaborator:action.rollback')}
                  onClick={() => openActionModal(record, CONFIRM_ACTION_TYPE.ROLLBACK)}
                />
              )}
            </Space>
          )
        }
      },
      {
        title: t('registrationCollaborator:table.status'),
        dataIndex: 'registrationStatus',
        width: 120,
        render: (_, record) => t(`common:registrationStatus.${record.registrationStatus}`)
      },
      {
        title: t('registrationCollaborator:table.userId'),
        dataIndex: 'userId'
      },
      { title: t('registrationCollaborator:table.username'), dataIndex: 'username' },
      {
        title: t('registrationCollaborator:table.fullName'),
        dataIndex: 'fullName',
        width: 180
      },
      {
        title: t('registrationCollaborator:table.customerType'),
        dataIndex: 'customerType',
        render: (_, record) => (record.customerType ? t(`common:customerType.${record.customerType}`) : '')
      },
      {
        title: t('registrationCollaborator:table.accountType'),
        dataIndex: 'accountType',
        width: 100,
        render: (_, record) =>
          record.accountType === 'Internal' ? t('common:accountType.INTERNAL') : t('common:accountType.EXTERNAL')
      },
      {
        title: t('registrationCollaborator:table.birthday'),
        dataIndex: 'birthday',
        render: val => formatDate(val)
      },
      {
        title: t('registrationCollaborator:table.gender'),
        dataIndex: 'gender',
        render: (_, record) => (record.gender != null ? t(BASE_GENDER[record.gender]) : '')
      },
      {
        title: t('registrationCollaborator:table.phoneNumber'),
        dataIndex: 'phoneNumber'
      },
      { title: t('registrationCollaborator:table.email'), dataIndex: 'email', width: 180 },
      {
        title: t('registrationCollaborator:table.identityNumber'),
        dataIndex: 'identityNumber',
        width: 140
      },
      {
        title: t('registrationCollaborator:table.licenseNumber'),
        dataIndex: 'licenseNumber',
        width: 140
      },
      {
        title: t('registrationCollaborator:table.permanentAddress'),
        dataIndex: 'permanentAddress',
        width: 220
      },
      {
        title: t('registrationCollaborator:table.currentAddress'),
        dataIndex: 'currentAddress',
        width: 220
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => <StatusTag status={record.status} />
      },
      {
        title: t('registrationCollaborator:table.createdAt'),
        dataIndex: 'createdAt',
        width: 120,
        render: val => formatDate(val)
      },
      {
        title: t('registrationCollaborator:table.createdBy'),
        dataIndex: 'createdBy'
      },
      {
        title: t('common:table.updatedAt'),
        dataIndex: 'updatedAt',
        render: val => formatDate(val)
      },
      {
        title: t('common:table.updatedBy'),
        dataIndex: 'updatedBy'
      }
    ],
    [t, onAction, openActionModal, auth?.permissions]
  )

  const searchHeaders = useMemo(
    () => [
      { label: t('registrationCollaborator:search.username'), name: 'username' },
      {
        label: t('registrationCollaborator:search.customerType'),
        name: 'customerType',
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(CUSTOMER_TYPE)
          .filter(key => key !== ACCOUNT_TYPE.INTERNAL)
          .map(key => ({
            label: t(`common:customerType.${key}`),
            value: CUSTOMER_TYPE[key]
          }))
      },
      { label: t('registrationCollaborator:search.fullName'), name: 'fullName' },
      { label: t('registrationCollaborator:search.phoneNumber'), name: 'phoneNumber' },
      { label: t('registrationCollaborator:search.identityOrLicense'), name: 'identityOrLicense' },
      {
        label: t('registrationCollaborator:search.status'),
        name: 'status',
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(REGISTRATION_STATUS)
          .filter(key => key !== REGISTRATION_STATUS.APPROVED)
          .map(key => ({
            label: t(`common:registrationStatus.${key}`),
            value: REGISTRATION_STATUS[key]
          }))
      },
      {
        label: t('registrationCollaborator:search.requestFromDate'),
        name: 'requestFromDate',
        type: SEARCH_TYPE.DATE
      },
      {
        label: t('registrationCollaborator:search.requestToDate'),
        name: 'requestToDate',
        type: SEARCH_TYPE.DATE
      }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <>
        <ButtonActionTable
          title={t('registrationCollaborator:action.addBusiness')}
          text={t('registrationCollaborator:action.addBusiness')}
          icon={<Icon name="Plus" />}
          variant="solid"
          onClick={onAddBusiness}
          permissionKey={PERMISSION_KEY.CANDIDATE_MANAGEMENT.UPDATE}
        />
        <ButtonActionTable
          title={t('registrationCollaborator:action.addPersonal')}
          text={t('registrationCollaborator:action.addPersonal')}
          variant="solid"
          icon={<Icon name="Plus" />}
          onClick={onAddPersonal}
          permissionKey={PERMISSION_KEY.REGISTRATION_COLLABORATOR.UPDATE}
        />
        <ButtonActionTable
          variant="solid"
          title={t('common:action.approve')}
          text={t('common:action.approve')}
          icon={<Icon name="Check" />}
          onClick={onBatchApprove}
          permissionKey={PERMISSION_KEY.REGISTRATION_COLLABORATOR.APPROVE}
        />
        <ButtonActionTable
          variant="solid"
          title={t('common:action.reject')}
          text={t('common:action.reject')}
          icon={<Icon name="X" />}
          color="danger"
          onClick={onBatchReject}
          permissionKey={PERMISSION_KEY.REGISTRATION_COLLABORATOR.REJECT}
        />
        <ButtonActionTable
          variant="solid"
          loading={state.isLoadingButton}
          title={t('common:action.export')}
          text={t('common:action.export')}
          icon={<Icon name="Download" />}
          onClick={onExport}
          permissionKey={PERMISSION_KEY.REGISTRATION_COLLABORATOR.EXPORT}
        />
      </>
    ),
    [t, onAddBusiness, onAddPersonal, onBatchApprove, onBatchReject, onExport, state.isLoadingButton]
  )

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        extra={renderExtra}
        isCommonRowSelect
        selectedRowKeys={selectedRowKeys}
        setSelectedRowKeys={setSelectedRowKeys}
        getCheckboxProps={record => ({ disabled: record.status !== 1 })}
      />
      <ConfirmCollaboratorActionModal
        open={actionModalOpen}
        onCancel={() => {
          setActionModalOpen(false)
          setActionModalRecord(null)
        }}
        onConfirm={handleActionModalConfirm}
        actionType={actionModalType}
        record={actionModalRecord}
        loading={approveMutation.isPending || rejectMutation.isPending || rollbackMutation.isPending}
      />
      <ViewVerificationDocumentsModal
        open={docModalOpen}
        onCancel={() => {
          setDocModalOpen(false)
          setDocModalCollaboratorId(null)
        }}
        collaboratorId={docModalCollaboratorId}
      />
      <BatchConfirmCollaboratorModal
        open={batchModalOpen}
        onCancel={() => {
          setBatchModalOpen(false)
          setBatchRecords([])
        }}
        onConfirm={handleBatchModalConfirm}
        records={batchRecords}
        actionType={batchModalType}
        loading={batchLoading}
        onViewDoc={record => {
          setDocModalCollaboratorId(record.id)
          setDocModalOpen(true)
        }}
      />
    </>
  )
}

export default RegistrationCollaboratorManagement
