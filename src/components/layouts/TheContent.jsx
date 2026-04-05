import React, { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { Layout } from 'antd'
import Breadcrumb from '../../components/Breadcrumb'
import { SuspenseSkeleton } from '../../components/feedback/Skeleton'

const { Content } = Layout

const TheContent = () => {
  return (
    <Content className="flex flex-col h-full w-full overflow-hidden max-w-full">
      <Breadcrumb />
      <div className="pr-6 flex-1 min-h-0 overflow-auto">
        <Suspense fallback={<SuspenseSkeleton />}>
          <Outlet />
        </Suspense>
      </div>
    </Content>
  )
}

export default TheContent
