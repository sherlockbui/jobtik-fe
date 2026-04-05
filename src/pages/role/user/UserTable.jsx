import Table from '../../../components/table/Table'
import { useMemo } from 'react'
import { Card } from 'antd'
import { Link } from 'react-router-dom'
import { ROUTE_PATH } from '../../../routes/routePath'
import { useTranslation } from 'react-i18next'

const UserTable = props => {
  const { dataTable, loading, onFinishSearch, dataFilter, setDataFilter } = props
  const { t } = useTranslation()
  const columns = useMemo(
    () => [
      {
        title: t('role:userTable.column.user'),
        dataIndex: 'username'
      },
      {
        title: t('role:userTable.column.fullName'),
        dataIndex: 'fullName'
      }
    ],
    [t]
  )

  const searchHeaders = useMemo(
    () => [
      {
        name: 'username',
        label: t('common:search.username')
      }
    ],
    [t]
  )
  return (
    <Card title={t('role:userTable.title')}>
      <Table
        noCard={true}
        dataTable={dataTable}
        columns={columns}
        onFinish={onFinishSearch}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        searchHeaders={searchHeaders}
        loading={loading}
      />
    </Card>
  )
}

export default UserTable
