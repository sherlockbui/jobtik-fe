import { DatePicker } from 'antd'
import { DATETIME_FORMATS } from '../../utils/constants'

const DatePickerCustom = props => {
  const { format = DATETIME_FORMATS.DEFAULT } = props
  return <DatePicker {...props} format={format} className="w-full" />
}

export default DatePickerCustom
