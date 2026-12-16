import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import TablePagination from '../components/TablePagination.jsx';
import { getTransactionProviders, getTransactions } from '../services/transactionsService.js';
import { money } from '../utils/formatters.js';

const formatDate = value => new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));
const pageSize = 25;
const transactionStatuses = ['pending', 'completed', 'under_review', 'rejected'];

export default function TransactionsPage() {
  const [query,setQuery]=useState('');
  const [risk,setRisk]=useState('All risk');
  const [provider,setProvider]=useState('All providers');
  const [status,setStatus]=useState('All statuses');
  const [page,setPage]=useState(1);
  const [items,setItems]=useState([]);
  const [totalCount,setTotalCount]=useState(0);
  const [providers,setProviders]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [providerError,setProviderError]=useState('');

  useEffect(()=>{
    let active=true;
    getTransactionProviders()
      .then(result=>{if(active)setProviders(result||[])})
      .catch(requestError=>{if(active)setProviderError(requestError.message)});
    return ()=>{active=false};
  },[]);

  useEffect(()=>{
    let active=true;
    setLoading(true);setError('');
    getTransactions({page,pageSize,search:query,riskLevel:risk,status,provider})
      .then(result=>{if(active){setItems(result.items||[]);setTotalCount(result.totalCount||0)}})
      .catch(requestError=>{if(active){setError(requestError.message);setItems([]);setTotalCount(0)}})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[page,query,risk,status,provider]);

  const updateFilter=(setter,value)=>{setter(value);setPage(1)};
  const clear=()=>{setQuery('');setRisk('All risk');setProvider('All providers');setStatus('All statuses');setPage(1)};

  return <>
    <PageTitle eyebrow="Payment activity" title="Transaction Monitor" description="Search payment activity, compare risk signals, and open a transaction to investigate its details." />
    {error&&<div className="api-error" role="alert">{error}</div>}
    {providerError&&<div className="api-error" role="alert">Provider filters could not be loaded: {providerError}</div>}
    <section className="panel table-panel filters-panel"><div className="filter-row"><input className="control search-control" value={query} onChange={event=>updateFilter(setQuery,event.target.value)} placeholder="Search ID, sender, receiver" aria-label="Search transactions"/><select className="control" value={risk} onChange={event=>updateFilter(setRisk,event.target.value)} aria-label="Filter by risk"><option>All risk</option>{['Low','Medium','High','Critical'].map(value=><option key={value}>{value}</option>)}</select><select className="control" value={provider} onChange={event=>updateFilter(setProvider,event.target.value)} aria-label="Filter by provider"><option>All providers</option>{providers.map(value=><option key={value}>{value}</option>)}</select><select className="control" value={status} onChange={event=>updateFilter(setStatus,event.target.value)} aria-label="Filter by status"><option>All statuses</option>{transactionStatuses.map(value=><option key={value}>{value}</option>)}</select><button className="button button-dark" onClick={clear}>Clear</button></div>
      <div className="table-wrap"><table><thead><tr><th>Transaction ID</th><th>Sender</th><th>Receiver</th><th>Provider</th><th>Amount</th><th>Date</th><th>Score</th><th>Risk</th><th>Status</th><th /></tr></thead><tbody>{items.map(item=><tr key={item.displayCode}><td><Link className="id-link" to={`/transactions/${encodeURIComponent(item.displayCode)}`}>{item.displayCode}</Link></td><td>{item.sender}</td><td>{item.receiver}</td><td>{item.provider}</td><td>{money(item.amount)} {item.currency}</td><td>{formatDate(item.initiatedAt)}</td><td>{item.riskScore??'—'}</td><td><RiskBadge risk={item.riskLevel||'Unassessed'}/></td><td><span className="status-pill">{item.status}</span></td><td><Link to={`/transactions/${encodeURIComponent(item.displayCode)}`} className="text-link">View →</Link></td></tr>)}</tbody></table>{!loading&&items.length===0&&<div className="empty-result">{error?'Transactions could not be loaded.':'No transactions match these filters.'}</div>}</div>
      <TablePagination page={page} pageSize={pageSize} totalCount={totalCount} itemCount={items.length} label="transactions" loading={loading} onPageChange={setPage}/>
    </section>
  </>;
}
