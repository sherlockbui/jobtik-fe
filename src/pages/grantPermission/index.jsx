import { Button, Card, Space, App, Skeleton, Typography } from 'antd'
import React, { useEffect, useMemo, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import Icon from '../../components/Icon'
import Table from '../../components/table/Table'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import permissionService from '../../services/permissionService'
import roleService from '../../services/roleService'
import userService from '../../services/userService'
import { ACTION_LOADING_BUTTON } from '../../contexts'
import { ROUTE_PATH } from '../../routes/routePath'
import { useSelector } from 'react-redux'
import { removeAuthToken } from '../../utils/cookie'
import { persistor } from '../../store/index.jsx'
import { HTTP_STATUS } from '../../utils/constants'
const GrantPermission = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const { notification: notificationApi } = App.useApp()
  const queryClient = useQueryClient()
  const auth = useSelector(selector => selector.auth)
  const [data, setData] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [dataFilter, setDataFilter] = useState({})

  const isRole = location.pathname.includes('/role')
  const translationKey = isRole ? 'role' : 'user'

  useEffect(() => {
    document.title = t(`${translationKey}:grantPermission.title`)
  }, [t, translationKey])

  // Fetch permissions
  const { data: permissionsData, isLoading: isLoadingPermissions } = useQuery({
    queryKey: ['permissions', dataFilter],
    queryFn: async () => {
      const res = await permissionService.getAllPermissions(dataFilter)
      if (res.status === HTTP_STATUS.OK) {
        return res.data
      }
      notificationApi.error({
        description: t(res.errors)
      })
    },
    onError: error => {
      notificationApi.error({
        description: t(error?.errors)
      })
    }
  })

  // Fetch role/user detail
  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: [isRole ? 'role' : 'user', id],
    queryFn: async () => {
      if (isRole) {
        const res = await roleService.getRoleById(id)
        return res.data
      }
      const res = await userService.getUserById(id)
      return res.data
    },
    enabled: !!id
  })

  // Process permissions data
  useEffect(() => {
    if (permissionsData) {
      const dataParents = []
      let dataSmooth = []
      permissionsData.forEach(ele => {
        if (ele.groupPermission && dataParents.every(item => item.id !== ele.groupPermissionId)) {
          dataParents.push({
            ...ele.groupPermission,
            key: `parent_${ele.groupPermissionId}`
          })
        }
      })
      dataSmooth = dataParents.map(ele => ({
        ...ele,
        children: permissionsData
          .filter(child => child.groupPermissionId === ele.id)
          .map(eleChild => ({
            ...eleChild,
            key: eleChild.id
          }))
      }))
      setData(dataSmooth)
    }
  }, [permissionsData])

  // Set selected keys from detail data
  useEffect(() => {
    if (detailData) {
      const selectedKeys = detailData?.permissions?.map(ele => ele.id) || []
      const newSelectedKeys = [...selectedKeys]
      data.forEach(item => {
        if (item.children?.length > 0 && item.children?.every(ele => selectedKeys.includes(ele.id))) {
          newSelectedKeys.push(`parent_${item.id}`)
        }
      })
      setSelectedRowKeys(newSelectedKeys)
    }
  }, [detailData, data])

  const onSelect = (record, selected) => {
    let newSelectedRowKeys = [...selectedRowKeys]

    // Nếu là parent (có children)
    if (Object.prototype.hasOwnProperty.call(record, 'children')) {
      const children = record.children ? record.children.map(child => child.id) : []

      if (selected) {
        // Select parent: tự động select tất cả children
        newSelectedRowKeys = [...new Set([...newSelectedRowKeys, record.key, ...children])]
      } else {
        // Deselect parent: tự động deselect tất cả children
        newSelectedRowKeys = newSelectedRowKeys.filter(key => !children.includes(key) && key !== record.key)
      }
    } else {
      // Nếu là child (permission)
      const parentRecord = data.find(ele => ele.children && ele.children.some(child => child.id === record.id))

      if (selected) {
        // Select child: thêm child vào selected
        newSelectedRowKeys.push(record.id)

        // Kiểm tra nếu tất cả children của parent đã được select thì select parent
        if (parentRecord) {
          const allChildrenIds = parentRecord.children.map(child => child.id)
          const selectedChildren = newSelectedRowKeys.filter(key => allChildrenIds.includes(key))

          // Nếu tất cả children đã được select thì thêm parent
          if (selectedChildren.length === allChildrenIds.length) {
            newSelectedRowKeys.push(`parent_${parentRecord.id}`)
          }
        }
      } else {
        // Deselect child: xóa child và parent (nếu có)
        newSelectedRowKeys = newSelectedRowKeys.filter(key => key !== record.id && key !== `parent_${parentRecord?.id}`)
      }
    }

    setSelectedRowKeys(newSelectedRowKeys)
  }

  const onSelectAll = selected => {
    // Lấy toàn bộ key parent + children hiện có trong bảng
    const allKeysInTable = data.reduce((acc, parent) => {
      acc.push(parent.key)
      if (parent.children && parent.children.length > 0) {
        acc.push(...parent.children.map(child => child.id))
      }
      return acc
    }, [])

    if (selected) {
      // Chọn tất cả: parent + toàn bộ children
      setSelectedRowKeys(prev => Array.from(new Set([...prev, ...allKeysInTable])))
    } else {
      // Bỏ chọn tất cả: bỏ cả parent và children
      setSelectedRowKeys(prev => prev.filter(key => !allKeysInTable.includes(key)))
    }
  }

  const rowSelection = {
    selectedRowKeys,
    onSelect,
    onSelectAll
  }

  const columns = useMemo(
    () => [
      {
        title: t(`${translationKey}:grantPermission.field.groupPermissionName`),
        dataIndex: 'groupPermissionName',
        render: (_, record) => {
          return record.children ? record.name : ''
        }
      },
      {
        title: t(`${translationKey}:grantPermission.field.code`),
        dataIndex: 'code'
      },
      {
        title: t(`${translationKey}:grantPermission.field.name`),
        dataIndex: 'name'
      }
    ],
    [t, translationKey]
  )

  const searchHeaders = useMemo(
    () => [
      {
        label: t(`${translationKey}:grantPermission.field.groupPermissionName`),
        name: 'groupPermissionName'
      },
      {
        label: t(`${translationKey}:grantPermission.field.name`),
        name: 'name'
      }
    ],
    [t, translationKey]
  )

  const grantPermissionMutation = useMutation({
    mutationFn: async ({ id, permissionIds }) => {
      if (isRole) {
        return roleService.attachPermissions(id, permissionIds)
      }
      return userService.grantPermissions(id, permissionIds)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [isRole ? 'roles' : 'users'] })
      queryClient.invalidateQueries({ queryKey: [isRole ? 'role' : 'user', id] })
      notificationApi.success({
        description: t(`${translationKey}:message.grantPermissionSuccess`)
      })

      // Nếu phân quyền cho chính user đang đăng nhập, revoke token và logout
      if (!isRole && auth?.user?.id === variables.id) {
        persistor.purge()
        removeAuthToken()
        navigate(ROUTE_PATH.LOGIN_PAGE)
        return
      }

      // Navigate back
      navigate(isRole ? ROUTE_PATH.ROLE_MANAGEMENT : ROUTE_PATH.USER_MANAGEMENT)
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) })
    }
  })

  const onSave = useCallback(() => {
    const permissionIds = selectedRowKeys.filter(key => typeof key !== 'string' || !key.startsWith('parent_'))
    grantPermissionMutation.mutate({ id, permissionIds })
  }, [id, selectedRowKeys, grantPermissionMutation])

  const onCancel = useCallback(() => {
    navigate(isRole ? ROUTE_PATH.ROLE_MANAGEMENT : ROUTE_PATH.USER_MANAGEMENT)
  }, [navigate, isRole])

  const renderExtra = useMemo(
    () => (
      <Space>
        <Button onClick={onCancel}>{t('common:action.cancel')}</Button>
        <Button type="primary" icon={<Icon name="Save" />} onClick={onSave} loading={grantPermissionMutation.isPending}>
          {t('common:action.save')}
        </Button>
      </Space>
    ),
    [onCancel, onSave, grantPermissionMutation.isPending, t]
  )

  const displayName = (() => {
    if (!detailData) return id
    if (isRole) return detailData.name || detailData.code || id
    return detailData.fullName || detailData.username || id
  })()

  return (
    <Skeleton loading={isLoadingDetail}>
      <Card className="card-no-border" actions={[renderExtra]}>
        <Table
          searchHeaders={searchHeaders}
          dataTable={data}
          columns={columns}
          loading={isLoadingPermissions}
          dataFilter={dataFilter}
          setDataFilter={setDataFilter}
          rowSelection={rowSelection}
          rowKey="key"
          title={t(`${translationKey}:grantPermission.pageTitle`, { name: displayName })}
          noPage={true}
          noIndex={true}
          offsetWindowHeight={470}
        />
      </Card>
    </Skeleton>
  )
}

export default GrantPermission
