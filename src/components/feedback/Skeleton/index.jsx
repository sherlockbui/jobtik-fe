import React from 'react'
import { Skeleton, Card, Row, Col } from 'antd'

const PageSkeleton = ({ showHeader = true, showFilter = true, showTable = true }) => {
  return (
    <div style={{ padding: '24px' }}>
      {showHeader && (
        <div className="mb-4">
          <Skeleton active paragraph={{ rows: 0 }} title={{ width: 200 }} />
        </div>
      )}
      {showFilter && (
        <Card className="mb-4">
          <Skeleton active paragraph={{ rows: 1 }} title={false} />
        </Card>
      )}
      {showTable && (
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} title={false} />
        </Card>
      )}
    </div>
  )
}

export const SuspenseSkeleton = () => {
  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Skeleton active paragraph={{ rows: 10 }} title={{ width: '60%' }} />
      </Card>
    </div>
  )
}

export const FormSkeleton = () => {
  return (
    <div style={{ padding: '24px' }}>
      <Card title={<Skeleton.Input active style={{ width: 200, height: 24 }} />}>
        <Row gutter={50}>
          <Col span={12}>
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
          </Col>
          <Col span={12}>
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
          </Col>
        </Row>
        <Row gutter={50} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Skeleton active paragraph={{ rows: 2 }} title={{ width: '80%' }} />
          </Col>
        </Row>
      </Card>
      <Card title={<Skeleton.Input active style={{ width: 200, height: 24 }} />}>
        <Row gutter={50}>
          <Col span={12}>
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
          </Col>
          <Col span={12}>
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '80%' }} />
          </Col>
        </Row>
        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 21 }}>
          <Skeleton.Button active style={{ width: 80, height: 40 }} />
          <Skeleton.Button active style={{ width: 100, height: 40 }} />
        </div>
      </Card>
    </div>
  )
}

export default PageSkeleton
