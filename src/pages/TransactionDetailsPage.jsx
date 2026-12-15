import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageTitle from '../components/PageTitle.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import { getTransaction } from '../services/transactionsService.js';
import { money } from '../utils/formatters.js';

export default function TransactionDetailsPage() {
  const { transactionId } = useParams();
  const [transaction,setTransaction]=useState(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    let active=true;
    setLoading(true);setError('');setTransaction(null);
    getTransaction(transactionId)
      .then(result=>{if(active)setTransaction(result)})
      .catch(requestError=>{if(active)setError(requestError.message)})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[transactionId]);

  if(loading)return <p className="empty-inline">Loading transaction from backend…</p>;
  if(error||!transaction)return <><Link className="back-link" to="/transactions">← Back to Transactions</Link><div className="api-error" role="alert">{error||'Transaction not found.'}</div></>;

  const date=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(transaction.initiatedAt));
  const risk=transaction.riskLevel||'Unassessed';
  const score=transaction.riskScore;
  return <>
    <Link className="back-link" to="/transactions">← Back to Transactions</Link>
    <div className="demo-note"><span>LIVE API</span> Transaction details are loaded from the backend.</div>
    <div className="detail-heading"><h1>{transaction.displayCode}</h1><RiskBadge risk={risk}/><span className="status-pill">{transaction.status}</span><span className="muted-text">{date}</span></div>
    <div className="detail-grid"><div className="detail-main">
      <section className="panel detail-card"><h2>Summary</h2><strong className="detail-amount">{money(transaction.amount)} {transaction.currency}</strong><div className="detail-facts"><div><span>Sender</span><strong className="lime-text">{transaction.sender}</strong></div><div><span>Receiver</span><strong>{transaction.receiver}</strong></div><div><span>Provider</span><strong>{transaction.provider}</strong></div><div><span>Type</span><strong>Wallet transaction</strong></div></div></section>
      <section className="panel detail-card"><h2>Risk analysis</h2>{score==null?<p className="empty-inline">No risk assessment has been saved for this transaction.</p>:<><div className="score-line"><strong className={`score-${risk.toLowerCase()}`}>{score}</strong><span>/ 100</span><RiskBadge risk={risk}/></div><div className="score-track"><i style={{width:`${score}%`}} className={`score-fill-${risk.toLowerCase()}`}/></div></>}<p className="field-caption">Assessment details</p><ul className="risk-indicators"><li>Risk level: {risk}</li><li>Device: {transaction.deviceId||'Not recorded'}</li><li>Transaction status: {transaction.status}</li></ul><p className="muted-text">Risk assessments are statistical signals; final review actions should be recorded through an authorized backend endpoint.</p></section>
    </div><aside className="detail-aside"><section className="panel detail-card"><h2>Transaction timeline</h2><ol className="timeline"><li>Transaction initiated<small>{date}</small></li>{transaction.receivedAt&&<li>Received by FraudGuard<small>{new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(transaction.receivedAt))}</small></li>}{score!=null&&<li>Risk assessment completed: {risk}<small>Score {score} / 100</small></li>}</ol></section><section className="panel detail-card"><h2>Backend connection</h2><p className="muted-text">This view is read-only until case review actions are exposed by the API.</p></section></aside></div>
  </>;
}
