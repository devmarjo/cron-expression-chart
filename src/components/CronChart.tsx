import React, { useEffect, useMemo, useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import type { CronChartProps } from '../types'
import { buildChartOptions } from '../core/buildChartOptions'
import { buildCronChartSeries } from '../core/buildCronChartSeries'
import { resolveDateRange } from '../core/resolveDateRange'

function startOfDay(date: Date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

function endOfDay(date: Date) {
  const next = new Date(date)
  next.setHours(23, 59, 59, 999)
  return next
}

function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function CronChart({
  expressions,
  startDate,
  endDate,
  timezone,
  height = 420,
  width = '100%',
  maxOccurrencesPerExpression = 1000,
  className,
  emptyMessage = 'No occurrences found for the selected range.',
  hideAllSeriesInitially = false
}: CronChartProps) {
  const { start, end } = useMemo(() => resolveDateRange(startDate, endDate), [startDate, endDate])
  const [visibleRange, setVisibleRange] = useState(() => ({ start, end }))

  useEffect(() => {
    setVisibleRange({ start, end })
  }, [start, end])

  const series = useMemo(
    () =>
      buildCronChartSeries({
        expressions,
        startDate: visibleRange.start,
        endDate: visibleRange.end,
        timezone,
        maxOccurrencesPerExpression,
        hideAllSeriesInitially
      }),
    [expressions, visibleRange, timezone, maxOccurrencesPerExpression, hideAllSeriesInitially]
  )

  const options = useMemo(
    () =>
      buildChartOptions(
        series,
        visibleRange.start,
        visibleRange.end,
        timezone,
        (min, max) => {
          const minIndex = Math.max(0, Math.ceil(min))
          const maxIndex = Math.max(minIndex, Math.floor(max))
          const nextStart = startOfDay(addDays(start, minIndex))
          const nextEnd = endOfDay(addDays(start, maxIndex))

          if (
            nextStart.getTime() !== visibleRange.start.getTime() ||
            nextEnd.getTime() !== visibleRange.end.getTime()
          ) {
            setVisibleRange({ start: nextStart, end: nextEnd })
          }
        },
        () => {
          setVisibleRange({ start, end })
        }
      ),
    [series, visibleRange, timezone, start, end]
  )
  const hasData = series.some((entry) => entry.data.length > 0)

  if (!hasData) {
    return <div className={className}>{emptyMessage}</div>
  }

  return (
    <div className={className}>
      <ReactApexChart options={options} series={series} type="scatter" height={height} width={width} />
    </div>
  )
}
