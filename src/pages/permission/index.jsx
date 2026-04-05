import { Card, Col, Row } from 'antd'
import React, { useCallback, useEffect, useState } from 'react'
import GroupPermissionTable from './groupPermission'
import PermissionTable from './permission'
import { hasPermission } from '../../utils'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import permissionService from '../../services/permissionService'
const PermissionManagement = () => {
  const [dataFilterPermission, setDataFilterPermission] = useState()
  const auth = useSelector(selector => selector.auth)

  const hasPermissionAccess = hasPermission(auth?.permissions, PERMISSION_KEY.PERMISSION.GET_PAGE)

  const {
    data: dataTablePermission,
    isFetching
  } = useQuery({
    queryKey: ['permissions', dataFilterPermission],
    queryFn: () => permissionService.getPermissions(dataFilterPermission),
    enabled: hasPermissionAccess
  })

  const { t } = useTranslation()
  const onCallPermission = useCallback(
    items => {
      const item = items && items.length > 0 ? items[0] : null
      setDataFilterPermission({
        ...dataFilterPermission,
        groupPermissionId: item?.id,
        groupPermissionName: item?.name
      })
    },
    [dataFilterPermission]
  )

  useEffect(() => {
    document.title = t('permission:management.title')
  }, [t])

  const onFinishSearchPermission = form => {
    setDataFilterPermission({
      ...dataFilterPermission,
      ...form
    })
  }

  return (
    <Row gutter={[8, 8]}>
      <Col lg={24} xxl={12}>
        <Card title={t('permission:groupPermission.title')}>
          <GroupPermissionTable onCallPermission={onCallPermission} state={auth} />
        </Card>
      </Col>
      <Col lg={24} xxl={12}>
        <Card title={t('permission:permission.title')}>
          <PermissionTable
            isLoading={isFetching}
            onFinishSearch={onFinishSearchPermission}
            dataTable={dataTablePermission}
            dataFilter={dataFilterPermission}
            setDataFilter={setDataFilterPermission}
          />
        </Card>
      </Col>
    </Row>
  )
}

export default PermissionManagement
