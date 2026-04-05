import * as Icons from '@ant-design/icons'

const AntIcon = ({ iconName }) => {
  const AntIcon = Icons[iconName] // Lấy icon từ tên
  return AntIcon ? <AntIcon /> : '' // Render icon nếu có
}

export default AntIcon
