import { Avatar } from 'antd'
import React from 'react'
import Icon from './Icon'

const AvatarCustom = ({ src, alt, icon, size = 'default', type = 'default', ...props }) => {
  return (
    <Avatar
      style={{ backgroundColor: type === 'default' ? '#FFFFFF' : '#F6FFED' }}
      src={src}
      alt={alt}
      size={size}
      {...props}
      icon={<Icon className={type === 'default' ? 'text-neutral-5' : 'text-primary-5'} name={icon} />}
    />
  )
}

export default AvatarCustom
