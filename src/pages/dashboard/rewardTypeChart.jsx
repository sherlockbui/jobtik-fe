import { Doughnut } from 'react-chartjs-2'
import { useTranslation } from 'react-i18next'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const RewardTypeChart = props => {
  const { data } = props
  const { t } = useTranslation()

  const safeData = Array.isArray(data) ? data : []
  const labels = safeData.map(item => t(`dashboard:chart.rewardType.${item['Loại thưởng']}`))
  const values = safeData.map(item => item['Số lượng'])

  const chartData = {
    labels,
    datasets: [
      {
        label: t('dashboard:chart.rewardType.yField'),
        data: values,
        backgroundColor: ['#F6BD16', '#E8684A', '#6DC8EC', '#9270CA', '#5AD8A6', '#5B8FF9'],
        borderWidth: 1
      }
    ]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right'
      },
      title: {
        display: false
      }
    },
    cutout: '50%'
  }

  return <Doughnut data={chartData} options={options} />
}

export default RewardTypeChart
