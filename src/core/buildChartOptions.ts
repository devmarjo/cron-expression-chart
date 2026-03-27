import type { ApexOptions } from 'apexcharts'
import type { CronChartSeries } from '../types'

const MARKER_SHAPES = ['circle', 'star', 'diamond', 'triangle', 'square', 'plus', 'cross', 'sparkle'] as const

function buildDayLabels(startDate: Date, endDate: Date, timezone?: string) {
  const start = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(startDate)

  const end = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(endDate)

  const [startYear, startMonth, startDay] = start.split('-').map(Number)
  const [endYear, endMonth, endDay] = end.split('-').map(Number)
  const totalDays =
    Math.floor(
      (Date.UTC(endYear, endMonth - 1, endDay) - Date.UTC(startYear, startMonth - 1, startDay)) /
        (24 * 60 * 60 * 1000)
    ) + 1

  return Array.from({ length: totalDays }, (_, index) => {
    const current = new Date(Date.UTC(startYear, startMonth - 1, startDay + index))

    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
      day: '2-digit',
      month: '2-digit'
    }).format(current)
  })
}

function buildSeriesColors(total: number) {
  return Array.from({ length: total }, (_, index) => {
    const hue = Math.round((index * 137.508) % 360)
    return `hsl(${hue} 72% 52%)`
  })
}

function buildMarkerShapes(total: number) {
  return Array.from({ length: total }, (_, index) => MARKER_SHAPES[index % MARKER_SHAPES.length])
}

export function buildChartOptions(
  series: CronChartSeries[],
  startDate: Date,
  endDate: Date,
  timezone?: string,
  onZoomX?: (min: number, max: number) => void,
  onResetZoom?: () => void
): ApexOptions {
  const colors = buildSeriesColors(series.length)
  const markerShapes = buildMarkerShapes(series.length)
  const dayLabels = buildDayLabels(startDate, endDate, timezone)

  return {
    chart: {
      type: 'scatter',
      events: {
        zoomed: (_chart, { xaxis }) => {
          if (typeof xaxis?.min === 'number' && typeof xaxis?.max === 'number') {
            onZoomX?.(xaxis.min, xaxis.max)
          }
        },
        beforeResetZoom: () => {
          onResetZoom?.()
          return undefined
        }
      },
      zoom: {
        enabled: true,
        type: 'x'
      },
      selection: {
        enabled: false
      },
      toolbar: {
        show: true,
        tools: {
          selection: false
        }
      }
    },
    colors,
    xaxis: {
      type: 'numeric',
      min: -0.5,
      max: Math.max(dayLabels.length - 0.5, 0.5),
      tickAmount: dayLabels.length,
      title: {
        text: 'Day of Week'
      },
      labels: {
        formatter: (value) => {
          const rounded = Math.round(Number(value))
          return dayLabels[rounded] ?? ''
        }
      }
    },
    yaxis: {
      min: 0,
      max: 24,
      tickAmount: 24,
      reversed: true,
      labels: {
        formatter: (value) => {
          const rounded = Math.round(value)
          return `${String(rounded).padStart(2, '0')}:00`
        }
      },
      title: {
        text: 'Hour of Day'
      }
    },
    tooltip: {
      shared: false,
      intersect: true,
      custom: ({ seriesIndex, dataPointIndex, w }) => {
        const point = w.config.series?.[seriesIndex]?.data?.[dataPointIndex] as
          | {
              expression?: string
              expressionLabel?: string
              date?: string
              weekdayLabel?: string
              hourLabel?: string
              dateLabel?: string
            }
          | undefined

        return `
          <div style="padding: 8px 10px; font-size: 12px;">
            <div><strong>${point?.expressionLabel ?? 'Expression'}</strong></div>
            <div>${point?.expression ?? ''}</div>
            <div>${point?.weekdayLabel ?? ''} ${point?.dateLabel ?? ''} ${point?.hourLabel ?? ''}</div>
            <div>${point?.date ?? ''}</div>
          </div>
        `
      }
    },
    legend: {
      show: true,
      position: 'top',
      labels: {
        useSeriesColors: true
      }
    },
    markers: {
      size: 6,
      shape: markerShapes,
      strokeColors: colors,
      fillOpacity: 0.95,
      hover: {
        sizeOffset: 3
      }
    },
    stroke: {
      width: 1.5,
      colors
    }
  }
}
