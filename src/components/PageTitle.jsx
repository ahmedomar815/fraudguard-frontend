export default function PageTitle({ title, description, actions, eyebrow = 'FraudGuard workspace' }) {
  return <div className="page-title-row"><div className="page-heading-copy"><span className="page-eyebrow"><i aria-hidden="true" />{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>;
}
