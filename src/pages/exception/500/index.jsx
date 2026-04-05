import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { ROUTE_PATH } from '../../../routes/routePath'

const Page500 = props => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { onRetry } = props
  const handleRetry = () => {
    if (onRetry) {
      onRetry()
    } else {
      queryClient.clear()
      navigate(ROUTE_PATH.DASHBOARD)
    }
  }

  return (
    <Result
      status="500"
      title={t('exception:serverError.title')}
      subTitle={t('exception:serverError.subTitle')}
      extra={
        <Button type="primary" onClick={handleRetry}>
          {t('exception:errorBoundary.retry')}
        </Button>
      }
    />
  )
}
export default Page500
