import { Pie } from 'react-chartjs-2'
import { useTranslation } from 'react-i18next'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const CandidateStatusChart = props => {
  const { data } = props
  const { t } = useTranslation()

  const safeData = Array.isArray(data) ? data : []
  const labels = safeData.map(item => t(`dashboard:chart.candidateStatus.${String(item['Trạng thái']).toUpperCase()}`))
  const values = safeData.map(item => item['Số lượng'])

  const chartData = {
    labels,
    datasets: [
      {
        label: t('dashboard:candidateStatus.title'),
        data: values,
        backgroundColor: ['#5B8FF9', '#5AD8A6', '#5D7092', '#F6BD16', '#E8684A', '#6DC8EC'],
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
    }
  }

  return <Pie data={chartData} options={options} />
}

export default CandidateStatusChart
