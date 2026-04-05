import { Button, Tooltip } from 'antd'
import React from 'react'
import { useSelector } from 'react-redux'
import { hasPermission } from '../../utils'

const ButtonActionTable = React.memo(props => {
  const { text, permissionKey, ...buttonProps } = props
  const auth = useSelector(state => state.auth)

  if (permissionKey && !hasPermission(auth?.permissions, permissionKey)) {
    return null
  }

  return (
    <Tooltip title={props.title} arrow>
      <Button htmlType="button" color={props.color || 'primary'} variant="outlined" {...buttonProps}>
        {text}
      </Button>
    </Tooltip>
  )
})

export default ButtonActionTable
