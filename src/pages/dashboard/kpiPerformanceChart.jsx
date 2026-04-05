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

const KpiPerformanceChart = props => {
  const { data } = props
  const { t } = useTranslation()

  const safeData = Array.isArray(data) ? data : []
  const labels = safeData.map(item => item['Kỳ'])
  const targetValues = safeData.map(item => item['Mục tiêu'])
  const actualValues = safeData.map(item => item['Thực tế'])

  const chartData = {
    labels,
    datasets: [
      {
        label: t('dashboard:chart.kpiPerformance.targetField'),
        data: targetValues,
        borderColor: '#5B8FF9',
        backgroundColor: 'rgba(91, 143, 249, 0.2)',
        tension: 0.3,
        fill: false
      },
      {
        label: t('dashboard:chart.kpiPerformance.actualField'),
        data: actualValues,
        borderColor: '#5AD8A6',
        backgroundColor: 'rgba(90, 216, 166, 0.2)',
        tension: 0.3,
        fill: false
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
          text: t('dashboard:chart.kpiPerformance.xTitle')
        }
      },
      y: {
        beginAtZero: true
      }
    }
  }

  return <Line data={chartData} options={options} />
}

export default KpiPerformanceChart
