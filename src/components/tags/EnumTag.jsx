import { Tag } from 'antd'
import { BASE_GENDER } from '../../utils/constants'

const COLOR = { [BASE_GENDER.MALE]: 'processing', DEFAULT: 'default' }

const EnumTag = ({ value, label }) => {
  return <Tag color={COLOR[value] ? COLOR[value] : COLOR.DEFAULT}>{label}</Tag>
}
export default EnumTag
