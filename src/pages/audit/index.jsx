import Table from '../../components/table/Table'
import { App, Modal, Tag, Descriptions, Row, Col, Input } from 'antd'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import auditService from '../../services/auditService'
import { formatDateTime } from '../../utils/timezone'
import { useLocation } from 'react-router-dom'
import ButtonActionTable from '../../components/buttons/ButtonActionTable'
import Icon from '../../components/Icon'
import { PERMISSION_KEY } from '../../routes/permissionKey'
import { useSelector } from 'react-redux'
import { hasPermission } from '../../utils'
import { jsonPreStyle } from '../../styles/jsonPreStyle'
import TruncatedTextWithTooltip from '../../components/TruncatedTextWithTooltip'
import AuditDetailModal from './AuditDetailModal'
const formatJsonValue = value => {
  if (value == null || value === '') return '-'
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    return JSON.stringify(parsed, null, 2)
  } catch (_error) {
    return String(value)
  }
}
const colorMap = { created: 'green', updated: 'blue', deleted: 'red' }

const AuditAdminManagement = () => {
  const location = useLocation()
  const [dataFilter, setDataFilter] = useState(location.state?.dataFilter || {})
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [detailMode, setDetailMode] = useState('detail')
  const auth = useSelector(s => s.auth)
  const { t } = useTranslation()

  useEffect(() => {
    document.title = t('audit:management.title')
  }, [t])

  const {
    data: dataTable,
    isFetching
  } = useQuery({
    queryKey: ['audits', dataFilter],
    queryFn: async () => {
      return (await auditService.getAudits(dataFilter)) || []
    }
  })

  const { data: detailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['audit-detail', selectedRecord?.id],
    queryFn: async () => {
      if (!selectedRecord?.id) return null
      return (await auditService.getAuditById(selectedRecord.id))?.data
    },
    enabled: detailModalOpen && !!selectedRecord?.id
  })

  const onViewAction = useCallback((record, mode) => {
    setSelectedRecord(record)
    setDetailMode(mode)
    setDetailModalOpen(true)
  }, [])

  const columns = useMemo(
    () => [
      {
        title: t('common:action.label'),
        key: 'action',
        width: 100,
        align: 'center',
        render: (_, record) => {
          const event = (record.event || '').toLowerCase()
          const canDetail = hasPermission(auth?.permissions, PERMISSION_KEY.AUDIT.DETAIL)
          if (!canDetail) return '-'
          if (event === 'created') {
            return (
              <ButtonActionTable
                icon={<Icon name="Eye" />}
                onClick={() => onViewAction(record, 'detail')}
                title={t('audit:action.viewDetail')}
              />
            )
          }
          if (event === 'updated') {
            return (
              <ButtonActionTable
                icon={<Icon name="Diff" />}
                onClick={() => onViewAction(record, 'diff')}
                title={t('audit:action.viewDiff')}
              />
            )
          }
          if (event === 'deleted') {
            return (
              <ButtonActionTable
                icon={<Icon name="Info" />}
                onClick={() => onViewAction(record, 'info')}
                title={t('audit:action.viewInfo')}
              />
            )
          }
          return (
            <ButtonActionTable
              icon={<Icon name="Eye" />}
              onClick={() => onViewAction(record, 'detail')}
              title={t('audit:action.viewDetail')}
            />
          )
        }
      },
      {
        title: 'ID',
        dataIndex: 'id',
        width: 80,
        align: 'center'
      },
      {
        title: t('audit:table.createdAt'),
        dataIndex: 'createdAt',
        width: 180,
        render: (_, record) => {
          const val = record.createdAt
          return formatDateTime(val)
        }
      },
      {
        title: t('audit:table.auditableType'),
        dataIndex: 'auditableType',
        width: 200,
        render: (_, record) => {
          const val = record.auditableType ?? '-'
          const str = String(val)
          return <TruncatedTextWithTooltip text={str} maxLength={35} />
        }
      },
      {
        title: t('audit:table.event'),
        dataIndex: 'event',
        width: 120,
        align: 'center',
        render: (event, record) => {
          const e = record.event ?? event
          return <Tag color={colorMap[e] || 'default'}>{t(`audit:event.${e}`) || event}</Tag>
        }
      },
      {
        title: t('audit:table.oldValues'),
        dataIndex: 'oldValues',
        width: 200,
        render: (val, record) => {
          const raw = record.oldValues ?? val
          if (raw == null || raw === '') return '-'
          return (
            <TruncatedTextWithTooltip
              text={raw}
              maxLength={60}
              placement="topLeft"
              textStyle={{ ...jsonPreStyle, margin: 0 }}
              isJson
              renderTooltipContent={content => <pre style={{ ...jsonPreStyle, maxHeight: '400px' }}>{content}</pre>}
              tooltipProps={{ overlayStyle: { maxWidth: '500px' } }}
            />
          )
        }
      },
      {
        title: t('audit:table.newValues'),
        dataIndex: 'newValues',
        width: 200,
        render: (val, record) => {
          const raw = record.newValues ?? val
          if (raw == null || raw === '') return '-'
          return (
            <TruncatedTextWithTooltip
              text={raw}
              maxLength={60}
              placement="topLeft"
              textStyle={{ ...jsonPreStyle, margin: 0 }}
              isJson
              renderTooltipContent={content => <pre style={{ ...jsonPreStyle, maxHeight: '400px' }}>{content}</pre>}
              tooltipProps={{ overlayStyle: { maxWidth: '500px' } }}
            />
          )
        }
      },
      {
        title: t('audit:table.ipUserAgent'),
        dataIndex: 'ipAddress',
        width: 220,
        render: (_, record) => {
          const ip = record.ipAddress ?? '-'
          const ua = record.userAgent ?? ''
          if (!ua) return ip
          const text = `${ip} / ${ua}`
          return <TruncatedTextWithTooltip text={text} maxLength={40} />
        }
      }
    ],
    [t, onViewAction, auth?.permissions]
  )

  const detailRecord = useMemo(() => {
    if (!selectedRecord && !detailData) return null
    const base = detailData || selectedRecord
    return { ...base, _mode: detailMode }
  }, [detailData, selectedRecord, detailMode])

  const detailModalContent = useMemo(() => {
    if (!detailRecord) return null
    const r = detailRecord
    const mode = r._mode || 'detail'
    const oldVal = r.oldValues
    const newVal = r.newValues
    const oldStr = formatJsonValue(oldVal)
    const newStr = formatJsonValue(newVal)

    const url = r.url ?? ''
    const basePreStyle = { margin: 0, overflow: 'auto', maxWidth: '100%', wordBreak: 'break-word' }

    if (mode === 'diff') {
      const oldValuesStyle = { ...jsonPreStyle, ...basePreStyle, backgroundColor: '#fff2f0' }
      const newValuesStyle = { ...jsonPreStyle, ...basePreStyle, backgroundColor: '#f6ffed' }
      return (
        <div style={{ overflowX: 'hidden', overflowY: 'auto', maxHeight: '70vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, flexShrink: 0 }}>{t('audit:table.url')}</span>
            <Input value={url} disabled style={{ flex: 1, minWidth: 200 }} />
          </div>
          <Row gutter={16}>
            <Col span={12} style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{t('audit:table.oldValues')}</div>
              <pre style={oldValuesStyle}>{oldStr}</pre>
            </Col>
            <Col span={12} style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{t('audit:table.newValues')}</div>
              <pre style={newValuesStyle}>{newStr}</pre>
            </Col>
          </Row>
        </div>
      )
    }

    if (mode === 'info') {
      return (
        <div style={{ overflowX: 'hidden', overflowY: 'auto', maxHeight: '70vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, flexShrink: 0 }}>{t('audit:table.url')}</span>
            <Input value={url} disabled style={{ flex: 1, minWidth: 200 }} />
          </div>
        </div>
      )
    }

    if (mode === 'detail') {
      const valueStr = newStr
      const valueStyle = { ...jsonPreStyle, ...basePreStyle, backgroundColor: '#f6ffed' }
      return (
        <div style={{ overflowX: 'hidden', overflowY: 'auto', maxHeight: '70vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, flexShrink: 0 }}>{t('audit:table.url')}</span>
            <Input value={url} disabled style={{ flex: 1, minWidth: 200 }} />
          </div>
          <Row gutter={16}>
            <Col span={24} style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{t('audit:table.value')}</div>
              <pre style={valueStyle}>{valueStr}</pre>
            </Col>
          </Row>
        </div>
      )
    }

    return (
      <div style={{ maxHeight: '70vh', overflow: 'auto' }}>
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label={t('audit:table.auditableType')}>{r.auditableType ?? '-'}</Descriptions.Item>
          <Descriptions.Item label={t('audit:table.event')}>
            <Tag color={colorMap[r.event] || 'default'}>{t(`audit:event.${r.event}`) || r.event}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label={t('audit:table.ipAddress')}>{r.ipAddress ?? '-'}</Descriptions.Item>
          <Descriptions.Item label={t('audit:table.userAgent')}>
            <span style={{ wordBreak: 'break-word' }}>{r.userAgent ?? '-'}</span>
          </Descriptions.Item>
        </Descriptions>
      </div>
    )
  }, [detailRecord, t])

  return (
    <>
      <Table
        dataTable={dataTable}
        columns={columns}
        loading={isFetching}
        dataFilter={dataFilter}
        setDataFilter={setDataFilter}
        noIndex
      />
      <AuditDetailModal
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        detailRecord={detailRecord}
        detailModalContent={detailModalContent}
        isLoadingDetail={isLoadingDetail}
        t={t}
      />
    </>
  )
}

export default AuditAdminManagement
