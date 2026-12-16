import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import TablePagination from '../components/TablePagination.jsx';
import { getFraudCases } from '../services/fraudCasesService.js';

const formatDate=value=>new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));
const isFinal=status=>['confirmed_fraud','false_positive','closed'].includes(status?.toLowerCase().replaceAll(' ','_'));
const pageSize=25;
const caseStatuses=['open','under_review','awaiting_verification','confirmed_fraud','false_positive'];

export default function FraudCasesPage() {
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('All statuses');
  const [page,setPage]=useState(1);
  const [items,setItems]=useState([]);
  const [totalCount,setTotalCount]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  useEffect(()=>{
    let active=true;setLoading(true);setError('');
    getFraudCases({page,pageSize,search:query,status})
      .then(result=>{if(active){setItems(result.items||[]);setTotalCount(result.totalCount||0)}})
      .catch(requestError=>{if(active){setError(requestError.message);setItems([]);setTotalCount(0)}})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[page,query,status]);

  const statuses=useMemo(()=>[...new Set([...caseStatuses,...items.map(item=>item.status).filter(Boolean)])],[items]);
  const critical=items.filter(item=>item.riskLevel?.toLowerCase()==='critical').length;
  const awaiting=items.filter(item=>item.status?.toLowerCase().includes('await')||item.status?.toLowerCase().includes('pending')).length;
  const confirmed=items.filter(item=>item.status?.toLowerCase().replaceAll(' ','_')==='confirmed_fraud').length;
  const falsePositives=items.filter(item=>item.status?.toLowerCase().replaceAll(' ','_')==='false_positive').length;

  return <>
    <PageTitle eyebrow="Fraud response" title="Investigations" description="Review flagged behavior, follow case outcomes, and move high risk activity toward resolution." />
    {error&&<div className="api-error" role="alert">{error}</div>}
    <section className="metrics-grid case-metrics">{[['Open Cases',items.filter(item=>!isFinal(item.status)).length,'On this page',''],['Critical Cases',critical,'On this page','danger'],['Awaiting Verification',awaiting,'On this page','warning'],['Confirmed Fraud',confirmed,'On this page',''],['False Positives',falsePositives,'On this page','success']].map(([label,value,detail,tone])=><article className="metric-card" key={label}><p className="metric-label">{label}</p><p className="metric-value">{loading?'…':value}</p><p className={`metric-detail ${tone?`text-${tone}`:''}`}>{detail}</p></article>)}</section>
    <section className="panel table-panel"><div className="filter-row"><input className="control search-control" value={query} onChange={event=>{setQuery(event.target.value);setPage(1)}} placeholder="Search case or transaction" aria-label="Search fraud cases"/><select className="control" value={status} onChange={event=>{setStatus(event.target.value);setPage(1)}} aria-label="Filter cases by status"><option>All statuses</option>{statuses.map(value=><option key={value}>{value}</option>)}</select><button className="button button-dark" onClick={()=>{setQuery('');setStatus('All statuses');setPage(1)}}>Clear</button></div><div className="table-wrap"><table><thead><tr><th>Case ID</th><th>Transaction</th><th>User</th><th>Risk</th><th>Score</th><th>Detected</th><th>Status</th><th>Analyst</th><th /></tr></thead><tbody>{items.map(item=><tr key={item.displayCode}><td className="id-link">{item.displayCode}</td><td><Link className="text-link" to={`/transactions/${encodeURIComponent(item.transactionCode)}`}>{item.transactionCode}</Link></td><td>{item.customerName}</td><td><RiskBadge risk={item.riskLevel}/></td><td>{item.riskScore}</td><td>{formatDate(item.detectedAt)}</td><td><span className="status-pill">{item.status}</span></td><td>{item.assignedAnalyst||'Unassigned'}</td><td><Link to={`/transactions/${encodeURIComponent(item.transactionCode)}`} className="text-link">Open →</Link></td></tr>)}</tbody></table>{!loading&&items.length===0&&<div className="empty-result">{error?'Fraud cases could not be loaded.':'No fraud cases are available from the backend yet.'}</div>}</div><TablePagination page={page} pageSize={pageSize} totalCount={totalCount} itemCount={items.length} label="cases" loading={loading} onPageChange={setPage}/></section>
  </>;
}
