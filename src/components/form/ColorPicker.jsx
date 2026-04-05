import React from 'react'
import { ColorPicker } from 'antd'

const ColorPickerCustom = props => {
  return <ColorPicker {...props} format="hex" showText />
}
export default ColorPickerCustom
