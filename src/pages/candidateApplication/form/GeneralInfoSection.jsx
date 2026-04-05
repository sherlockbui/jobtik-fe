import { Card, Col, Form, Input, Row } from 'antd'
import React from 'react'
import DatePicker from '../../../components/form/DatePicker'
import ImageUpload from '../../../components/form/ImageUpload'
import InputNumber from '../../../components/form/InputNumber.jsx'
import Select from '../../../components/form/Select'
import { ROUTE_PATH } from '../../../routes/routePath'
import { normFile, renderLabelWithLink } from '../../../utils'
import { BASE_GENDER } from '../../../utils/constants'
import { RECRUITMENT_POSTING_API } from '../../../services/recruitmentPostingService'
import { RECRUITMENT_ADDRESS_API } from '../../../services/candidateApplicationService.jsx'

const GeneralInfoSection = ({ applicationData, isView, t }) => (
  <Card title={t('candidateApplication:form.section.generalInfo')}>
    <Row gutter={[24, 16]}>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="id" hidden>
          <Input />
        </Form.Item>
        <Form.Item name="applicationId" label={t('candidateApplication:form.applicationId')}>
          <Input disabled />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item
          name="candidateCode"
          label={renderLabelWithLink(t('candidateApplication:table.candidateCode'), ROUTE_PATH.CANDIDATE_MANAGEMENT, {
            code: applicationData.candidateCode
          })}
        >
          <Input disabled />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item
          name="recruitmentPostingId"
          label={renderLabelWithLink(
            t('candidateApplication:form.recruitmentPosting'),
            ROUTE_PATH.RECRUITMENT_POSTING_MANAGEMENT,
            { code: applicationData.recruitmentPostingCode }
          )}
        >
          <Select
            url={applicationData.recruitmentPostingId ? RECRUITMENT_POSTING_API.SIMPLE_LIST : null}
            filterName="code"
            disabled
            placeholder={t('candidateApplication:form.placeholder.recruitmentPosting')}
            mapFunction={item => ({
              label: [item.code, item.title].join(' - '),
              value: item.id
            })}
          />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="workingTypeName" label={t('candidateApplication:form.workType')}>
          <Input disabled />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item
          name="fullName"
          label={t('candidateApplication:form.fullName')}
          rules={[{ required: true }, { max: 255 }]}
        >
          <Input placeholder={t('candidateApplication:form.placeholder.fullName')} disabled={isView} />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="birthday" label={t('candidateApplication:form.birthday')} rules={[{ required: true }]}>
          <DatePicker
            placeholder={t('candidateApplication:form.placeholder.birthday')}
            disabled={isView}
            style={{ width: '100%' }}
          />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="gender" label={t('candidateApplication:form.gender')} rules={[{ required: true }]}>
          <Select
            placeholder={t('candidateApplication:form.placeholder.gender')}
            disabled={isView}
            options={BASE_GENDER.map((key, index) => ({
              label: t(key),
              value: index
            }))}
          />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="phoneNumber" label={t('candidateApplication:form.phoneNumber')}>
          <Input disabled />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="email" label={t('candidateApplication:form.email')} rules={[{ type: 'email' }, { max: 255 }]}>
          <Input disabled={isView} />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item
          name="identityOrPassport"
          label={t('candidateApplication:form.identityOrPassport')}
          rules={[{ max: 255 }]}
        >
          <Input disabled={isView} />
        </Form.Item>
      </Col>
      {isView && (
        <Col md={8} xs={24} sm={12}>
          <Form.Item name="legalAddressFull" label={t('candidateApplication:form.legalAddressFull')}>
            <Input disabled />
          </Form.Item>
        </Col>
      )}
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="heightCm" label={t('candidateApplication:form.heightCm')}>
          <InputNumber disabled={isView} min={0} max={1000} />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item name="weightKg" label={t('candidateApplication:form.weightKg')}>
          <InputNumber disabled={isView} min={0} max={1000} />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item
          name="portraitPhoto"
          label={t('candidateApplication:form.portraitPhoto')}
          valuePropName="fileList"
          getValueFromEvent={normFile}
        >
          <ImageUpload disabled={isView} />
        </Form.Item>
      </Col>
      <Col md={8} xs={24} sm={12}>
        <Form.Item
          name="fullBodyPhoto"
          label={t('candidateApplication:form.fullBodyPhoto')}
          valuePropName="fileList"
          getValueFromEvent={normFile}
        >
          <ImageUpload disabled={isView} />
        </Form.Item>
      </Col>
    </Row>
  </Card>
)

export default GeneralInfoSection
