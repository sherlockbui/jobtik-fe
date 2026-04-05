import { Bar } from 'react-chartjs-2'
import { useTranslation } from 'react-i18next'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const ApplicationStatusChart = props => {
  const { data } = props
  const { t } = useTranslation()

  const safeData = Array.isArray(data) ? data : []
  const labels = safeData.map(item =>
    t(`dashboard:chart.applicationStatus.${String(item['Trạng thái']).toUpperCase()}`)
  )
  const values = safeData.map(item => item['Số lượng'])

  const chartData = {
    labels,
    datasets: [
      {
        label: t('dashboard:chart.applicationStatus.xTitle'),
        data: values,
        backgroundColor: '#13c2c2'
      }
    ]
  }

  const options = {
    indexAxis: 'y',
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
        beginAtZero: true,
        title: {
          display: true,
          text: t('dashboard:chart.applicationStatus.xTitle')
        }
      },
      y: {
        title: {
          display: true,
          text: t('dashboard:chart.applicationStatus.yTitle')
        }
      }
    }
  }

  return <Bar data={chartData} options={options} />
}

export default ApplicationStatusChart
