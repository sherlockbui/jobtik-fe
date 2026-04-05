import { Card, Col, Row, App } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import dashboardService from '../../services/dashboardService'
import Icon from '../../components/Icon'
import { formatNumber } from '../../utils'
import { HTTP_STATUS } from '../../utils/constants'
import CollaboratorChart from './collaboratorChart'
import CandidateStatusChart from './candidateStatusChart'
import RecruitmentPostingChart from './recruitmentPostingChart'
import ApplicationStatusChart from './applicationStatusChart'
import RewardTypeChart from './rewardTypeChart'
import './dashboard.css'

const STAT_CARDS = [
  { key: 'collaborators', icon: 'Users', color: '#1890ff' },
  { key: 'candidates', icon: 'UserCircle', color: '#52c41a' },
  { key: 'recruitmentPostings', icon: 'Briefcase', color: '#722ed1' },
  { key: 'applications', icon: 'ClipboardList', color: '#13c2c2' }
]

const Dashboard = () => {
  const { notification: notificationApi } = App.useApp()
  const [dataCharts, setDataCharts] = useState()
  const { t } = useTranslation()

  const { data: statistics, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-statistics'],
    queryFn: () => dashboardService.getStatistics(),
    select: res => (res?.status === HTTP_STATUS.OK ? res.data : null)
  })

  useEffect(() => {
    dashboardService
      .getCharts()
      .then(res => {
        if (res.status === HTTP_STATUS.OK) {
          setDataCharts(res.data)
        } else {
          notificationApi.error({
            description: t(res?.errors) || t('common:error.unknown')
          })
        }
      })
      .catch(error => {
        notificationApi.error({ description: t(error?.errors) })
      })
  }, [notificationApi, t])

  return (
    <>
      <Row gutter={[16, 16]} className="mb-3">
        {STAT_CARDS.map(({ key, icon, color }) => (
          <Col key={key} xs={24} sm={12} lg={6}>
            <Card loading={statsLoading} className="dashboard-stat-card">
              <Row align="middle" gutter={12}>
                <Col>
                  <div className="dashboard-stat-icon" style={{ backgroundColor: color }}>
                    <Icon name={icon} size={24} color="#fff" />
                  </div>
                </Col>
                <Col flex={1}>
                  <div className="dashboard-stat-value">{formatNumber(statistics?.[key] ?? 0)}</div>
                  <div className="dashboard-stat-label">{t(`dashboard:statistics.${key}`)}</div>
                </Col>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title={t('dashboard:chart.rewardType.title')}>
            <RewardTypeChart data={dataCharts?.rewardByType ?? []} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={t('dashboard:chart.candidateStatus.title')}>
            <CandidateStatusChart data={dataCharts?.candidateByStatus ?? []} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={t('dashboard:chart.collaborator.title')}>
            <CollaboratorChart data={dataCharts?.collaboratorByLevel ?? []} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={t('dashboard:chart.recruitmentPosting.title')}>
            <RecruitmentPostingChart data={dataCharts?.recruitmentPostingByMonth ?? []} />
          </Card>
        </Col>
        <Col span={24}>
          <Card title={t('dashboard:chart.applicationStatus.title')}>
            <ApplicationStatusChart data={dataCharts?.applicationByStatus ?? []} />
          </Card>
        </Col>
      </Row>
    </>
  )
}

export default Dashboard
