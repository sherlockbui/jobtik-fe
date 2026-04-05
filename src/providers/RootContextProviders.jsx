import { ContextProvider } from '../contexts'
import { ConfigProvider, App as AntdApp } from 'antd'
import viVN from 'antd/es/locale/vi_VN'
import enUS from 'antd/es/locale/en_US'
import store, { persistor } from '../store/index.jsx'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '../config/queryClient'
import { useTranslation } from 'react-i18next'
import { useMemo } from 'react'

const ConfigProviderWithLocale = ({ children }) => {
  const { t, i18n } = useTranslation()
  const currentLanguage = i18n.language || 'vn'

  const locale = useMemo(() => {
    const baseLocale = currentLanguage === 'vn' ? viVN : enUS
    return {
      ...baseLocale,
      Pagination: {
        ...baseLocale.Pagination,
        // eslint-disable-next-line camelcase
        jump_to: t('common:table.goToPage'),
        page: ''
      }
    }
  }, [currentLanguage, t])

  return (
    <ConfigProvider
      locale={locale}
      form={{
        requiredMark: 'asterisk',
        requiredMarkPosition: 'right'
      }}
      theme={{
        token: {
          colorPrimary: '#629C28',
          colorLink: '#237804',
          colorLinkHover: '#629C28'
        },
        components: {
          Button: {
            fontSize: 16,
            colorPrimary: '#629C28',
            colorPrimaryHover: '#629C28',
            colorPrimaryActive: '#629C28'
          },
          Card: {
            borderRadiusLG: 4
          }
        }
      }}
    >
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  )
}

export const RootContextProviders = ({ children }) => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <ContextProvider>
            <ConfigProviderWithLocale>{children}</ConfigProviderWithLocale>
          </ContextProvider>
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  )
}
