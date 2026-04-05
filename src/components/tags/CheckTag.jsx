import Icon from '../Icon'
import React from 'react'

const CheckTag = React.memo(({ value }) => {
  return value === 1 || value ? (
    <Icon name="Check" style={{ color: '#1677ff' }} />
  ) : (
    <Icon name="X" style={{ color: '#ff4d4f' }} />
  )
})
export default CheckTag
