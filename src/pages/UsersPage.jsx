import { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle.jsx';
import { getCustomers } from '../services/customersService.js';

export default function UsersPage() {
  const [query,setQuery]=useState('');
  const [customers,setCustomers]=useState([]);
  const [totalCount,setTotalCount]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  useEffect(()=>{
    let active=true;setLoading(true);setError('');
    getCustomers({page:1,pageSize:100,search:query})
      .then(result=>{if(active){setCustomers(result.items||[]);setTotalCount(result.totalCount||0)}})
      .catch(requestError=>{if(active){setError(requestError.message);setCustomers([]);setTotalCount(0)}})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[query]);

  return <>
    <PageTitle eyebrow="Customer view" title="Customer Directory" description="Explore wallet profiles and verification status connected to monitored transactions." />
    <div className="demo-note"><span>LIVE API</span> Customer records are loaded from the backend. Sensitive identifiers are not returned.</div>
    {error&&<div className="api-error" role="alert">{error}</div>}
    <section className="panel table-panel"><div className="filter-row"><input className="control search-control" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search customer name, ID, or email" aria-label="Search customers"/><button className="button button-dark" onClick={()=>setQuery('')}>Clear</button><button className="button button-lime" onClick={()=>window.print()}>Export</button></div><div className="table-wrap"><table><thead><tr><th>Customer ID</th><th>Name</th><th>Email</th><th>Wallet providers</th><th>Wallets</th><th>KYC status</th><th>Account status</th></tr></thead><tbody>{customers.map(customer=><tr key={customer.userId}><td className="id-link">{customer.displayCode}</td><td>{customer.fullName}</td><td>{customer.email||'—'}</td><td>{customer.providers.join(', ')||'—'}</td><td>{customer.walletCount}</td><td><span className="status-pill">{customer.kycStatus}</span></td><td><span className="status-pill">{customer.status}</span></td></tr>)}</tbody></table>{!loading&&customers.length===0&&<div className="empty-result">{error?'Customer records could not be loaded.':'No customer records are available from the backend yet.'}</div>}</div><div className="table-footer"><span>{loading?'Loading customers…':`Showing ${customers.length} of ${totalCount} customers`}</span></div></section>
    <p className="page-footnote">National identity numbers and full wallet numbers are not exposed by this API.</p>
  </>;
}
