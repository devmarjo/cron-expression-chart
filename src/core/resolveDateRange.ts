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

export function resolveDateRange(startDate?: Date | string, endDate?: Date | string) {
  const now = new Date()

  if (!startDate && !endDate) {
    const centerDay = startOfDay(now)
    const start = startOfDay(new Date(centerDay.getTime() - 3 * 24 * 60 * 60 * 1000))
    const end = endOfDay(new Date(centerDay.getTime() + 3 * 24 * 60 * 60 * 1000))

    return { start, end }
  }

  const start = startDate ? new Date(startDate) : now
  const end = endDate
    ? new Date(endDate)
    : new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Invalid startDate or endDate provided to CronChart.')
  }

  if (end <= start) {
    throw new Error('endDate must be greater than startDate.')
  }

  return { start, end }
}
