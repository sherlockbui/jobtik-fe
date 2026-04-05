import { Line } from 'react-chartjs-2'
import { useTranslation } from 'react-i18next'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const RecruitmentPostingChart = props => {
  const { data } = props
  const { t } = useTranslation()

  const safeData = Array.isArray(data) ? data : []
  const labels = safeData.map(item => item['Tháng'])
  const values = safeData.map(item => item['Số lượng'])

  const chartData = {
    labels,
    datasets: [
      {
        label: t('dashboard:chart.recruitmentPosting.yTitle'),
        data: values,
        borderColor: '#fa8c16',
        backgroundColor: 'rgba(250, 140, 22, 0.2)',
        tension: 0.3,
        fill: true
      }
    ]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top'
      },
      title: {
        display: false
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: t('dashboard:chart.recruitmentPosting.xTitle')
        }
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: t('dashboard:chart.recruitmentPosting.yTitle')
        }
      }
    }
  }

  return <Line data={chartData} options={options} />
}

export default RecruitmentPostingChart
