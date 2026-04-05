import { Breadcrumb } from 'antd'
import { Link, useLocation } from 'react-router-dom'
import React from 'react'
import { routes } from '../routes'
import { useTranslation } from 'react-i18next'
const kebabToCamel = string => {
  return string ? string.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()) : ''
}
const useBreadcrumb = () => {
  const location = useLocation()
  // Phân tích URL thành các phần
  const segments = location.pathname.split('/').filter(segment => segment)
  // Xây dựng breadcrumb
  return segments
    .filter(e => isNaN(e))
    .map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join('/')}`
      const route = routes.find(ele => ele.path === path)
      return {
        code: route?.code || `breadcrumb.${kebabToCamel(segment)}`,
        name: route?.name || kebabToCamel(segment),
        path
      }
    })
}
const BreadcrumbCustom = () => {
  const breadcrumbs = useBreadcrumb()
  const { t } = useTranslation()
  const items = [
    {
      title: (
        <Link to="/">
          <span className="text-neutral-7">{t('common:breadcrumb.dashboard')}</span>
        </Link>
      )
    },
    ...breadcrumbs.map((route, index) => {
      // Map old breadcrumb keys to new format
      let displayName = route.name
      if (route.code) {
        // Check if it's old format (breadcrumb.xxx) or new format (common:breadcrumb.xxx)
        if (route.code.startsWith('breadcrumb.')) {
          const newKey = `common:${route.code}`
          displayName = t(newKey, { defaultValue: route.name })
        } else {
          displayName = t(route.code, { defaultValue: route.name })
        }
      }
      return {
        title:
          index === breadcrumbs.length - 1 ? (
            <span className="text-neutral-9">{displayName}</span>
          ) : (
            <Link to={route.path}>
              <span className="text-neutral-7">{displayName}</span>
            </Link>
          )
      }
    })
  ]

  return (
    <div className="bg-white px-6 py-4 mb-3 rounded-xs">
      <Breadcrumb items={items} />
    </div>
  )
}

export default BreadcrumbCustom
