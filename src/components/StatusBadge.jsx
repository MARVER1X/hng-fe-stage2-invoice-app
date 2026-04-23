/**
 * StatusBadge — Purely presentational component.
 * WHY A SEPARATE COMPONENT?
 * The same badge appears in the list, detail view, and anywhere
 * else status is shown. Extracting it ensures consistency —
 * one place to change styling, one place to add new statuses.
 */
export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${status}`} role="status" aria-label={`Status: ${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  )
}
