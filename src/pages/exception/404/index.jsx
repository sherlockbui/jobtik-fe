import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../../routes/routePath'

const Page404 = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleGoBack = () => {
    navigate(ROUTE_PATH.HOME_PAGE)
  }

  return (
    <Result
      status="404"
      title={t('exception:notFound.title')}
      subTitle={t('exception:notFound.subTitle')}
      extra={
        <Button type="primary" onClick={handleGoBack}>
          {t('exception:notFound.back')}
        </Button>
      }
    />
  )
}

export default Page404
