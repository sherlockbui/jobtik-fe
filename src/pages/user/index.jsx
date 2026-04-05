import Table from '../../components/table/Table'
import { Button, Form, App, Space } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ACTION_TYPE,
  BASE_STATUS,
  BASE_YES_NO,
  SEARCH_TYPE,
  USER_TYPE,
  CUSTOMER_TYPE,
  HTTP_STATUS
} from '../../utils/constants'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import StatusTag from '../../components/tags/StatusTag'
import LockTag from '../../components/tags/LockTag'
import { ROLE_API } from '../../services/roleService'
import { DEPARTMENT_API } from '../../services/departmentService'
import { hasPermission, downloadMedia, parseFilter } from '../../utils'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import ChangePasswordModal from './changePasswordModal'
import userService, { USER_API } from '../../services/userService'
import ButtonConfirmDelete from '../../components/buttons/ButtonConfirmDelete'
import { useTranslation } from 'react-i18next'
import { useContextGlobal } from '../../hooks/useContext'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useSelector } from 'react-redux'
import { ROUTE_PATH } from '../../routes/routePath'
import Icon from '../../components/Icon'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import CheckTag from '../../components/tags/CheckTag'
const UserManagement = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [openChangePassword, setOpenChangePassword] = useState(false)
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [formChangePassword] = Form.useForm()
  const { notification: notificationApi } = App.useApp()
  const { state, dispatch } = useContextGlobal()
  const queryClient = useQueryClient()
  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['users', dataFilter],
    queryFn: () => userService.getUsers(dataFilter),
    refetchOnWindowFocus: true
  })
  const auth = useSelector(selector => selector.auth)

  const { t } = useTranslation()
  useEffect(() => {
    document.title = t('user:management.title')
  }, [t])

  const changePasswordMutation = useMutation({
    mutationFn: async form => {
      return userService.updateUserPassword(form.id, form.newPassword)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        notificationApi.success({ description: t('user:message.changePasswordSuccess') })
        setOpenChangePassword(false)
        formChangePassword.resetFields()
      } else {
        notificationApi.error({ description: t(res?.errors) })
      }
    },
    onError: response => {
      notificationApi.error({ description: t(response) })
    }
  })

  const onFinishChangePassword = form => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    changePasswordMutation.mutate(form, {
      onSettled: () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      }
    })
  }

  const onCancelModal = () => {
    setOpenChangePassword(false)
  }

  const onAction = useCallback(
    (type, item) => {
      if (type === ACTION_TYPE.VIEW) {
        // View mode: navigate to form page
        navigate(ROUTE_PATH.USER_VIEW.replace(':id', item.id))
      } else if (type === ACTION_TYPE.CREATE) {
        // Create mode: navigate to form page
        navigate(ROUTE_PATH.USER_CREATE)
      } else if (type === ACTION_TYPE.UPDATE) {
        // Update mode: navigate to form page
        navigate(ROUTE_PATH.USER_EDIT.replace(':id', item.id))
      }
    },
    [navigate]
  )

  const onPermissionByUser = useCallback(
    item => {
      navigate(ROUTE_PATH.GRANT_PERMISSION_TO_USER.replace(':id', item.id), {
        state: { editingObject: item }
      })
    },
    [navigate]
  )

  const deleteUserMutation = useMutation({
    mutationFn: async id => {
      return userService.deleteUser(id)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        queryClient.invalidateQueries({ queryKey: ['users'] })
        notificationApi.success({ description: t('user:message.deleteSuccess') })
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: response => {
      notificationApi.error({ description: t(response) })
    }
  })

  const onDelete = useCallback(
    item => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
      deleteUserMutation.mutate(item.id, {
        onSettled: () => {
          dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
        }
      })
    },
    [dispatch, deleteUserMutation]
  )

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      return userService.updateUserStatus(id, status)
    },
    onSuccess: (_, variables) => {
      notificationApi.success({
        description: variables.status === 0 ? t('user:message.lockSuccess') : t('user:message.unlockSuccess')
      })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: response => {
      notificationApi.error({ description: t(response) })
    }
  })

  const handleChangeStatus = useCallback(
    (item, status) => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
      updateStatusMutation.mutate(
        { id: item.id, status },
        {
          onSettled: () => {
            dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
          }
        }
      )
    },
    [dispatch, updateStatusMutation]
  )
  const onChangeStatus = useCallback(
    item => {
      item.status === 1 ? handleChangeStatus(item, 0) : handleChangeStatus(item, 1)
    },
    [handleChangeStatus]
  )

  const onChangePassword = useCallback(
    item => {
      formChangePassword.resetFields()
      formChangePassword.setFieldsValue({ ...item })
      setOpenChangePassword(true)
    },
    [formChangePassword]
  )
  const onExport = useCallback(() => {
    dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
    downloadMedia(
      `${USER_API.EXPORT}?${parseFilter(dataFilter)}`,
      t('user:export.fileName'),
      () => {
        dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
      },
      err => {
        notificationApi.error({ description: t(err) })
      }
    )
  }, [dataFilter, t, dispatch, notificationApi])

  const columns = useMemo(
    () => [
      {
        title: t('common:label.action'),
        dataIndex: 'action',
        align: 'center',
        fixed: 'right',
        render: (_, item) => {
          return (
            <Space wrap>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, item)}
                title={t('common:action.view')}
              />
              {hasPermission(auth?.permissions, PERMISSION_KEY.USER.UPDATE) && (
                <ButtonActionTable
                  icon={<Icon name="Edit" />}
                  onClick={() => onAction(ACTION_TYPE.UPDATE, item)}
                  title={t('common:action.update')}
                  disabled={item.status !== 1}
                />
              )}
              {hasPermission(auth?.permissions, PERMISSION_KEY.USER.UPDATE) && (
                <>
                  <ButtonActionTable
                    icon={<Icon name="Key" />}
                    onClick={() => onChangePassword(item)}
                    title={t('common:action.changePassword')}
                    disabled={item.status !== 1}
                  />
                  <ButtonActionTable
                    icon={<Icon name="UserPlus" />}
                    onClick={() => onPermissionByUser(item)}
                    title={t('common:action.grantPermission')}
                    disabled={item.status !== 1}
                  />
                  <ButtonConfirmDelete
                    icon={<LockTag value={item.status} color={item.status === 1 ? '#9c9c9c' : 'primary'} />}
                    titleConfirm={item.status === 1 ? t('user:confirm.lock.title') : t('user:confirm.unlock.title')}
                    description={
                      item.status === 1 ? t('user:confirm.lock.description') : t('user:confirm.unlock.description')
                    }
                    onConfirm={() => onChangeStatus(item)}
                    title={item.status === 1 ? t('common:action.lock') : t('common:action.unlock')}
                    color={item.status === 1 ? '#9c9c9c' : 'primary'}
                  />
                </>
              )}
              {hasPermission(auth?.permissions, PERMISSION_KEY.USER.DELETE) && (
                <ButtonConfirmDelete
                  icon={<Icon name="Trash2" />}
                  onConfirm={() => onDelete(item)}
                  loading={state.isLoadingButton}
                  title={t('common:action.delete')}
                />
              )}
            </Space>
          )
        }
      },
      {
        title: t('user:table.username'),
        dataIndex: 'username',
        width: 150
      },
      {
        title: t('user:table.fullName'),
        dataIndex: 'fullName',
        width: 150
      },
      {
        title: t('user:table.email'),
        dataIndex: 'email',
        width: 150
      },
      {
        title: t('user:table.phoneNumber'),
        dataIndex: 'phoneNumber',
        width: 150
      },
      {
        title: t('user:table.department'),
        dataIndex: 'department',
        width: 150,
        render: (_, record) => {
          return record.department ? (
            <Link to={ROUTE_PATH.DEPARTMENT_MANAGEMENT} state={{ dataFilter: { id: record.department.id } }}>
              {record.department.name}
            </Link>
          ) : (
            ''
          )
        }
      },
      {
        title: t('user:table.role'),
        dataIndex: 'role',
        render: (_, record) => {
          return record?.role?.name
        }
      },
      {
        title: t('user:table.super'),
        dataIndex: 'isSuper',
        width: 150,
        render: (_, record) => {
          return <CheckTag value={record.isSuper} />
        }
      },
      {
        title: t('common:table.status'),
        dataIndex: 'status',
        render: (_, record) => {
          return <StatusTag value={record.status} />
        }
      },
      {
        title: t('user:table.note'),
        dataIndex: 'note',
        width: 250
      }
    ],
    [
      auth?.permissions,
      state.isLoadingButton,
      t,
      onAction,
      onDelete,
      onChangeStatus,
      onChangePassword,
      onPermissionByUser
    ]
  )

  const searchHeaders = [
    {
      label: t('common:search.username'),
      name: 'username'
    },
    {
      label: t('common:search.role'),
      name: 'roleId',
      type: SEARCH_TYPE.SELECT,
      url: ROLE_API.LIST,
      mapFunction: ({ name, id }) => ({ label: name, value: id })
    },
    {
      label: t('common:search.isSuper'),
      name: 'isSuper',
      type: SEARCH_TYPE.SELECT,
      options: BASE_YES_NO.map((ele, index) => {
        return {
          label: t(ele),
          value: index
        }
      })
    },
    {
      label: t('common:search.department'),
      name: 'departmentId',
      type: SEARCH_TYPE.SELECT,
      url: DEPARTMENT_API.LIST,
      mapFunction: ({ name, id }) => ({ label: name, value: id })
    },
    {
      label: t('common:search.status'),
      name: 'status',
      type: SEARCH_TYPE.SELECT,
      options: BASE_STATUS.map((ele, index) => {
        return {
          label: t(ele),
          value: index
        }
      })
    },
    {
      label: t('user:search.type'),
      name: 'type',
      type: SEARCH_TYPE.SELECT,
      options: [
        { label: t('user:typeOption.ADMIN'), value: USER_TYPE.ADMIN },
        { label: t('user:typeOption.INTERNAL'), value: USER_TYPE.INTERNAL },
        { label: t('user:typeOption.EXTERNAL'), value: USER_TYPE.EXTERNAL }
      ]
    }
  ]
  const renderExtra = useMemo(() => {
    return (
      <>
        {hasPermission(auth?.permissions, PERMISSION_KEY.USER.CREATE) && (
          <Button type="primary" icon={<Icon name="Plus" />} onClick={() => onAction(ACTION_TYPE.CREATE)}>
            {t('common:action.create')}
          </Button>
        )}
        {hasPermission(auth?.permissions, PERMISSION_KEY.USER.EXPORT) && (
          <Button
            type="primary"
            icon={<Icon name="Download" />}
            onClick={() => onExport()}
            loading={state.isLoadingButton}
          >
            {t('common:action.export')}
          </Button>
        )}
      </>
    )
  }, [auth?.permissions, t, onAction, onExport, state.isLoadingButton])
  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        dataFilter={dataFilter}
        isAuditTrail
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        extra={renderExtra}
      />
      <ChangePasswordModal
        onFinish={onFinishChangePassword}
        isOpen={openChangePassword}
        onCancel={onCancelModal}
        form={formChangePassword}
      />
    </>
  )
}

export default UserManagement
