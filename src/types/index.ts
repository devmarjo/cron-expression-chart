export type CronChartExpressionInput =
  | string
  | {
      id?: string
      label?: string
      expression: string
    }

export interface NormalizedCronExpression {
  id: string
  label: string
  expression: string
}

export interface CronChartPoint {
  x: number
  y: number
  date: string
  expression: string
  expressionId: string
  expressionLabel: string
  weekdayLabel: string
  hourLabel: string
  dateLabel: string
}

export interface CronChartSeries {
  name: string
  hidden?: boolean
  data: CronChartPoint[]
}

export interface BuildCronChartSeriesParams {
  expressions: CronChartExpressionInput[]
  startDate: Date | string
  endDate: Date | string
  timezone?: string
  maxOccurrencesPerExpression?: number
  hideAllSeriesInitially?: boolean
}

export interface CronChartProps {
  expressions: CronChartExpressionInput[]
  startDate?: Date | string
  endDate?: Date | string
  timezone?: string
  height?: number
  width?: number | string
  maxOccurrencesPerExpression?: number
  className?: string
  emptyMessage?: string
  hideAllSeriesInitially?: boolean
}
