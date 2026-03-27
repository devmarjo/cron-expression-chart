import type { CronChartExpressionInput, NormalizedCronExpression } from '../types'

export function normalizeExpressions(
  expressions: CronChartExpressionInput[]
): NormalizedCronExpression[] {
  return expressions.map((item, index) => {
    if (typeof item === 'string') {
      return {
        id: `expression-${index + 1}`,
        label: item,
        expression: item
      }
    }

    return {
      id: item.id?.trim() || `expression-${index + 1}`,
      label: item.label?.trim() || item.expression,
      expression: item.expression
    }
  })
}
