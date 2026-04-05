import Table from '../../components/table/Table'
import EditModal from './editModal'
import { App, Button, Form, Modal, Popconfirm, Space, Table as AntTable, Typography } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ACTION_TYPE,
  COLLABORATOR_REWARD_STATUS,
  COLLABORATOR_REWARD_TYPE,
  DATETIME_FORMATS,
  COLLABORATOR_REWARD_TYPE_MAP,
  SEARCH_TYPE,
  HTTP_STATUS
} from '../../utils/constants'
import dayjs from 'dayjs'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import collaboratorRewardService, { COLLABORATOR_REWARD_API } from '../../services/collaboratorRewardService'
import { formatNumber, parseFilter, downloadMedia, formatDate } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { Link } from 'react-router-dom'
import { ROUTE_PATH } from '../../routes/routePath'
import StatusTag from '../../components/tags/StatusTag'
const CollaboratorRewardAdminManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const [editingObject, setEditingObject] = useState(null)
  const [dataFilter, setDataFilter] = useState({})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [openBulkPayModal, setOpenBulkPayModal] = useState(false)
  const [formEdit] = Form.useForm()
  const { notification } = App.useApp()
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { dispatch } = useContextGlobal()

  useEffect(() => {
    document.title = t('collaboratorReward:management.title')
  }, [t])

  const { data: dataTable, isFetching } = useQuery({
    queryKey: ['collaboratorRewards', dataFilter],
    queryFn: () => collaboratorRewardService.getCollaboratorRewards(dataFilter)
  })

  const list = useMemo(() => dataTable?.data || dataTable || [], [dataTable])
  const totalAmount = useMemo(() => list.reduce((sum, row) => sum + (Number(row.amount) || 0), 0), [list])

  const createMutation = useMutation({
    mutationFn: async form => collaboratorRewardService.createCollaboratorReward(form),
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorRewards'] })
        notification.success({ description: t('collaboratorReward:message.createSuccess') })
        setOpenEdit(false)
        formEdit.resetFields()
      } else {
        notification.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notification.error({ description: t(error?.errors) })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, form }) => collaboratorRewardService.updateCollaboratorReward(id, form),
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorRewards'] })
        notification.success({ description: t('collaboratorReward:message.updateSuccess') })
        setOpenEdit(false)
        setEditingObject(null)
        formEdit.resetFields()
      } else {
        notification.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notification.error({ description: t(error?.errors) })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async id => collaboratorRewardService.deleteCollaboratorReward(id),
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['collaboratorRewards'] })
        notification.success({ description: t('collaboratorReward:message.deleteSuccess') })
      } else {
        notification.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notification.error({ description: t(error?.errors) })
    }
  })

  const onFinishEdit = useCallback(
    form => {
      if (form.id) {
        updateMutation.mutate({ id: form.id, form })
      } else {
        createMutation.mutate(form)
      }
    },
    [updateMutation, createMutation]
  )

  const onAction = useCallback(
    (action, record) => {
      setEditingObject(record)
      formEdit.setFieldsValue({
        actionType: action,
        ...(record || {}),
        ariseDate: record.ariseDate ? dayjs(record.ariseDate) : null,
        scheduledPaymentDate: record.scheduledPaymentDate ? dayjs(record.scheduledPaymentDate) : null,
        paymentStatus: record.paymentStatus
      })
      setOpenEdit(true)
    },
    [formEdit]
  )

  const onCancelModal = useCallback(() => {
    setOpenEdit(false)
    setEditingObject(null)
    formEdit.resetFields()
  }, [formEdit])

  const onDelete = useCallback(record => deleteMutation.mutate(record.id), [deleteMutation])

  const isPending = record => record.status === COLLABORATOR_REWARD_STATUS.PENDING
  const isPaid = record => record.status === COLLABORATOR_REWARD_STATUS.PAID

  const rowSelection = useMemo(
    () => ({
      selectedRowKeys,
      getCheckboxProps: record => ({ disabled: record.status !== COLLABORATOR_REWARD_STATUS.PENDING }),
      onSelect: (record, selected) => {
        setSelectedRowKeys(prev => (selected ? [...prev, record.id] : prev.filter(key => key !== record.id)))
      },
      onSelectAll: (selected, _selectedRows, changeRows) => {
        const keys = changeRows.filter(r => r?.status === COLLABORATOR_REWARD_STATUS.PENDING).map(r => r.id)
        setSelectedRowKeys(prev => (selected ? [...prev, ...keys] : prev.filter(k => !keys.includes(k))))
      }
    }),
    [selectedRowKeys]
  )

  const columns = useMemo(
    () => [
      {
        title: t('common:table.action'),
        key: 'action',
        render: (_, record) => (
          <Space wrap>
            <ButtonActionTable
              icon={<Icon name="Eye" />}
              onClick={() => onAction(ACTION_TYPE.VIEW, record)}
              title={t('common:action.view')}
            />
            <ButtonActionTable
              icon={<Icon name="Edit" />}
              onClick={() => onAction(ACTION_TYPE.UPDATE, record)}
              title={t('common:action.edit')}
              disabled={!isPending(record)}
              permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.UPDATE}
            />
            <ButtonActionTable
              icon={<Icon name="Banknote" />}
              onClick={() => onAction('PAY', record)}
              title={t('collaboratorReward:action.pay')}
              disabled={!isPending(record)}
              permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.PAY}
            />
            <ButtonActionTable
              icon={<Icon name="RotateCcw" />}
              onClick={() => onAction('ROLLBACK', record)}
              title={t('collaboratorReward:action.rollback')}
              disabled={!isPaid(record)}
              permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.ROLLBACK}
            />
            <ButtonConfirmDelete
              loading={deleteMutation.isPending}
              onConfirm={() => onDelete(record)}
              title={t('collaboratorReward:confirm.delete.title')}
              description={t('collaboratorReward:confirm.delete.description')}
              disabled={!isPending(record)}
              permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.DELETE}
            />
            <Popconfirm
              title={t('collaboratorReward:action.cancelReward')}
              description={t('collaboratorReward:confirm.delete.description')}
              onConfirm={() =>
                updateMutation.mutate({
                  id: record.id,
                  form: {
                    collaboratorId: record.collaboratorId,
                    rewardType: record.rewardType,
                    amount: record.amount,
                    ariseDate: record.ariseDate,
                    scheduledPaymentDate: record.scheduledPaymentDate,
                    paymentStatus: COLLABORATOR_REWARD_STATUS.CANCELLED
                  }
                })
              }
              okText={t('common:action.confirm')}
              cancelText={t('common:action.cancel')}
              disabled={!isPending(record)}
            >
              <ButtonActionTable color="danger" disabled={!isPending(record)} icon={<Icon name="XCircle" />} />
            </Popconfirm>
          </Space>
        )
      },
      { title: t('collaboratorReward:table.rewardCode'), dataIndex: 'code' },
      {
        title: t('collaboratorReward:table.userId'),
        dataIndex: 'collaboratorId',
        width: 100,
        render: (val, record) => record.collaborator?.userId
      },
      {
        title: t('collaboratorReward:table.collaborator'),
        dataIndex: ['collaborator', 'name'],
        width: 180,
        render: (_, record) =>
          record.collaborator ? (
            <Link
              to={ROUTE_PATH.COLLABORATOR_MANAGEMENT}
              state={{ dataFilter: { fullName: record.collaborator.fullName } }}
            >
              {record.collaborator.fullName}
            </Link>
          ) : (
            ''
          )
      },
      {
        title: t('collaboratorReward:table.accountStatus'),
        dataIndex: 'accountStatus',
        render: (_, record) => record.accountStatus && <StatusTag status={record.accountStatus} />
      },
      {
        title: t('collaboratorReward:table.rewardType'),
        dataIndex: 'rewardType',
        render: val => (val ? t(`collaboratorReward:rewardType.${val}`) : '-')
      },
      {
        title: t('collaboratorReward:table.recruitmentPosting'),
        dataIndex: 'recruitmentPostingTitle',
        render: (_, record) =>
          COLLABORATOR_REWARD_TYPE_MAP.REFERRAL === record.rewardType && record.recruitmentPostingProcess ? (
            <Link
              to={ROUTE_PATH.RECRUITMENT_POSTING_MANAGEMENT}
              state={{ dataFilter: { title: record.recruitmentPostingProcess.title } }}
            >
              {`${record.recruitmentPostingProcess.code}` - `${record.recruitmentPostingProcess.title}`}
            </Link>
          ) : (
            ''
          )
      },
      {
        title: t('collaboratorReward:table.jobType'),
        dataIndex: 'workType',
        render: (_, record) =>
          COLLABORATOR_REWARD_TYPE_MAP.REFERRAL === record.rewardType ? t(`common:workType.${record.workType}`) : ''
      },
      {
        title: t('collaboratorReward:table.applicationCode'),
        dataIndex: 'candidateApplicationCode',
        render: (_, record) =>
          COLLABORATOR_REWARD_TYPE_MAP.REFERRAL === record.rewardType ? record.candidateApplication?.code : ''
      },
      {
        title: t('collaboratorReward:table.rewardMilestone'),
        dataIndex: 'rewardMilestone',
        render: (_, record) =>
          COLLABORATOR_REWARD_TYPE_MAP.REFERRAL === record.rewardType && record.recruitmentPostingProcess
            ? record.recruitmentPostingProcess?.recruitmentProcess.name
            : ''
      },
      {
        title: t('collaboratorReward:table.rewardProgram'),
        dataIndex: 'rewardProgramName',
        width: 160,
        render: (_, record) =>
          COLLABORATOR_REWARD_TYPE_MAP.KPI_ACHIEVED === record.rewardType && record.rewardProgram?.name
      },
      {
        title: t('collaboratorReward:table.rank'),
        dataIndex: 'rank',
        width: 100,
        render: (_, record) => (COLLABORATOR_REWARD_TYPE_MAP.KPI_ACHIEVED === record.rewardType ? record.rank : '')
      },
      {
        title: t('collaboratorReward:table.achievedLevel'),
        dataIndex: 'achievedLevel',
        width: 120,
        render: (_, record) =>
          COLLABORATOR_REWARD_TYPE_MAP.LEVEL_UP === record.rewardType ? record.collaboratorLevel?.name : ''
      },
      {
        title: t('collaboratorReward:table.newUserCount'),
        dataIndex: 'userReferredId',
        width: 150,
        render: (_, record) => (COLLABORATOR_REWARD_TYPE_MAP.ONBOARD === record.rewardType ? record.userReferredId : '')
      },
      {
        title: t('collaboratorReward:table.amountVnd'),
        dataIndex: 'amount',
        width: 130,
        align: 'right',
        render: val => formatNumber(val)
      },
      {
        title: t('collaboratorReward:table.paymentStatus'),
        dataIndex: 'status',
        width: 130,
        render: val => (
          <StatusTag
            status={val}
            statusOptions={{
              PENDING: { label: t('common:collaboratorRewardStatus.PENDING'), color: 'orange' },
              PAID: { label: t('common:collaboratorRewardStatus.PAID'), color: 'green' },
              CANCELLED: { label: t('common:collaboratorRewardStatus.CANCELLED'), color: 'red' }
            }}
          />
        )
      },
      {
        title: t('collaboratorReward:table.phone'),
        dataIndex: ['collaborator', 'phoneNumber'],
        width: 120,
        render: (_, record) => record.collaborator?.phoneNumber
      },
      {
        title: t('collaboratorReward:table.bank'),
        dataIndex: 'bankName'
      },
      {
        title: t('collaboratorReward:table.accountHolder'),
        dataIndex: 'bankAccountName'
      },
      {
        title: t('collaboratorReward:table.accountNumber'),
        dataIndex: 'bankAccountNumber'
      },
      {
        title: t('collaboratorReward:table.rewardDate'),
        dataIndex: 'ariseDate',
        width: 120,
        render: val => formatDate(val)
      },
      {
        title: t('collaboratorReward:table.scheduledPaymentPeriod'),
        dataIndex: 'scheduledPaymentDate',
        render: val => formatDate(val, DATETIME_FORMATS.QUARTER)
      },
      {
        title: t('collaboratorReward:table.paymentBy'),
        dataIndex: 'paymentBy',
        width: 120,
        render: (_, record) => record.paymentBy
      },
      {
        title: t('collaboratorReward:table.paymentAt'),
        dataIndex: 'paymentAt',
        width: 120,
        render: val => formatDate(val)
      }
    ],
    [t, onAction, onDelete, deleteMutation.isPending, updateMutation]
  )

  const onFinishSearch = useCallback(form => {
    const next = { ...form }
    Object.keys(next).forEach(key => {
      if (next[key] instanceof dayjs) {
        next[key] = next[key].format(DATETIME_FORMATS.DATE_ONLY)
      }
    })
    setDataFilter(prev => ({ ...prev, ...next, page: 1, perPage: prev.perPage || 20 }))
  }, [])

  const searchHeaders = useMemo(
    () => [
      { name: 'code', label: t('collaboratorReward:search.code'), type: SEARCH_TYPE.INPUT },
      {
        name: 'rewardType',
        label: t('collaboratorReward:search.rewardType'),
        type: SEARCH_TYPE.SELECT,
        options: COLLABORATOR_REWARD_TYPE.map(value => ({
          label: t(`common:rewardType.${value}`),
          value
        }))
      },
      {
        name: 'recruitmentPostingTitle',
        label: t('collaboratorReward:search.recruitmentPosting'),
        type: SEARCH_TYPE.INPUT
      },
      {
        name: 'rewardProgramName',
        label: t('collaboratorReward:search.rewardProgramName'),
        type: SEARCH_TYPE.INPUT
      },
      {
        name: 'paymentStatus',
        label: t('collaboratorReward:search.paymentStatus'),
        type: SEARCH_TYPE.SELECT_MULTIPLE,
        options: Object.keys(COLLABORATOR_REWARD_STATUS).map(status => ({
          label: t(`common:collaboratorRewardStatus.${status}`),
          value: status
        }))
      },
      {
        type: SEARCH_TYPE.DATE,
        name: 'createdAtFrom',
        label: `${t('collaboratorReward:search.createdAtFromTo')} (từ)`
      },
      {
        type: SEARCH_TYPE.DATE,
        name: 'createdAtTo',
        label: `${t('collaboratorReward:search.createdAtFromTo')} (đến)`
      },
      {
        type: SEARCH_TYPE.DATE,
        name: 'scheduledPaymentDateFrom',
        label: `${t('collaboratorReward:search.scheduledPaymentFromTo')} (từ)`
      },
      {
        type: SEARCH_TYPE.DATE,
        name: 'scheduledPaymentDateTo',
        label: `${t('collaboratorReward:search.scheduledPaymentFromTo')} (đến)`
      },
      {
        type: SEARCH_TYPE.DATE,
        name: 'paidAtFrom',
        label: `${t('collaboratorReward:search.paidAtFromTo')} (từ)`
      },
      {
        type: SEARCH_TYPE.DATE,
        name: 'paidAtTo',
        label: `${t('collaboratorReward:search.paidAtFromTo')} (đến)`
      }
    ],
    [t]
  )

  const summary = useCallback(
    currentData => {
      const total = (currentData || []).reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
      return (
        <AntTable.Summary fixed>
          <AntTable.Summary.Row>
            <AntTable.Summary.Cell index={0} colSpan={columns.length - 1} align="right">
              <Typography.Text strong>{t('collaboratorReward:table.totalRewardAmount')}</Typography.Text>
            </AntTable.Summary.Cell>
            <AntTable.Summary.Cell index={1} align="right">
              <Typography.Text strong color="primary">
                {formatNumber(total)}
              </Typography.Text>
            </AntTable.Summary.Cell>
          </AntTable.Summary.Row>
        </AntTable.Summary>
      )
    },
    [columns.length, t]
  )

  const onBulkPayClick = useCallback(() => {
    if (!selectedRowKeys?.length) {
      notification.error({ description: t('collaboratorReward:message.noRecordSelected') })
      return
    }
    setOpenBulkPayModal(true)
  }, [selectedRowKeys, notification, t])

  const onBulkPayConfirm = useCallback(() => {
    setOpenBulkPayModal(false)
    notification.success({ description: t('collaboratorReward:message.bulkPaySuccess') })
    queryClient.invalidateQueries({ queryKey: ['collaboratorRewards'] })
    setSelectedRowKeys([])
  }, [notification, t, queryClient])

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${COLLABORATOR_REWARD_API.EXPORT}?${parseFilter(dataFilter || {})}`,
      t('collaboratorReward:export.fileName'),
      () => dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
    )
  }, [dataFilter, t, dispatch])

  const renderExtra = useMemo(
    () => (
      <Space wrap>
        <ButtonActionTable
          icon={<Icon name="BadgeEuro" />}
          onClick={onBulkPayClick}
          title={t('collaboratorReward:action.pay')}
          disabled={!selectedRowKeys?.length}
          permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.PAY}
        />
        <ButtonActionTable
          icon={<Icon name="Upload" />}
          title={t('collaboratorReward:action.import')}
          permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.IMPORT}
        />
        <ButtonActionTable
          icon={<Icon name="Download" />}
          title={t('collaboratorReward:action.export')}
          onClick={onExport}
          permissionKey={PERMISSION_KEY.COLLABORATOR_REWARD.EXPORT}
        />
      </Space>
    ),
    [t, selectedRowKeys, onBulkPayClick, onExport]
  )

  const tableTitle = useMemo(
    () => (
      <span>
        {t('collaboratorReward:table.totalRewardAmount')}: {formatNumber(totalAmount)} vnđ
      </span>
    ),
    [t, totalAmount]
  )

  return (
    <>
      <Table
        noCard={false}
        title={tableTitle}
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        onFinish={onFinishSearch}
        extra={renderExtra}
        rowSelection={rowSelection}
        isAuditTrail={false}
        summary={summary}
      />
      <EditModal
        onFinish={onFinishEdit}
        isOpen={openEdit}
        onCancel={onCancelModal}
        form={formEdit}
        editingObject={editingObject}
        loading={createMutation.isPending || updateMutation.isPending}
      />
      <Modal
        title={t('collaboratorReward:confirm.bulkPay.title')}
        open={openBulkPayModal}
        onOk={onBulkPayConfirm}
        onCancel={() => setOpenBulkPayModal(false)}
        okText={t('common:action.confirm')}
        cancelText={t('common:action.cancel')}
      >
        <p>{t('collaboratorReward:confirm.bulkPay.description')}</p>
      </Modal>
    </>
  )
}

export default CollaboratorRewardAdminManagement
