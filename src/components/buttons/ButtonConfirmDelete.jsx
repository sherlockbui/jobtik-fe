import { Button, Popconfirm, Tooltip } from 'antd'
import React from 'react'
import Icon from '../Icon'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { hasPermission } from '../../utils'

const ButtonConfirmDelete = React.memo(props => {
  const { title, onConfirm, confirm, description, titleConfirm, loading, permissionKey } = props
  const handleConfirm = onConfirm || confirm
  const { t } = useTranslation()
  const auth = useSelector(state => state.auth)

  if (permissionKey && !hasPermission(auth?.permissions, permissionKey)) {
    return null
  }

  return (
    <Popconfirm
      title={titleConfirm || t('common:confirm.delete.title')}
      description={description || t('common:confirm.delete.description')}
      onConfirm={handleConfirm}
      okButtonProps={{ loading }}
      okText={t('common:action.confirm')}
      placement="topLeft"
      cancelText={t('common:action.cancel')}
    >
      <Tooltip title={title} arrow placement="bottomRight">
        <Button
          htmlType="button"
          danger
          type={props.type || 'default'}
          variant="outlined"
          icon={props.icon || <Icon name="Trash2" />}
          color={props.color}
          disabled={props.disabled}
        >
          {props.text}
        </Button>
      </Tooltip>
    </Popconfirm>
  )
})

export default ButtonConfirmDelete
