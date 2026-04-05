import { Col, Modal, App, Row } from 'antd'
import { Fragment, useEffect, useState } from 'react'
import RoleTable from './role/roleTable'
import UserTable from './user/UserTable'
import { useQuery } from '@tanstack/react-query'
import { hasPermission } from '../../utils'
import userService from '../../services/userService'
import { useContextGlobal } from '../../hooks/useContext'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
const RoleManagement = () => {
  const location = useLocation()
  const [dataFilterUser, setDataFilterUser] = useState(location.state?.dataFilter || {})
  const { notification: notificationApi } = App.useApp()
  const [modalApi, contextHolderModal] = Modal.useModal()
  const auth = useSelector(selector => selector.auth)
  const { state, dispatch } = useContextGlobal()
  const hasUserPermission = hasPermission(auth?.permissions, PERMISSION_KEY.USER.GET_PAGE)
  const {
    data: dataTableUser,
    isFetching
  } = useQuery({
    queryKey: ['users', dataFilterUser],
    queryFn: () => userService.getUsers(dataFilterUser),
    enabled: hasUserPermission,
    staleTime: 0,
    gcTime: 0,
    cacheTime: 0
  })

  const { t } = useTranslation()

  const onCallUser = items => {
    const item = items && items.length > 0 ? items[0] : null
    setDataFilterUser({ ...dataFilterUser, roleId: item?.id, roleName: item?.name })
  }

  useEffect(() => {
    document.title = t('role:management.title')
  }, [t])

  return (
    <Fragment>
      {contextHolderModal}
      <Row gutter={[8, 8]}>
        <Col lg={24} xxl={14}>
          <RoleTable
            onCallUser={onCallUser}
            modal={modalApi}
            notification={notificationApi}
            dispatch={dispatch}
            state={state}
          />
        </Col>
        <Col lg={24} xxl={10}>
          <UserTable
            dataTable={dataTableUser}
            loading={isFetching}
            dataFilter={dataFilterUser}
            setDataFilter={setDataFilterUser}
          />
        </Col>
      </Row>
    </Fragment>
  )
}

export default RoleManagement
