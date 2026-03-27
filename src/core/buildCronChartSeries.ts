import { CronExpressionParser } from 'cron-parser'
import type { BuildCronChartSeriesParams, CronChartSeries } from '../types'
import { normalizeExpressions } from './normalizeExpressions'
import { resolveDateRange } from './resolveDateRange'

function getLocalDateParts(date: Date, timezone?: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date)

  return {
    year: Number(parts.find((part) => part.type === 'year')?.value ?? '0'),
    month: Number(parts.find((part) => part.type === 'month')?.value ?? '0'),
    day: Number(parts.find((part) => part.type === 'day')?.value ?? '0'),
    weekday: parts.find((part) => part.type === 'weekday')?.value ?? '',
    hour: Number(parts.find((part) => part.type === 'hour')?.value ?? '0'),
    minute: Number(parts.find((part) => part.type === 'minute')?.value ?? '0')
  }
}

function getDayIndex(date: Date, startDate: Date, timezone?: string) {
  const current = getLocalDateParts(date, timezone)
  const start = getLocalDateParts(startDate, timezone)
  const currentUtc = Date.UTC(current.year, current.month - 1, current.day)
  const startUtc = Date.UTC(start.year, start.month - 1, start.day)

  return Math.floor((currentUtc - startUtc) / (24 * 60 * 60 * 1000))
}

function getOccurrenceCoordinates(date: Date, startDate: Date, timezone?: string) {
  const parts = getLocalDateParts(date, timezone)

  return {
    dayIndex: getDayIndex(date, startDate, timezone),
    weekdayLabel: parts.weekday,
    dateLabel: `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`,
    hourValue: parts.hour + parts.minute / 60,
    hourLabel: `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`
  }
}

export function buildCronChartSeries({
  expressions,
  startDate,
  endDate,
  timezone,
  maxOccurrencesPerExpression = 1000,
  hideAllSeriesInitially = false
}: BuildCronChartSeriesParams): CronChartSeries[] {
  const normalized = normalizeExpressions(expressions)
  const { start, end } = resolveDateRange(startDate, endDate)

  return normalized.map((expressionItem, index) => {
    const interval = CronExpressionParser.parse(expressionItem.expression, {
      currentDate: start,
      endDate: end,
      tz: timezone
    })

    const data = [] as CronChartSeries['data']
    let total = 0

    while (total < maxOccurrencesPerExpression) {
      try {
        const next = interval.next().toDate()
        if (next > end) break
        const coordinates = getOccurrenceCoordinates(next, start, timezone)

        data.push({
          x: coordinates.dayIndex,
          y: coordinates.hourValue,
          date: next.toISOString(),
          expression: expressionItem.expression,
          expressionId: expressionItem.id,
          expressionLabel: expressionItem.label,
          weekdayLabel: coordinates.weekdayLabel,
          hourLabel: coordinates.hourLabel,
          dateLabel: coordinates.dateLabel
        })

        total += 1
      } catch {
        break
      }
    }

    return {
      name: expressionItem.label,
      hidden: hideAllSeriesInitially,
      data
    }
  })
}
