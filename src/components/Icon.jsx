import * as LucideIcons from 'lucide-react'
import React from 'react'

const Icon = ({ name, size = 16, ...props }) => {
  const IconComponent = LucideIcons[name]

  if (!IconComponent) {
    return null
  }

  return <IconComponent size={size} {...props} />
}

export default Icon
