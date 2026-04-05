import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { App, Button, Form, Popconfirm, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import Table from '../../components/table/Table'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import StatusTag from '../../components/tags/StatusTag'
import Icon from '../../components/Icon'
import { ACTION_TYPE, CUSTOMER_TYPE, SEARCH_TYPE, HTTP_STATUS, BASE_YES_NO, ACCOUNT_TYPE } from '../../utils/constants'
import { hasPermission, parseFilter, downloadMedia } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { ROUTE_PATH } from '../../routes/routePath'
import { ROLE_API } from '../../services/roleService'
import jobtikAccountService, { JOBTIK_ACCOUNT_API } from '../../services/jobtikAccountService'
import { useSelector } from 'react-redux'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import CheckTag from '../../components/tags/CheckTag'
import ModalConfirm from '../../components/modals/ModalConfirm'
import ChangePasswordModal from '../user/changePasswordModal'
const isExternal = item => item?.type === ACCOUNT_TYPE.EXTERNAL

const JobtikAccountManagement = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { notification } = App.useApp()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter)
  const [openChangePassword, setOpenChangePassword] = useState(false)
  const [openConfirmModal, setOpenConfirmModal] = useState(false)
  const [confirmRecord, setConfirmRecord] = useState(null)
  const [confirmVariant, setConfirmVariant] = useState(null)
  const [formPassword] = Form.useForm()
  const { state, dispatch } = useContextGlobal()
  const auth = useSelector(selector => selector.auth)
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('jobtikAccount:management.title')
  }, [t])

  const { data: dataTable, isFetching } = useQuery({
    queryKey: ['jobtikAccounts', dataFilter],
    queryFn: () => jobtikAccountService.getPage(dataFilter),
    refetchOnWindowFocus: true
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, note }) => jobtikAccountService.updateStatus(id, status, note),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jobtikAccounts'] })
      notification.success({
        description:
          variables.status === 1 ? t('jobtikAccount:messages.unlockSuccess') : t('jobtikAccount:messages.lockSuccess')
      })
      setOpenConfirmModal(false)
      setConfirmRecord(null)
      setConfirmVariant(null)
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const updatePasswordMutation = useMutation({
    mutationFn: ({ id, password }) => jobtikAccountService.updatePassword(id, password),
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['jobtikAccounts'] })
        notification.success({ description: t('jobtikAccount:messages.changePasswordSuccess') })
        setOpenChangePassword(false)
        formPassword.resetFields()
      } else {
        notification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const updateRestrictMutation = useMutation({
    mutationFn: ({ id, isRestricted, note }) => jobtikAccountService.updateRestrict(id, isRestricted, note),
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['jobtikAccounts'] })
        notification.success({ description: t('jobtikAccount:messages.restrictSuccess') })
        setOpenConfirmModal(false)
        setConfirmRecord(null)
        setConfirmVariant(null)
      } else {
        notification.error({ description: t(res?.errors) })
      }
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const updateSuperMutation = useMutation({
    mutationFn: ({ id, isSuper, note }) => jobtikAccountService.updateSuper(id, isSuper, note),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jobtikAccounts'] })
      notification.success({
        description: variables.isSuper
          ? t('jobtikAccount:messages.setBodSuccess')
          : t('jobtikAccount:messages.removeBodSuccess')
      })
    },
    onError: err => {
      notification.error({ description: t(err?.response?.data?.message) })
    }
  })

  const onAction = useCallback(
    (type, item) => {
      if (type === ACTION_TYPE.VIEW) {
        navigate(ROUTE_PATH.JOBTIK_ACCOUNT_VIEW.replace(':id', item.id))
      } else if (type === ACTION_TYPE.CREATE) {
        navigate(ROUTE_PATH.USER_CREATE, { state: { defaultType: 'PERSONAL' } })
      } else if (type === ACTION_TYPE.UPDATE) {
        navigate(ROUTE_PATH.JOBTIK_ACCOUNT_EDIT.replace(':id', item.id))
      }
    },
    [navigate]
  )

  const openChangePasswordModal = useCallback(
    item => {
      formPassword.setFieldsValue({ id: item.id, username: item.username })
      setOpenChangePassword(true)
    },
    [formPassword]
  )

  const onFinishChangePassword = useCallback(
    values => {
      updatePasswordMutation.mutate({ id: values.id, password: values.newPassword })
    },
    [updatePasswordMutation]
  )

  const openConfirmModalHandler = useCallback((record, variant) => {
    setConfirmRecord(record)
    setConfirmVariant(variant)
    setOpenConfirmModal(true)
  }, [])

  const getConfirmModalTitle = useCallback(
    variant => {
      if (variant === 'lock') return t('jobtikAccount:confirmModal.lockTitle', { username: confirmRecord?.username })
      if (variant === 'unlock')
        return t('jobtikAccount:confirmModal.unlockTitle', { username: confirmRecord?.username })
      if (variant === 'setRestrict')
        return t('jobtikAccount:setRestrictModal.title', { username: confirmRecord?.username })
      return ''
    },
    [t, confirmRecord?.username]
  )

  const handleConfirmModal = useCallback(
    (id, note) => {
      if (confirmVariant === 'lock') {
        updateStatusMutation.mutate({ id, status: 0, note })
      } else if (confirmVariant === 'unlock') {
        updateStatusMutation.mutate({ id, status: 1, note })
      } else if (confirmVariant === 'setRestrict') {
        updateRestrictMutation.mutate({ id, isRestricted: true, note })
      }
    },
    [confirmVariant, updateStatusMutation, updateRestrictMutation]
  )

  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${JOBTIK_ACCOUNT_API.EXPORT}?${parseFilter(dataFilter)}`,
      t('jobtikAccount:export.fileName'),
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
          const external = isExternal(item)
          const canEdit = item.status === 1
          const canChangePassword = external && item.status === 1
          const canLock = external && item.status === 1
          const canUnlock = external && item.status === 0 && item.isDeleted !== 1 && item.isRestricted !== 1
          const canRestrict = external && item.isRestricted !== 1 && item.isDeleted !== 1
          const hasUpdate = hasPermission(auth?.permissions, PERMISSION_KEY.JOBTIK_ACCOUNT.UPDATE)
          return (
            <Space wrap>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, item)}
                title={t('common:action.view')}
              />
              {hasUpdate && canEdit && (
                <ButtonActionTable
                  icon={<Icon name="Edit" />}
                  onClick={() => onAction(ACTION_TYPE.UPDATE, item)}
                  title={t('common:action.edit')}
                />
              )}
              {hasUpdate && canChangePassword && (
                <ButtonActionTable
                  icon={<Icon name="KeyRound" />}
                  onClick={() => openChangePasswordModal(item)}
                  title={t('common:action.changePassword')}
                />
              )}
              {hasUpdate && canLock && (
                <ButtonActionTable
                  danger
                  color="danger"
                  icon={<Icon name="Lock" />}
                  title={t('common:action.lock')}
                  onClick={() => openConfirmModalHandler(item, 'lock')}
                />
              )}
              {hasUpdate && canUnlock && (
                <ButtonActionTable
                  icon={<Icon name="Unlock" />}
                  title={t('common:action.unlock')}
                  onClick={() => openConfirmModalHandler(item, 'unlock')}
                />
              )}
              {hasUpdate && canRestrict && (
                <ButtonActionTable
                  danger
                  color="danger"
                  icon={<Icon name="ShieldAlert" />}
                  title={t('jobtikAccount:action.setRestrict')}
                  onClick={() => openConfirmModalHandler(item, 'setRestrict')}
                />
              )}
              {hasUpdate && !external && (
                <>
                  {!item.isSuper ? (
                    <Popconfirm
                      title={t('jobtikAccount:confirm.setBodTitle')}
                      description={t('jobtikAccount:confirm.setBodDescription')}
                      onConfirm={() => updateSuperMutation.mutate({ id: item.id, isSuper: true, note: '' })}
                      okText={t('common:action.confirm')}
                      cancelText={t('common:action.cancel')}
                    >
                      <ButtonActionTable icon={<Icon name="Database" />} title={t('jobtikAccount:action.setBod')} />
                    </Popconfirm>
                  ) : (
                    <Popconfirm
                      title={t('jobtikAccount:confirm.removeBodTitle')}
                      description={t('jobtikAccount:confirm.removeBodDescription')}
                      onConfirm={() => updateSuperMutation.mutate({ id: item.id, isSuper: false, note: '' })}
                      okText={t('common:action.confirm')}
                      cancelText={t('common:action.cancel')}
                    >
                      <ButtonActionTable
                        danger
                        color="danger"
                        icon={<Icon name="DatabaseBackup" />}
                        title={t('jobtikAccount:action.removeBod')}
                      />
                    </Popconfirm>
                  )}
                </>
              )}
            </Space>
          )
        }
      },
      {
        title: t('jobtikAccount:table.id'),
        dataIndex: 'id'
      },
      {
        title: t('jobtikAccount:table.username'),
        dataIndex: 'username'
      },
      {
        title: t('jobtikAccount:table.fullName'),
        dataIndex: 'fullName'
      },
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
      {
        title: t('jobtikAccount:table.phoneNumber'),
        dataIndex: 'phoneNumber',
        width: 130
      },
      {
        title: t('jobtikAccount:table.email'),
        dataIndex: 'email'
      },
      {
        title: t('jobtikAccount:table.licenseNumber'),
        dataIndex: 'licenseNumber'
      },
      {
        title: t('jobtikAccount:table.role'),
        dataIndex: 'role',
        width: 150,
        render: (_, record) => {
          return record.role ? (
            <Link to={ROUTE_PATH.ROLE_MANAGEMENT} state={{ dataFilter: { name: record.role.name } }}>
              {record.role.name}
            </Link>
          ) : (
            ''
          )
        }
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => <StatusTag value={record.status} />
      },
      {
        title: t('jobtikAccount:table.isBod'),
        dataIndex: 'isSuper',
        align: 'center',
        render: (_, record) => <CheckTag value={record.isSuper} />
      },
      {
        title: t('jobtikAccount:table.isVerified'),
        dataIndex: 'isVerified',
        align: 'center',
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
        align: 'center',
        render: (_, record) => <CheckTag value={record.isRestricted} />
      },
      {
        title: t('jobtikAccount:table.isDeleted'),
        dataIndex: 'isDeleted',
        align: 'center',
        render: (_, record) => <CheckTag value={record.isDeleted} />
      }
    ],
    [t, onAction, auth?.permissions, openChangePasswordModal, openConfirmModalHandler, updateSuperMutation]
  )

  const searchHeaders = useMemo(
    () => [
      { label: t('jobtikAccount:search.username'), name: 'username' },
      { label: t('jobtikAccount:search.fullName'), name: 'fullName' },
      { label: t('jobtikAccount:search.phoneNumber'), name: 'phoneNumber' },
      { label: t('jobtikAccount:search.licenseNumber'), name: 'licenseNumber' },
      {
        label: t('jobtikAccount:search.accountType'),
        name: 'accountType',
        type: SEARCH_TYPE.SELECT,
        options: Object.keys(ACCOUNT_TYPE).map(key => ({
          label: t(`common:accountType.${key}`),
          value: key
        }))
      },
      {
        label: t('jobtikAccount:search.role'),
        name: 'roleId',
        type: SEARCH_TYPE.SELECT,
        url: ROLE_API.LIST,
        mapFunction: ({ name, id }) => ({ label: name, value: id })
      },
      {
        label: t('jobtikAccount:search.isVerified'),
        name: 'isVerified',
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({ label: t(ele), value: index }))
      },
      {
        label: t('jobtikAccount:search.isElectronicContract'),
        name: 'isElectronicContract',
        type: SEARCH_TYPE.SELECT,
        options: BASE_YES_NO.map((ele, index) => ({ label: t(ele), value: index }))
      }
    ],
    [t]
  )

  const renderExtra = useMemo(
    () => (
      <ButtonActionTable
        variant="solid"
        title={t('common:action.export')}
        text={t('common:action.export')}
        icon={<Icon name="Download" />}
        onClick={onExport}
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
        extra={renderExtra}
        isAuditTrail
      />
      <ChangePasswordModal
        isOpen={openChangePassword}
        onCancel={() => {
          setOpenChangePassword(false)
          formPassword.resetFields()
        }}
        form={formPassword}
        onFinish={onFinishChangePassword}
      />
      <ModalConfirm
        open={openConfirmModal}
        title={getConfirmModalTitle(confirmVariant)}
        record={confirmRecord}
        onCancel={() => {
          setOpenConfirmModal(false)
          setConfirmRecord(null)
          setConfirmVariant(null)
        }}
        onConfirm={handleConfirmModal}
      />
    </>
  )
}

export default JobtikAccountManagement
