import React, { useCallback, useState } from 'react'
import { Form, Layout, Modal, App, Space, Dropdown } from 'antd'
import AvatarConfig from './avatarConfig'
import ChangePasswordModal from './avatarConfig/changePassword'
import axiosClient, { logout } from '../../services/Api'
import Icon from '../../components/Icon'
import { AUTH_API } from '../../services/profileService'
import { ROUTE_PATH } from '../../routes/routePath'
import { persistor } from '../../store/index.jsx'
import { clearToken } from '../../store/authSlice.jsx'
import { useDispatch, useSelector } from 'react-redux'
import { useBreakpoint } from '../../hooks/useBreakpoint'
import { removeAuthToken, setCookie } from '../../utils/cookie'
import { useTranslation } from 'react-i18next'
import Avatar from '../Avatar'
import i18n from '../../i18n'
import { HTTP_STATUS } from '../../utils/constants'
const { Header } = Layout

const TheHeader = () => {
  const [openPassword, setOpenPassword] = useState(false)
  const [modal, contextHolderModal] = Modal.useModal()
  const [formChangePassword] = Form.useForm()
  const { notification: apiNotification } = App.useApp()
  const dispatchRedux = useDispatch()
  const auth = useSelector(selector => selector.auth)
  const { isMobile: _isMobile } = useBreakpoint()
  const { t, i18n: i18nInstance } = useTranslation()
  const currentLanguage = i18nInstance.language || 'vn'

  const onChangePassword = useCallback(() => {
    formChangePassword.resetFields()
    setOpenPassword(true)
  }, [formChangePassword])

  const onFinishPassword = useCallback(
    form => {
      axiosClient
        .post(AUTH_API.ME_PASSWORD, {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword
        })
        .then(res => {
          if (res.status === HTTP_STATUS.OK) {
            apiNotification.success({ description: t('profile:message.changePasswordSuccess') })
            setOpenPassword(false)
            formChangePassword.resetFields()
            window.location.href = ROUTE_PATH.LOGIN_PAGE
          } else {
            apiNotification.error({ description: t(res?.errors) })
          }
        })
        .catch(error => {
          apiNotification.error({ description: t(error?.response?.data?.message) })
        })
    },
    [apiNotification, formChangePassword, t]
  )

  const onCancelModal = useCallback(() => {
    setOpenPassword(false)
  }, [])

  const onLogout = useCallback(() => {
    modal.warning({
      closable: true,
      title: t('profile:confirm.logout.title'),
      content: t('profile:confirm.logout.description'),
      okText: t('common:action.logout'),
      cancelText: t('common:action.close'),
      onOk() {
        logout()
          .then(res => {
            if (res.status === HTTP_STATUS.OK) {
              apiNotification.success({ description: t('profile:message.logoutSuccess') })
              persistor.purge()
              dispatchRedux(clearToken())
              removeAuthToken() // Remove token from cookie
              window.location.href = ROUTE_PATH.LOGIN_PAGE
            } else {
              apiNotification.error({ description: t(res?.errors) })
            }
          })
          .catch(() => {
            // Even if logout fails, clear local state
            persistor.purge()
            dispatchRedux(clearToken())
            removeAuthToken() // Remove token from cookie
            window.location.href = ROUTE_PATH.LOGIN_PAGE
          })
      }
    })
  }, [modal, apiNotification, dispatchRedux, t])

  const handleLanguageChange = useCallback(language => {
    i18n.changeLanguage(language)
    setCookie('user_language', language, 365)
  }, [])

  const languageMenuItems = [
    {
      key: 'vn',
      label: (
        <Space>
          <span>{t('profile:languageOptions.vn')}</span>
          {currentLanguage === 'vn' && <Icon name="Check" size={14} />}
        </Space>
      ),
      onClick: () => handleLanguageChange('vn')
    },
    {
      key: 'en',
      label: (
        <Space>
          <span>{t('profile:languageOptions.en')}</span>
          {currentLanguage === 'en' && <Icon name="Check" size={14} />}
        </Space>
      ),
      onClick: () => handleLanguageChange('en')
    }
  ]

  return (
    <>
      <Header
        style={{
          backgroundColor: '#629C28',
          padding: '4px 28px',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div></div>
        <Space align="center" size={8}>
          <Dropdown menu={{ items: languageMenuItems }} placement="bottomRight" trigger={['click']}>
            <Avatar icon="Globe" />
          </Dropdown>
          <AvatarConfig onChangePassword={onChangePassword} onLogout={onLogout} auth={auth} />
        </Space>
        <ChangePasswordModal
          isOpen={openPassword}
          onCancel={onCancelModal}
          form={formChangePassword}
          onFinish={onFinishPassword}
        />
      </Header>
      {contextHolderModal}
    </>
  )
}

export default TheHeader
