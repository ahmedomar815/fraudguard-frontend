import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MetricCard from '../components/MetricCard.jsx';
import PageTitle from '../components/PageTitle.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import { getDashboardSummary, getRecentTransactions } from '../services/dashboardService.js';
import { money } from '../utils/formatters.js';
import { useAuth } from '../context/AuthContext.jsx';

function TrendChart({ activity = [] }) {
  const points = activity.map((point, index) => {
    const x = activity.length < 2 ? 338 : 4 + (index / (activity.length - 1)) * 672;
    const max = Math.max(1, ...activity.map(item => item.total));
    const y = 156 - (point.total / max) * 126;
    return [x, y];
  });
  const line = points.map(([x,y])=>`${x},${y}`).join(' ');
  const area = points.length ? `${line} 676,156 4,156` : '';
  const dateText = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric'}) : '';
  return <svg className="trend-chart" viewBox="0 0 680 180" role="img" aria-label="Transaction activity from the connected backend"><path className="chart-grid" d="M4 24H676M4 68H676M4 112H676M4 156H676"/>{points.length>1&&<><polygon className="chart-area" points={area}/><polyline className="chart-line" points={line}/></>}<text x="4" y="174">{dateText(activity[0]?.date)}</text><text x="640" y="174">{dateText(activity.at(-1)?.date)}</text></svg>;
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));
}

export default function DashboardPage() {
  const { hasPermission } = useAuth();
  const canReadTransactions = hasPermission('transactions.read');
  const canReadCases = hasPermission('fraud-cases.read');
  const [summary,setSummary]=useState(null);
  const [transactions,setTransactions]=useState([]);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    let active=true;
    Promise.all([getDashboardSummary(),canReadTransactions ? getRecentTransactions(30) : Promise.resolve({items:[]})])
      .then(([summaryResponse,transactionResponse])=>{
        if(!active)return;
        setSummary(summaryResponse);
        setTransactions(transactionResponse.items||[]);
      })
      .catch(requestError=>{if(active)setError(requestError.message)})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[canReadTransactions]);

  const suspicious = useMemo(()=>transactions.filter(item=>['critical','high'].includes(item.riskLevel?.toLowerCase())).slice(0,3),[transactions]);
  const riskTotal = summary?.riskDistribution?.reduce((total,item)=>total+item.count,0)||0;

  return <>
    <PageTitle eyebrow="Live operations" title="Risk Overview" description="Catch unusual activity early. Track transaction patterns, rising risk, and cases that need attention." />
    <div className="demo-note"><span>LIVE API</span> Dashboard values are loaded from the FraudGuard backend.</div>
    {error&&<div className="api-error" role="alert">{error}</div>}
    <section className="metrics-grid overview-metrics" aria-label="Transaction summary">
      <MetricCard label="Total Transactions" value={loading?'…':(summary?.totalTransactions??0).toLocaleString()} detail="In the recent reporting period" />
      <MetricCard label="Suspicious Transactions" value={loading?'…':(summary?.suspiciousTransactions??0).toLocaleString()} detail="High and critical risk" tone="danger" />
      <MetricCard label="Pending Review" value={loading?'…':(summary?.pendingReview??0).toLocaleString()} detail="Open fraud cases" tone="warning" />
      <MetricCard label="Confirmed Fraud" value={loading?'…':(summary?.confirmedFraud??0).toLocaleString()} detail="Confirmed cases" />
    </section>
    <section className="overview-chart-grid">
      <article className="panel chart-panel"><div className="panel-heading"><h2>Transaction activity</h2><div className="chart-legend"><span className="selected">Transactions</span><span>Backend data</span></div></div><TrendChart activity={summary?.activity}/></article>
      <article className="panel risk-distribution"><h2>Risk distribution</h2>{summary?.riskDistribution?.length?summary.riskDistribution.map(item=><div className="risk-meter" key={item.riskLevel}><div><RiskBadge risk={item.riskLevel}/><span>{item.count.toLocaleString()} · {riskTotal?Math.round(item.count/riskTotal*100):0}%</span></div><div className="meter-track"><i className={`meter-${item.riskLevel.toLowerCase()}`} style={{width:`${riskTotal?item.count/riskTotal*100:0}%`}}/></div></div>):<p className="empty-inline">Risk distribution will appear after transactions are assessed.</p>}</article>
    </section>
    {canReadTransactions ? <>
      <section className="panel activity-panel"><div className="section-heading"><h2>Suspicious activity</h2>{canReadCases&&<Link to="/cases" className="text-link">View cases →</Link>}</div>{suspicious.length?<div className="activity-list">{suspicious.map(item=><div className="activity-row" key={item.displayCode}><Link to={`/transactions/${encodeURIComponent(item.displayCode)}`} className="id-link">{item.displayCode}</Link><RiskBadge risk={item.riskLevel}/><span className="activity-reason">{item.deviceId?'New device flagged':'Flagged by risk assessment'}</span><strong>{money(item.amount)}</strong><span className="status-pill">{item.status}</span></div>)}</div>:<p className="empty-inline">{loading?'Loading transactions…':'No high or critical risk transactions found.'}</p>}</section>
      <section className="panel table-panel"><div className="section-heading"><h2>Recent transactions</h2><Link to="/transactions" className="text-link">See all →</Link></div><div className="table-wrap"><table><thead><tr><th>Transaction ID</th><th>Sender</th><th>Receiver</th><th>Provider</th><th>Amount</th><th>Date</th><th>Score</th><th>Risk</th><th>Status</th><th /></tr></thead><tbody>{transactions.slice(0,6).map(item=><tr key={item.displayCode}><td><Link className="id-link" to={`/transactions/${encodeURIComponent(item.displayCode)}`}>{item.displayCode}</Link></td><td>{item.sender}</td><td>{item.receiver}</td><td>{item.provider}</td><td>{money(item.amount)} {item.currency}</td><td>{formatDate(item.initiatedAt)}</td><td>{item.riskScore??'—'}</td><td><RiskBadge risk={item.riskLevel||'Unassessed'}/></td><td><span className="status-pill">{item.status}</span></td><td><Link to={`/transactions/${encodeURIComponent(item.displayCode)}`} className="text-link">View →</Link></td></tr>)}</tbody></table>{!loading&&transactions.length===0&&<div className="empty-result">No transactions are available from the backend yet.</div>}</div></section>
    </> : <section className="panel activity-panel"><h2>Transaction details are restricted</h2><p className="empty-inline">Your role can view overview statistics, but needs the transactions.read permission to see transaction records.</p></section>}
  </>;
}
