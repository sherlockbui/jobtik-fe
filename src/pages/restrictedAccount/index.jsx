import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { App, Space, Tooltip } from 'antd'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import Table from '../../components/table/Table'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import StatusTag from '../../components/tags/StatusTag'
import Icon from '../../components/Icon'
import { ACTION_TYPE, CUSTOMER_TYPE, SEARCH_TYPE, HTTP_STATUS, BASE_YES_NO, ACCOUNT_TYPE } from '../../utils/constants'
import { hasPermission, truncateText, shouldTruncate, downloadMedia, parseFilter } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { ROUTE_PATH } from '../../routes/routePath'
import jobtikAccountService, { JOBTIK_ACCOUNT_API } from '../../services/jobtikAccountService'
import { useSelector } from 'react-redux'
import CheckTag from '../../components/tags/CheckTag'
import ModalConfirm from '../../components/modals/ModalConfirm'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
const RestrictedAccountManagement = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { notification } = App.useApp()
  const auth = useSelector(selector => selector.auth)
  const { t } = useTranslation()

  const [dataFilter, setDataFilterState] = useState({ isRestricted: 1 })
  const [openRemoveModal, setOpenRemoveModal] = useState(false)
  const [removingRecord, setRemovingRecord] = useState(null)
  const { state, dispatch } = useContextGlobal()
  const setDataFilter = useCallback(updater => {
    setDataFilterState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      return { ...next, isRestricted: 1 }
    })
  }, [])

  useEffect(() => {
    document.title = t('jobtikAccount:restrictedAccount.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['restrictedAccounts', dataFilter],
    queryFn: () => jobtikAccountService.getRestrictPage(dataFilter),
    refetchOnWindowFocus: true
  })

  const updateRestrictMutation = useMutation({
    mutationFn: ({ id, isRestricted, note }) => jobtikAccountService.updateRestrict(id, isRestricted, note),
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['restrictedAccounts'] })
        queryClient.invalidateQueries({ queryKey: ['jobtikAccounts'] })
        notification.success({ description: t('jobtikAccount:messages.unrestrictSuccess') })
        setOpenRemoveModal(false)
        setRemovingRecord(null)
      } else {
        notification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const onAction = useCallback(
    (type, item) => {
      if (type === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.JOBTIK_ACCOUNT_VIEW.replace(':id', item.id))
      }
    },
    [navigate]
  )

  const openRemoveModalHandler = useCallback(record => {
    setRemovingRecord(record)
    setOpenRemoveModal(true)
  }, [])

  const onConfirmRemove = useCallback(
    (id, note) => {
      updateRestrictMutation.mutate({ id, isRestricted: 0, note })
    },
    [updateRestrictMutation]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${JOBTIK_ACCOUNT_API.EXPORT}?${parseFilter(dataFilter)}`,
      t('jobtikAccount:restrictedAccount.export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notification.error({ description: t(err) })
      }
    )
  }, [dataFilter, t, dispatch, notification])

  const columns = useMemo(
    () => [
      {
        title: t('common:label.action'),
        dataIndex: 'action',
        align: 'center',
        render: (_, item) => {
          const hasUpdate = hasPermission(auth?.permissions, PERMISSION_KEY.RESTRICTED_ACCOUNT.UPDATE_RESTRICT)
          return (
            <Space wrap>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, item)}
                title={t('common:action.view')}
              />
              {hasUpdate && (
                <ButtonActionTable
                  icon={<Icon name="ShieldMinus" />}
                  onClick={() => openRemoveModalHandler(item)}
                  title={t('jobtikAccount:restrictedAccount.removeFromList')}
                />
              )}
            </Space>
          )
        }
      },
      { title: t('jobtikAccount:table.id'), dataIndex: 'id' },
      { title: t('jobtikAccount:table.username'), dataIndex: 'username' },
      { title: t('jobtikAccount:table.fullName'), dataIndex: 'fullName' },
      {
        title: t('jobtikAccount:table.customerType'),
        dataIndex: 'type',
        render: (_, record) => (record.customerType ? t(`common:customerType.${record.customerType}`) : '-')
      },
      {
        title: t('jobtikAccount:table.accountType'),
        dataIndex: 'type',
        render: (_, record) => t(`common:accountType.${record.type}`)
      },
      { title: t('jobtikAccount:table.phoneNumber'), dataIndex: 'phoneNumber' },
      { title: t('jobtikAccount:table.email'), dataIndex: 'email' },
      { title: t('jobtikAccount:table.licenseNumber'), dataIndex: 'licenseNumber' },
      {
        title: t('jobtikAccount:table.role'),
        dataIndex: 'role',
        render: (_, record) =>
          record.role ? (
            <Link to={ROUTE_PATH.ROLE_MANAGEMENT} state={{ dataFilter: { name: record.role.name } }}>
              {record.role.name}
            </Link>
          ) : (
            ''
          )
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => <StatusTag value={record.status} />
      },
      {
        title: t('jobtikAccount:table.isBod'),
        dataIndex: 'isSuper',
        render: (_, record) => <CheckTag value={record.isSuper} />
      },
      {
        title: t('jobtikAccount:table.isVerified'),
        dataIndex: 'isVerified',
        render: (_, record) => <CheckTag value={record.isVerified} />
      },
      {
        title: t('jobtikAccount:table.isElectronicContract'),
        dataIndex: 'isElectronicContract',
        align: 'center',
        render: (_, record) => <CheckTag value={record.isElectronicContract} />
      },
      {
        title: t('jobtikAccount:table.isRestricted'),
        dataIndex: 'isRestricted',
        render: (_, record) => <CheckTag value={record.isRestricted} />
      },
      {
        title: t('common:table.note'),
        dataIndex: 'note',
        render: text => {
          const maxLength = 50
          const truncated = truncateText(text, maxLength)
          const needsTooltip = shouldTruncate(text, maxLength)
          if (needsTooltip) {
            return (
              <Tooltip title={text} placement="topLeft">
                <span style={{ cursor: 'help' }}>{truncated}</span>
              </Tooltip>
            )
          }
          return <span>{text}</span>
        }
      }
    ],
    [t, onAction, auth?.permissions, openRemoveModalHandler]
  )

  const searchHeaders = useMemo(
    () => [
      { label: t('jobtikAccount:search.username'), name: 'username' },
      {
        label: t('jobtikAccount:search.accountType'),
        name: 'accountType',
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(ACCOUNT_TYPE).map(key => ({
          label: t(`common:accountType.${key}`),
          value: key
        }))
      },
      { label: t('jobtikAccount:search.fullName'), name: 'fullName' },
      { label: t('jobtikAccount:search.phoneNumber'), name: 'phoneNumber' },
      { label: t('jobtikAccount:search.licenseNumber'), name: 'licenseNumber' },
      {
        label: t('jobtikAccount:search.isVerified'),
        name: 'isVerified',
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({
          label: t(ele),
          value: index
        }))
      },
      {
        label: t('jobtikAccount:search.isElectronicContract'),
        name: 'isElectronicContract',
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({
          label: t(ele),
          value: index
        }))
      }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <ButtonActionTable
        title={t('common:action.export')}
        text={t('common:action.export')}
        icon={<Icon name="Download" />}
        onClick={onExport}
        variant="solid"
        loading={state.isLoadingButton}
        permissionKey={PERMISSION_KEY.JOBTIK_ACCOUNT.EXPORT}
      />
    ),
    [t, onExport, state.isLoadingButton]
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
        isAuditTrail
        extra={renderExtra}
      />
      <ModalConfirm
        open={openRemoveModal}
        title={t('jobtikAccount:restrictedAccount.removeModal.title', {
          username: removingRecord?.username
        })}
        record={removingRecord}
        onCancel={() => {
          setOpenRemoveModal(false)
          setRemovingRecord(null)
        }}
        onConfirm={onConfirmRemove}
      />
    </>
  )
}

export default RestrictedAccountManagement
