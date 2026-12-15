import { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle.jsx';
import { getReportsSummary } from '../services/reportsService.js';

function MiniChart({ activity = [], valueKey = 'total', color = 'lime', label }) {
  const max=Math.max(1,...activity.map(item=>item[valueKey]||0));
  const points=activity.map((item,index)=>{
    const x=activity.length<2?273:(index/(activity.length-1))*546;
    const y=145-((item[valueKey]||0)/max)*125;
    return `${x},${y}`;
  }).join(' ');
  return <svg className="report-chart" viewBox="0 0 546 150" role="img" aria-label={`${label} from live backend data`}><path className="chart-grid" d="M0 30H546M0 70H546M0 110H546M0 145H546"/>{activity.length>1&&<polyline className={`chart-line chart-${color}`} points={points}/>}</svg>;
}

export default function ReportsPage() {
  const [report,setReport]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    getReportsSummary()
      .then(result=>{if(active)setReport(result)})
      .catch(requestError=>{if(active)setError(requestError.message)})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[]);

  const summary=report?.overview;
  const totalCases=report?.totalCases||0;
  const totalRisk=summary?.riskDistribution?.reduce((sum,item)=>sum+item.count,0)||0;
  const outcomes=[
    ['Confirmed Fraud',report?.confirmedFraudCases||0,'red'],
    ['False Positive',report?.falsePositiveCases||0,'green'],
    ['Under Investigation',report?.underInvestigationCases||0,'orange'],
  ];

  return <>
    <PageTitle eyebrow="Risk intelligence" title="Reports & Analytics" description="Turn transaction and case activity into clear trends for faster, better informed decisions." />
    <div className="demo-note"><span>LIVE API</span> Reporting window: 14 days. Charts use saved transaction and risk records.</div>
    {error&&<div className="api-error" role="alert">{error}</div>}
    <div className="reports-grid"><section className="panel report-chart-panel"><h2>Transaction volume</h2><MiniChart activity={summary?.activity||[]} label="Transaction volume"/></section><section className="panel report-chart-panel"><h2>Suspicious transaction trend</h2><MiniChart activity={summary?.activity||[]} valueKey="suspicious" color="red" label="Suspicious transactions"/></section>
      <section className="panel provider-panel"><h2>Risk distribution</h2>{summary?.riskDistribution?.length?summary.riskDistribution.map(item=><div className="provider-meter" key={item.riskLevel}><div><span>{item.riskLevel}</span><span className="muted-text">{item.count} / {totalRisk?Math.round(item.count/totalRisk*100):0}%</span></div><div className="meter-track"><i className={`meter-${item.riskLevel.toLowerCase()}`} style={{width:`${totalRisk?item.count/totalRisk*100:0}%`}}/></div></div>):<p className="empty-inline">{loading?'Loading risk data…':'No risk assessments are available yet.'}</p>}</section>
      <section className="panel provider-panel"><h2>Fraud case outcomes</h2>{outcomes.map(([name,count,color])=><div className="provider-meter" key={name}><div><span>{name}</span><span className="muted-text">{count}</span></div><div className="meter-track"><i className={`outcome-${color}`} style={{width:`${totalCases?count/totalCases*100:0}%`}}/></div></div>)}{!loading&&totalCases===0&&<p className="empty-inline">No fraud cases are available yet.</p>}</section>
    </div><p className="page-footnote">{loading?'Loading analytics…':`Based on ${summary?.totalTransactions||0} transactions and ${totalCases} fraud cases in the current reporting window.`}</p>
  </>;
}
