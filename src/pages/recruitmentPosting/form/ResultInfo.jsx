import React from 'react'
import { Card, Col, Form, Row } from 'antd'
import { useTranslation } from 'react-i18next'
import { ROUTE_PATH } from '../../../routes/routePath'
import { renderLabelWithLink } from '../../../utils'
import InputNumber from '../../../components/form/InputNumber.jsx'

// ID quy trình theo API recruitment-processes (Scan hồ sơ, Onboard, Onboard bảo hành)
const RECRUITMENT_PROCESS_ID = {
  SCAN: 2,
  ONBOARD: 10,
  ONBOARD_WARRANTY: 11
}

const ResultInfo = ({ data }) => {
  const { t } = useTranslation()

  const applicationFilter = data ? { recruitmentPostingId: data?.id } : null
  const passedScanFilter = data
    ? {
        recruitmentPostingId: data?.id,
        recruitmentProcessId: RECRUITMENT_PROCESS_ID.SCAN,
        status: 'PASSED'
      }
    : null
  const onboardFilter = data
    ? { recruitmentPostingId: data?.id, recruitmentProcessId: RECRUITMENT_PROCESS_ID.ONBOARD }
    : null
  const warrantyFilter = data
    ? {
        recruitmentPostingId: data?.id,
        recruitmentProcessId: RECRUITMENT_PROCESS_ID.ONBOARD_WARRANTY
      }
    : null

  return (
    <Card title={t('recruitmentPosting:form.section.recruitmentResult')}>
      <Row gutter={[24, 16]}>
        {/* 1. Số lượng hồ sơ */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('recruitmentPosting:form.recruitmentResult.totalApplications'),
              ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT,
              applicationFilter
            )}
            name="numberOfApplications"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>

        {/* 2. Hồ sơ đã pass scan */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('recruitmentPosting:form.recruitmentResult.passedScanApplications'),
              ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT,
              passedScanFilter
            )}
            name="numberOfApproved"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>

        {/* 3. Hồ sơ onboard */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('recruitmentPosting:form.recruitmentResult.onboardedApplications'),
              ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT,
              onboardFilter
            )}
            name="numberOfOnboards"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>

        {/* 4. Hồ sơ onboard bảo hành */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('recruitmentPosting:form.recruitmentResult.warrantyOnboardedApplications'),
              ROUTE_PATH.CANDIDATE_APPLICATION_MANAGEMENT,
              warrantyFilter
            )}
            name="numberOfWarrentyOnboards"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}

export default ResultInfo
