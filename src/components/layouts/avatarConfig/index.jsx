import { List, Popover } from 'antd'
import Icon from '../../Icon'
import { useNavigate } from 'react-router-dom'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '../../Avatar'
const AvatarConfig = React.memo(props => {
  const { t } = useTranslation()
  const { onChangePassword, onLogout, auth } = props
  const navigate = useNavigate()
  const onProfile = () => {
    navigate('/my-profile')
  }

  const configDataSource = [
    {
      id: 1,
      message: auth?.user?.fullName || t('profile:anonymous'),
      icon: <Avatar icon="User" type="primary" />,
      onClick: onProfile
    },
    {
      id: 4,
      message: t('common:action.changePassword'),
      icon: <Avatar icon="LockKeyhole" type="primary" />,
      onClick: onChangePassword
    },
    {
      id: 3,
      message: t('common:action.logout'),
      icon: <Avatar icon="Power" type="primary" />,
      onClick: onLogout,
      isConfirm: true
    }
  ]
  const Content = () => {
    return (
      <List
        size="small"
        dataSource={configDataSource}
        renderItem={item => (
          <List.Item key={item.id} className="cursor-pointer" onClick={item.onClick}>
            <span>{item.icon}</span>
            <span>{item.message}</span>
          </List.Item>
        )}
      />
    )
  }

  return (
    <Popover arrow content={<Content />} placement="bottomLeft" trigger="click">
      <Avatar icon="User" />
    </Popover>
  )
})
export default AvatarConfig
