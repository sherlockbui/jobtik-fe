import React from 'react'
import { Card, Col, Form, Input, Row } from 'antd'
import { useTranslation } from 'react-i18next'
import { ROUTE_PATH } from '../../routes/routePath'
import InputNumber from '../form/InputNumber'
import { renderLabelWithLink } from '../../utils'
const CommissionInfo = ({ collaboratorId, userId }) => {
  const { t } = useTranslation()

  // Level → MH xem chi tiết KPI CTV (filter theo collaboratorId)
  const levelLinkTo = ROUTE_PATH.COLLABORATOR_KPI_HISTORY_MANAGEMENT
  const levelLinkFilter = collaboratorId ? { collaboratorId } : undefined

  // Số lượng ứng viên đã tạo → danh sách ứng viên filter theo userId (referencedUserId)
  const candidateLinkTo = ROUTE_PATH.CANDIDATE_MANAGEMENT
  const candidateLinkFilter = userId ? { referencedUserId: userId } : undefined

  // Số lượng vi phạm → danh sách vi phạm CTV filter theo collaboratorId
  const violationLinkTo = ROUTE_PATH.COLLABORATOR_VIOLATION_MANAGEMENT
  const violationLinkFilter = collaboratorId ? { collaboratorId } : undefined

  // Tổng hoa hồng → MH thưởng CTV filter theo collaboratorId
  const rewardLinkTo = ROUTE_PATH.COLLABORATOR_REWARD_MANAGEMENT
  const rewardLinkFilter = collaboratorId ? { collaboratorId } : undefined

  // Tổng hoa hồng đã trả → MH thưởng CTV (lịch sử thanh toán) filter theo collaboratorId + PAID
  const rewardPaidLinkTo = ROUTE_PATH.COLLABORATOR_REWARD_MANAGEMENT
  const rewardPaidLinkFilter = collaboratorId ? { collaboratorId, paymentStatus: 'PAID' } : undefined

  return (
    <Card title={t('collaborator:form.section.accountAndStatus')}>
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(t('collaborator:table.level'), levelLinkTo, levelLinkFilter)}
            name="collaboratorLevelName"
          >
            <Input disabled />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('collaborator:form.label.numberOfCandidatesCreated'),
              candidateLinkTo,
              candidateLinkFilter
            )}
            name="numberOfCandidates"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('collaborator:table.numberOfViolations'),
              violationLinkTo,
              violationLinkFilter
            )}
            name="numberOfViolations"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(t('collaborator:table.totalCommissionAmount'), rewardLinkTo, rewardLinkFilter)}
            name="totalCommissionAmount"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={renderLabelWithLink(
              t('collaborator:table.totalCommissionPaid'),
              rewardPaidLinkTo,
              rewardPaidLinkFilter
            )}
            name="totalCommissionPaid"
          >
            <InputNumber disabled />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}

export default CommissionInfo
