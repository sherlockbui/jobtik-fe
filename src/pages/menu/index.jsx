import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Form, App, Space } from 'antd'
import Table from '../../components/table/Table'
import Icon from '../../components/Icon'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import { ACTION_TYPE, SEARCH_TYPE, HTTP_STATUS } from '../../utils/constants'
import EditModal from './editModal'
import { hasPermission } from '../../utils'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import AntIcon from '../../components/AntIcon'
import menuService, { MENU_API } from '../../services/menuService'
import { useTranslation } from 'react-i18next'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
const MenuManagement = () => {
  const [openEdit, setOpenEdit] = useState(false)
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const { notification: notificationApi } = App.useApp()
  const { t } = useTranslation()
  const auth = useSelector(selector => selector.auth)
  const queryClient = useQueryClient()
  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['menu', dataFilter],
    queryFn: () => menuService.getMenus(dataFilter)
  })
  const [formEdit] = Form.useForm()
  useEffect(() => {
    document.title = t('menu:management.title')
  }, [t])

  const updateMenuMutation = useMutation({
    mutationFn: async form => {
      return menuService.updateMenu(form.id, form)
    },
    onSuccess: res => {
      if (res.status === HTTP_STATUS.OK) {
        notificationApi.success({ description: t('menu:message.updateSuccess') })
        queryClient.invalidateQueries({ queryKey: ['menu'] })
        setOpenEdit(false)
        window.location.reload()
      } else {
        notificationApi.error({ description: t(res?.errors) || t('common:error.unknown') })
      }
    },
    onError: error => {
      notificationApi.error({ description: t(error?.errors) || t('common:error.unknown') })
    }
  })

  const onFinishEdit = useCallback(
    form => {
      updateMenuMutation.mutate(form)
    },
    [updateMenuMutation]
  )

  const onAction = useCallback(
    (type, item) => {
      formEdit.resetFields()
      formEdit.setFieldsValue({
        ...item,
        actionType: type
      })
      setOpenEdit(true)
    },
    [formEdit]
  )
  const onCancelModal = useCallback(() => {
    setOpenEdit(false)
  }, [])

  const column = useMemo(
    () => [
      {
        title: t('common:table.action'),
        dataIndex: 'action',
        width: 120,
        render: (_, item) => {
          return (
            <Space wrap>
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onAction(ACTION_TYPE.VIEW, item)}
                title={t('common:action.view')}
              />
              {hasPermission(auth?.permissions, PERMISSION_KEY.MENU_ITEMS.UPDATE) && (
                <ButtonActionTable
                  icon={<Icon name="Edit" />}
                  onClick={() => onAction(ACTION_TYPE.UPDATE, item)}
                  title={t('common:action.edit')}
                />
              )}
            </Space>
          )
        }
      },
      {
        title: t('menu:table.code'),
        dataIndex: 'code'
      },
      {
        title: t('menu:table.name'),
        dataIndex: 'name'
      },
      {
        title: t('menu:table.position'),
        dataIndex: 'position',
        width: 80
      },
      {
        title: t('menu:table.url'),
        dataIndex: 'url'
      },
      {
        title: t('menu:table.icon'),
        dataIndex: 'icon',
        width: 80,
        render: (_, record) => {
          return record.icon && <AntIcon iconName={record.icon} />
        }
      },
      {
        title: t('menu:table.parent'),
        dataIndex: 'parent',
        render: (_, record) => {
          return record.parent ? record.parent.name : ''
        }
      }
    ],
    [auth?.permissions, onAction, t]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'name',
        label: t('menu:search.name')
      },
      {
        name: 'parent',
        label: t('menu:search.parent'),
        type: SEARCH_TYPE.SELECT,
        url: MENU_API.LIST,
        filterName: 'name',
        queryParams: {
          isParent: 1
        },
        mapFunction: ({ name, id }) => ({ label: name, value: id })
      }
    ],
    [t]
  )
  return (
    <React.Fragment>
      <Table
        dataTable={dataTable}
        columns={column}
        loading={isFetching}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
      />
      <EditModal onFinish={onFinishEdit} isOpen={openEdit} onCancel={onCancelModal} form={formEdit} />
    </React.Fragment>
  )
}

export default MenuManagement
