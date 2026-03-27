import { CronChart } from '../../src'

export default function App() {
  return (
    <main style={{ padding: 24, fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ marginBottom: 8 }}>CronChart playground</h1>
      <p style={{ marginTop: 0, marginBottom: 24 }}>
        Local demo to validate cron occurrences by hour of day and weekday.
      </p>

      <CronChart
        expressions={[
          { label: 'ABANCA 1', expression: '0 8,10,12,14,16 * * 1-5' },
          { label: 'ABANCA 2', expression: '0 18-22 * * 1-5' },
          { label: 'BCP', expression: '0 7-23 * * *' },
          { label: 'BK', expression: '0 7-22 * * *' },
        ]}
        hideAllSeriesInitially={true}
        timezone="America/Sao_Paulo"
        height={480}
      />
    </main>
  )
}
