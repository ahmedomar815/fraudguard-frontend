export default function MetricCard({ label, value, detail, tone = 'default' }) {
  return (
    <article className="metric-card">
      <p className="metric-label">{label}</p>
      <p className={`metric-value metric-${tone}`}>{value}</p>
      <p className="metric-detail">{detail}</p>
    </article>
  );
}
