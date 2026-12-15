import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import { getTransactions } from '../services/transactionsService.js';
import { money } from '../utils/formatters.js';

const formatDate = value => new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));

export default function TransactionsPage() {
  const [query,setQuery]=useState('');
  const [risk,setRisk]=useState('All risk');
  const [provider,setProvider]=useState('All providers');
  const [status,setStatus]=useState('All statuses');
  const [items,setItems]=useState([]);
  const [totalCount,setTotalCount]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  useEffect(()=>{
    let active=true;
    setLoading(true);setError('');
    getTransactions({page:1,pageSize:100,search:query,riskLevel:risk,status})
      .then(result=>{if(active){setItems(result.items||[]);setTotalCount(result.totalCount||0)}})
      .catch(requestError=>{if(active){setError(requestError.message);setItems([]);setTotalCount(0)}})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[query,risk,status]);

  const providers=useMemo(()=>[...new Set(items.map(item=>item.provider).filter(Boolean))],[items]);
  const visible=provider==='All providers'?items:items.filter(item=>item.provider===provider);
  const clear=()=>{setQuery('');setRisk('All risk');setProvider('All providers');setStatus('All statuses')};

  return <>
    <PageTitle eyebrow="Payment activity" title="Transaction Monitor" description="Search payment activity, compare risk signals, and open a transaction to investigate its details." />
    <div className="demo-note"><span>LIVE API</span> Transaction records are loaded from the backend.</div>
    {error&&<div className="api-error" role="alert">{error}</div>}
    <section className="panel table-panel filters-panel"><div className="filter-row"><input className="control search-control" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search ID, sender, receiver" aria-label="Search transactions"/><select className="control" value={risk} onChange={event=>setRisk(event.target.value)} aria-label="Filter by risk"><option>All risk</option>{['Low','Medium','High','Critical'].map(value=><option key={value}>{value}</option>)}</select><select className="control" value={provider} onChange={event=>setProvider(event.target.value)} aria-label="Filter by provider"><option>All providers</option>{providers.map(value=><option key={value}>{value}</option>)}</select><select className="control" value={status} onChange={event=>setStatus(event.target.value)} aria-label="Filter by status"><option>All statuses</option>{[...new Set(items.map(item=>item.status))].map(value=><option key={value}>{value}</option>)}</select><button className="button button-dark" onClick={clear}>Clear</button></div>
      <div className="table-wrap"><table><thead><tr><th>Transaction ID</th><th>Sender</th><th>Receiver</th><th>Provider</th><th>Amount</th><th>Date</th><th>Score</th><th>Risk</th><th>Status</th><th /></tr></thead><tbody>{visible.map(item=><tr key={item.displayCode}><td><Link className="id-link" to={`/transactions/${encodeURIComponent(item.displayCode)}`}>{item.displayCode}</Link></td><td>{item.sender}</td><td>{item.receiver}</td><td>{item.provider}</td><td>{money(item.amount)} {item.currency}</td><td>{formatDate(item.initiatedAt)}</td><td>{item.riskScore??'—'}</td><td><RiskBadge risk={item.riskLevel||'Unassessed'}/></td><td><span className="status-pill">{item.status}</span></td><td><Link to={`/transactions/${encodeURIComponent(item.displayCode)}`} className="text-link">View →</Link></td></tr>)}</tbody></table>{!loading&&visible.length===0&&<div className="empty-result">{error?'Transactions could not be loaded.':'No transactions match these filters.'}</div>}</div>
      <div className="table-footer"><span>{loading?'Loading transactions…':`Showing ${visible.length} of ${totalCount} transactions`}</span><div><button className="pager-button" disabled>←</button><span>Page 1</span><button className="pager-button" disabled>→</button></div></div>
    </section>
  </>;
}
