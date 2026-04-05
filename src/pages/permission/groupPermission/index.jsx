import React, { useMemo, useState } from 'react'
import Table from '../../../components/table/Table'
import ButtonActionTable from '../../../components/buttons/ButtonActionTable'
import Icon from '../../../components/Icon'
import { hasPermission } from '../../../utils'
import { useQuery } from '@tanstack/react-query'
import permissionService from '../../../services/permissionService'
import { ROW_SELECT_TYPE } from '../../../utils/constants'
import { PERMISSION_KEY } from '../../../routes/permissionKey'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
const GroupPermissionTable = props => {
  const { t } = useTranslation()
  const { onCallPermission, state } = props
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [selectedKeys, setSelectedKeys] = useState([])

  const hasPermissionAccess = hasPermission(state?.permissions, PERMISSION_KEY.GROUP_PERMISSION.ALL)

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['groupPermissions', dataFilter],
    queryFn: () => permissionService.getGroupPermissions(dataFilter),
    enabled: hasPermissionAccess
  })

  const searchHeaders = useMemo(
    () => [
      {
        label: t('permission:groupPermission.field.name'),
        name: 'name'
      }
    ],
    [t]
  )

  const onFinishSearch = form => {
    setDataFilter({
      ...dataFilter,
      ...form,
      perPage: 20,
      page: 1
    })
  }

  const columns = useMemo(
    () => [
      {
        title: t('permission:groupPermission.field.name'),
        dataIndex: 'name'
      },
      {
        title: t('permission:groupPermission.table.position'),
        dataIndex: 'position',
        width: 80
      }
    ],
    [t]
  )

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedKeys(selectedRowKeys)
      onCallPermission(selectedRows)
    },
    selectedRowKeys: selectedKeys
  }
  const onRefresh = () => {
    setSelectedKeys([])
    onCallPermission([])
  }
  const extraTable = (
    <>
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
    <Table
      dataTable={dataTable}
      columns={columns}
      loading={isFetching}
      noCard={true}
      dataFilter={dataFilter}
      rowSelection={{
        type: ROW_SELECT_TYPE.RADIO,
        ...rowSelection
      }}
      extra={extraTable}
      setDataFilter={setDataFilter}
      searchHeaders={searchHeaders}
      onFinish={onFinishSearch}
    />
  )
}

export default GroupPermissionTable
