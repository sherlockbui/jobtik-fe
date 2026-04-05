import React, { useCallback, useMemo, useState } from 'react'
import { Card, Form, Space, Tooltip } from 'antd'
import ButtonActionTable from '../../../components/buttons/ButtonActionTable'
import Icon from '../../../components/Icon'
import EditModal from './editModal'
import GrantMenuToRole from './grantMenu'
import { hasPermission, truncateText, shouldTruncate } from '../../../utils'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import roleService from '../../../services/roleService'
import menuService from '../../../services/menuService'
import { useTranslation } from 'react-i18next'
import { ACTION_LOADING_BUTTON } from '../../../contexts'
import { PERMISSION_KEY } from '../../../routes/permissionKey'
import { ACTION_TYPE, ROW_SELECT_TYPE, HTTP_STATUS } from '../../../utils/constants'
import ButtonConfirmDelete from '../../../components/buttons/ButtonConfirmDelete'
import Table from '../../../components/table/Table'
import { useSelector } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'
import { ROUTE_PATH } from '../../../routes/routePath'
const RoleTable = props => {
  const { onCallUser, notification, dispatch, state } = props
  const navigate = useNavigate()
  const auth = useSelector(selector => selector.auth)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [openEdit, setOpenEdit] = useState(false)
  const [openGrantMenu, setOpenGrantMenu] = useState(false)
  const [selectedKeys, setSelectedKeys] = useState([])
  const [formEdit] = Form.useForm()
  const [editingObject, setEditingObject] = useState(null)
  const [dataTableMenu, setDataTableMenu] = useState([])
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['roles', dataFilter],
    queryFn: () => roleService.getRoles(dataFilter)
  })

  const onPermissionToRole = useCallback(
    item => {
      navigate(ROUTE_PATH.GRANT_PERMISSION_TO_ROLE.replace(':id', item.id), {
        state: { editingObject: item }
      })
    },
    [navigate]
  )
  const onMenuToRole = useCallback(
    async item => {
      try {
        const res = await menuService.getAllMenus()
        if (res.status === HTTP_STATUS.OK) {
          setDataTableMenu(res.data)
          setEditingObject(item)
          setOpenGrantMenu(true)
        } else {
          notification.error({ description: t(res.errors) })
        }
      } catch (error) {
        notification.error({ description: t(error?.response?.data?.message) })
      }
    },
    [notification, t]
  )
  const createRoleMutation = useMutation({
    mutationFn: async form => {
      return roleService.createRole(form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        notification.success({ description: t('role:message.createSuccess') })
        queryClient.invalidateQueries({ queryKey: ['roles'] })
        setOpenEdit(false)
      } else {
        notification.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notification.error({ description: t(error?.response?.data?.message) })
    }
  })

  const updateRoleMutation = useMutation({
    mutationFn: async form => {
      return roleService.updateRole(form.id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        notification.success({ description: t('role:message.updateSuccess') })
        queryClient.invalidateQueries({ queryKey: ['roles'] })
        setOpenEdit(false)
      } else {
        notification.error({ description: t(res.errors) })
      }
    },
    onError: error => {
      notification.error({ description: t(error?.response?.data?.message) })
    }
  })

  const onFinishEdit = useCallback(
    form => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
      if (form.id) {
        updateRoleMutation.mutate(form, {
          onSettled: () => {
            dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
          }
        })
      } else {
        createRoleMutation.mutate(form, {
          onSettled: () => {
            dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
          }
        })
      }
    },
    [dispatch, updateRoleMutation, createRoleMutation]
  )

  const grantMenuMutation = useMutation({
    mutationFn: async ({ id, menuItemIds }) => {
      return roleService.attachMenus(id, menuItemIds)
    },
    onSuccess: async (_, variables) => {
      notification.success({ description: t('role:message.grantMenuSuccess') })
      setOpenGrantMenu(false)
      queryClient.invalidateQueries({ queryKey: ['roles'] })

      // Nếu user hiện tại có role này, call lại API /me để lấy menu mới
      if (auth?.user?.roleId === variables.id) {
        // Reload page để cập nhật menu sidebar
        window.location.reload()
      }
    },
    onError: error => {
      notification.error({ description: t(error?.response?.data?.message) })
    }
  })

  const onOkGrantMenu = useCallback(
    (id, selectedKeys) => {
      dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
      grantMenuMutation.mutate(
        { id, menuItemIds: selectedKeys },
        {
          onSettled: () => {
            dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
          }
        }
      )
    },
    [dispatch, grantMenuMutation]
  )

  const onCancelModal = useCallback(() => {
    setOpenEdit(false)
    setOpenGrantMenu(false)
    setEditingObject(null)
  }, [])

  const onAction = useCallback(
    (type, item) => {
      switch (type) {
        case ACTION_TYPE.VIEW:
        case ACTION_TYPE.UPDATE:
        case ACTION_TYPE.CREATE:
          formEdit.resetFields()
          if (item) {
            formEdit.setFieldsValue({
              ...item,
              actionType: type
            })
          }
          setOpenEdit(true)
          break
        case ACTION_TYPE.DELETE: {
          dispatch({ type: ACTION_LOADING_BUTTON, payload: true })
          roleService
            .deleteRole(item.id)
            .then(res => {
              if (res.status === HTTP_STATUS.OK) {
                notification.success({ description: t('role:message.deleteSuccess') })
                queryClient.invalidateQueries({ queryKey: ['roles'] })
              } else {
                notification.error({ description: t(res.errors) })
              }
            })
            .catch(error => {
              notification.error({ description: t(error?.response?.data?.message) })
            })
            .finally(() => {
              dispatch({ type: ACTION_LOADING_BUTTON, payload: false })
            })
        }
      }
    },
    [dispatch, notification, t, queryClient, formEdit]
  )
  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedKeys(selectedRowKeys)
      onCallUser(selectedRows)
    },
    selectedRowKeys: selectedKeys
  }
  const column = useMemo(
    () => [
      {
        title: t('common:table.action'),
        dataIndex: 'action',
        align: 'center',
        render: (_, item) => {
          return (
            <Space wrap>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, item)}
                title={t('common:action.view')}
              />
              {hasPermission(auth?.permissions, PERMISSION_KEY.ROLE.UPDATE) && (
                <ButtonActionTable
                  icon={<Icon name="Edit" />}
                  onClick={() => onAction(ACTION_TYPE.UPDATE, item)}
                  title={t('common:action.edit')}
                />
              )}
              {hasPermission(auth?.permissions, PERMISSION_KEY.ROLE.UPDATE_PERMISSION) && (
                <ButtonActionTable
                  icon={<Icon name="UserPlus" />}
                  onClick={() => {
                    onPermissionToRole(item)
                  }}
                  title={t('role:action.grantPermission')}
                />
              )}
              {hasPermission(auth?.permissions, PERMISSION_KEY.ROLE.ATTACH_MENU) && (
                <ButtonActionTable
                  icon={<Icon name="Menu" />}
                  onClick={() => {
                    onMenuToRole(item)
                  }}
                  title={t('role:grantMenu.title')}
                />
              )}
              {hasPermission(auth?.permissions, PERMISSION_KEY.ROLE.DELETE) && (
                <ButtonConfirmDelete
                  loading={state.isLoadingButton}
                  icon={<Icon name="Trash2" />}
                  confirm={() => onAction(ACTION_TYPE.DELETE, item)}
                  title={t('common:action.delete')}
                />
              )}
            </Space>
          )
        }
      },
      {
        title: t('role:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('role:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('common:table.note'),
        dataIndex: 'description',
        width: 200,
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
    [auth?.permissions, onAction, onPermissionToRole, t, state.isLoadingButton, onMenuToRole]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'name',
        label: t('common:search.name')
      }
    ],
    [t]
  )

  const onRefresh = useCallback(() => {
    setSelectedKeys([])
    onCallUser([])
  }, [onCallUser])
  const extraTable = (
    <>
      {hasPermission(auth?.permissions, PERMISSION_KEY.ROLE.CREATE) && (
        <ButtonActionTable
          title={t('common:action.create')}
          text={t('common:action.create')}
          icon={<Icon name="Plus" />}
          onClick={() => onAction(ACTION_TYPE.CREATE, null)}
          className="ml-2"
          variant="solid"
        />
      )}
      <ButtonActionTable
        title={t('common:action.unCheck')}
        text={t('common:action.unCheck')}
        icon={<Icon name="RotateCw" />}
        onClick={onRefresh}
        className="ml-2"
        variant="solid"
      />
    </>
  )
  return (
    <Card title={t('role:management.title')}>
      <Table
        noCard={true}
        dataTable={dataTable}
        columns={column}
        loading={isFetching}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        extra={extraTable}
        rowSelection={{
          type: ROW_SELECT_TYPE.RADIO,
          ...rowSelection
        }}
      />
      <GrantMenuToRole
        dataTable={dataTableMenu}
        editingObject={editingObject}
        title={t('role:grantMenu.title')}
        isOpen={openGrantMenu}
        onOk={onOkGrantMenu}
        state={state}
        onCancel={onCancelModal}
      />
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </Card>
  )
}

export default RoleTable
