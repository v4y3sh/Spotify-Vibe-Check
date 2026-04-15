import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { Radar } from 'react-chartjs-2'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

const LABEL_MAP = {
  danceability:     'Dance',
  energy:           'Energy',
  speechiness:      'Speech',
  acousticness:     'Acoustic',
  instrumentalness: 'Instrumental',
  liveness:         'Live',
  valence:          'Valence',
}

export default function RadarChart({ labels, values, color = '#1DB954', label = 'Vibe' }) {
  const displayLabels = labels.map(l => LABEL_MAP[l] || l)

  const data = {
    labels: displayLabels,
    datasets: [
      {
        label,
        data: values,
        backgroundColor: `${color}22`,
        borderColor: color,
        borderWidth: 2,
        pointBackgroundColor: color,
        pointBorderColor: '#fff',
        pointBorderWidth: 1.5,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(17,17,24,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#ffffff',
        bodyColor: color,
        padding: 10,
        callbacks: {
          label: (ctx) => ` ${(ctx.raw * 100).toFixed(1)}%`,
        },
      },
    },
    scales: {
      r: {
        min: 0,
        max: 1,
        ticks: {
          display: false,
          stepSize: 0.25,
        },
        grid: {
          color: 'rgba(255,255,255,0.06)',
        },
        angleLines: {
          color: 'rgba(255,255,255,0.06)',
        },
        pointLabels: {
          color: 'rgba(255,255,255,0.6)',
          font: { size: 11, family: 'Inter', weight: '500' },
        },
      },
    },
    animation: {
      duration: 600,
      easing: 'easeInOutQuart',
    },
  }

  return (
    <div style={{ width: '100%', maxWidth: 260 }}>
      <Radar data={data} options={options} />
    </div>
  )
}
