import React from 'react'
import { Button, Card, Col, Form, Input, Row } from 'antd'
import { useTranslation } from 'react-i18next'
import Select from '../form/Select'
import Icon from '../Icon'
import { BANK_API } from '../../services/bankService'

/**
 * Tài khoản ngân hàng – danh sách theo collaboratorBanks.
 * Nếu collaborator có nhiều tài khoản ngân hàng thì hiển thị nhiều dòng; chưa có thì mặc định 1 bản ghi.
 * Parent set form field "collaboratorBanks": [{ bankId, bankAccountName, bankAccountNumber }]
 * @param {Object} props
 * @param {boolean} [props.isView] - true = chỉ xem (disabled, không thêm/xóa dòng)
 * @param {boolean} [props.isBusiness] - true = khách doanh nghiệp (so khớp với tên doanh nghiệp), false = khách cá nhân (so khớp với họ tên)
 */
const BankSection = ({ isView = false, isBusiness = false }) => {
  const { t } = useTranslation()
  const form = Form.useFormInstance()

  const accountNameRules = [
    { required: true },
    { max: 255 },
    {
      validator: (_, value) => {
        const fullName = form.getFieldValue('fullName')
        if (!fullName) return Promise.resolve()
        const normalizedValue = value?.trim?.() ?? ''
        const normalizedName = String(fullName).trim()
        if (normalizedValue !== normalizedName) {
          const messageKey = isBusiness
            ? 'collaboratorBank:validation.accountNameMustMatchBusinessName'
            : 'collaboratorBank:validation.accountNameMustMatchFullName'
          return Promise.reject(new Error(t(messageKey)))
        }
        return Promise.resolve()
      }
    }
  ]

  return (
    <Card title={t('collaborator:form.section.bankAccount')}>
      <Form.List
        name="collaboratorBanks"
        rules={[
          {
            validator: (_, value) =>
              !value || value.length >= 1
                ? Promise.resolve()
                : Promise.reject(new Error(t('collaborator:form.bank.atLeastOne')))
          }
        ]}
      >
        {(fields, { remove }) => (
          <>
            {fields.map(({ key, name, ...rest }) => (
              <Row key={key} gutter={[24, 16]} align="middle" style={{ marginBottom: 16 }}>
                <Col flex="1">
                  <Row gutter={[24, 16]}>
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        {...rest}
                        name={[name, 'bankId']}
                        label={t('collaboratorBank:form.field.bankId')}
                        rules={[{ required: true }]}
                      >
                        <Select
                          disabled={isView}
                          placeholder={t('collaboratorBank:form.field.bankId')}
                          url={BANK_API.LIST}
                          filterName="fullName"
                          mapFunction={bank => ({
                            label: `${bank.code} - ${bank.fullName}`,
                            value: bank.id
                          })}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        {...rest}
                        name={[name, 'bankAccountName']}
                        label={t('collaboratorBank:form.field.accountName')}
                        rules={accountNameRules}
                      >
                        <Input disabled={isView} placeholder={t('collaboratorBank:form.field.accountName')} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item
                        {...rest}
                        name={[name, 'bankAccountNumber']}
                        label={t('collaboratorBank:form.field.accountNumber')}
                        rules={[{ required: true }, { max: 50 }]}
                      >
                        <Input disabled={isView} placeholder={t('collaboratorBank:form.field.accountNumber')} />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
                {!isView && fields.length > 1 && (
                  <Col>
                    <Button
                      type="text"
                      danger
                      icon={<Icon name="Trash2" />}
                      onClick={() => remove(name)}
                      aria-label={t('common:action.delete')}
                    />
                  </Col>
                )}
              </Row>
            ))}
          </>
        )}
      </Form.List>
    </Card>
  )
}

export default BankSection
