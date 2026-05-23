export default function Toast({ toasts }) {
  const icons = { ok: '✓', err: '✕', warn: '⚠' }
  return (
    <div className="toasts-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span>{icons[t.type] ?? 'ℹ'}</span>
          {t.msg}
        </div>
      ))}
    </div>
  )
}
