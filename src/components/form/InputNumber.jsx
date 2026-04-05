import { InputNumber } from 'antd'

const InputNumberCustom = props => {
  return (
    <InputNumber
      {...props}
      style={{ width: '100%' }}
      changeOnWheel
      formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
      parser={value => (value === null || value === void 0 ? void 0 : value.replace(/\$\s?|(,*)/g, ''))}
    />
  )
}

export default InputNumberCustom
