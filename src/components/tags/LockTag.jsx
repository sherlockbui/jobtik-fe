import Icon from '../Icon'

const LockTag = ({ value, color }) => {
  return value === 1 ? (
    <Icon name="Lock" style={{ color: color || '#ff4d4f' }} />
  ) : (
    <Icon name="Unlock" style={{ color: color || '#1677ff' }} />
  )
}

export default LockTag
