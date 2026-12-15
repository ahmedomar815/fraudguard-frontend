export default function RiskBadge({ risk }) {
  return <span className={`risk-badge risk-${risk?.toLowerCase() || 'low'}`}><i />{risk}</span>;
}
