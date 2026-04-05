import { Bar } from 'react-chartjs-2'
import { useTranslation } from 'react-i18next'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const CollaboratorChart = props => {
  const { data } = props
  const { t } = useTranslation()

  const safeData = Array.isArray(data) ? data : []
  const labels = safeData.map(item => item['Trình độ'])
  const values = safeData.map(item => item['Số lượng'])

  const chartData = {
    labels,
    datasets: [
      {
        label: t('dashboard:chart.collaborator.yTitle'),
        data: values,
        backgroundColor: '#9254de'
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
          text: t('dashboard:chart.collaborator.xTitle')
        }
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: t('dashboard:chart.collaborator.yTitle')
        }
      }
    }
  }

  return <Bar data={chartData} options={options} />
}

export default CollaboratorChart
