import Table from '../../../components/table/Table'
import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

const PermissionTable = React.memo(props => {
  const { isLoading, dataTable, onFinishSearch, dataFilter, setDataFilter } = props
  const { t } = useTranslation()

  const searchHeaders = [
    {
      label: t('permission:permission.field.code'),
      name: 'code'
    },
    {
      label: t('permission:permission.field.name'),
      name: 'name'
    }
  ]

  const columns = useMemo(
    () => [
      {
        title: t('permission:permission.field.code'),
        dataIndex: 'code'
      },
      {
        title: t('permission:permission.field.name'),
        dataIndex: 'name'
      },
      {
        title: t('permission:permission.field.groupPermission'),
        dataIndex: 'groupPermission',
        render: (_, record) => {
          return record.groupPermission?.name
        }
      }
    ],
    [t]
  )

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isLoading}
        noCard={true}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        onFinish={onFinishSearch}
      />
    </>
  )
})

export default PermissionTable
