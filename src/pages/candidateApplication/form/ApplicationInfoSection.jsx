import { Button, Card, Col, Form, Input, Row, Upload } from 'antd'
import React from 'react'
import RichTextEditor from '../../../components/RichTextEditor'
import InputNumber from '../../../components/form/InputNumber'
import Select from '../../../components/form/Select'
import { normFile } from '../../../utils'
import { UploadOutlined } from '@ant-design/icons'
import { ADDRESS_MERGE_TYPE } from '../../../utils/constants.jsx'
import { RECRUITMENT_ADDRESS_API } from '../../../services/candidateApplicationService'

const ApplicationInfoSection = ({ recruitmentPostingId, isView, handleCvPreview, t }) => {
  return (
    <Card title={t('candidateApplication:form.section.applicationInfo')}>
      <Row gutter={[24, 16]}>
        <Col md={8} xs={24} sm={12}>
          <Form.Item name="recruitmentAddressId" label={t('candidateApplication:form.workLocation')}>
            <Select
              disabled={isView}
              placeholder={t('candidateApplication:form.placeholder.workLocation')}
              url={recruitmentPostingId ? RECRUITMENT_ADDRESS_API.LIST : null}
              queryParams={{ recruitmentPostingId: recruitmentPostingId ?? '' }}
              filterName="code"
              mapFunction={item => {
                const isMergeAfter = item.communeMerge === ADDRESS_MERGE_TYPE.AFTER
                const communeName = item.commune?.name ?? ''
                const districtName = isMergeAfter ? '' : item.commune?.district?.name ?? ''
                const provinceName = isMergeAfter
                  ? item.commune?.province?.name ?? ''
                  : item.commune?.district?.province?.name ?? ''

                return {
                  label: [[item.code ?? '', item.addressLine].filter(Boolean).join(' - '), communeName, districtName, provinceName]
                    .filter(Boolean)
                    .join(', '),
                  value: item.id
                }
              }}
            />
          </Form.Item>
        </Col>
        <Col md={8} xs={24} sm={12}>
          <Form.Item name="recruitmentProcessName" label={t('candidateApplication:form.recruitmentProcessName')}>
            <Input disabled />
          </Form.Item>
        </Col>
        <Col md={8} xs={24} sm={12}>
          <Form.Item
            name="recruitmentProcessStatusDisplay"
            label={t('candidateApplication:form.recruitmentProcessStatusName')}
          >
            <Input disabled />
          </Form.Item>
        </Col>
        <Col md={8} xs={24} sm={12}>
          <Form.Item name="stageDisplay" label={t('candidateApplication:form.stage')}>
            <Input disabled />
          </Form.Item>
        </Col>
        <Col md={8} xs={24} sm={12}>
          <Form.Item
            name="experienceYears"
            label={t('candidateApplication:form.experienceYears')}
            rules={[{ required: true }]}
          >
            <InputNumber disabled={isView} min={0} max={80} />
          </Form.Item>
        </Col>
        <Col md={8} xs={24} sm={12}>
          <Form.Item
            label={t('candidateApplication:form.cv')}
            name="cvFile"
            valuePropName="fileList"
            getValueFromEvent={normFile}
          >
            <Upload
              className="cv-upload-always-actions"
              maxCount={1}
              beforeUpload={() => false}
              disabled={isView}
              accept=".pdf"
              onPreview={handleCvPreview}
              showUploadList={{
                showPreviewIcon: true,
                showRemoveIcon: !isView,
                showDownloadIcon: true
              }}
            >
              {!isView && <Button icon={<UploadOutlined />}>{t('common:action.clickOrDrag')}</Button>}
            </Upload>
          </Form.Item>
        </Col>
        <Col md={24} xs={24} sm={12}>
          <Form.Item
            name="experienceDescription"
            label={t('candidateApplication:form.experienceDescription')}
            rules={[{ required: true }]}
          >
            <RichTextEditor
              placeholder={t('candidateApplication:form.placeholder.experienceDescription')}
              readOnly={isView}
              minHeight={200}
            />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}

export default ApplicationInfoSection
