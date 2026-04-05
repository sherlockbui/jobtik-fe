import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../../routes/routePath'

const PageUnauthorized = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleGoBack = () => {
    navigate(ROUTE_PATH.HOME_PAGE)
  }

  return (
    <Result
      status="403"
      title={t('exception:unauthorized.title')}
      subTitle={t('exception:unauthorized.subTitle')}
      extra={
        <Button type="primary" onClick={handleGoBack}>
          {t('exception:unauthorized.back')}
        </Button>
      }
    />
  )
}
export default PageUnauthorized
