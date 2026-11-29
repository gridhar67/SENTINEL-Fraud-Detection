'use client'

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip, Legend)

ChartJS.defaults.color = '#8d9db7'
ChartJS.defaults.font.family = 'var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif'
ChartJS.defaults.font.size = 11
ChartJS.defaults.borderColor = 'rgba(148, 178, 230, 0.08)'

export const tooltipStyle = {
  backgroundColor: 'rgba(16, 27, 45, 0.96)',
  borderColor: 'rgba(57, 139, 255, 0.35)',
  borderWidth: 1,
  titleColor: '#e6edf7',
  bodyColor: '#c7d3e6',
  padding: 10,
  cornerRadius: 8,
  displayColors: true,
  boxPadding: 4,
} as const

export const gridStyle = {
  color: 'rgba(148, 178, 230, 0.07)',
  drawTicks: false,
} as const

export { ChartJS }
