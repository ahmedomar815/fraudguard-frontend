import { useState } from 'react';
import PageTitle from '../components/PageTitle.jsx';

export default function SettingsPage() {
  const [tab,setTab]=useState('Profile');
  const [saved,setSaved]=useState(false);
  const [toggles,setToggles]=useState({critical:true,high:true,cases:true,verification:false,system:false});
  const flip=key=>setToggles(current=>({...current,[key]:!current[key]}));
  return <>
    <PageTitle eyebrow="Your workspace" title="Workspace Settings" description="Shape your profile, tune alert preferences, and review account security options." />
    <div className="settings-tabs" role="tablist" aria-label="Settings sections">{['Profile','Notifications','Security'].map(name=><button role="tab" aria-selected={tab===name} className={tab===name?'selected':''} key={name} onClick={()=>{setTab(name);setSaved(false)}}>{name}</button>)}</div>
    <div className="settings-grid">{tab==='Profile'?<section className="panel settings-card"><h2>Profile</h2><label>Name<input className="control" defaultValue="Nour Hassan"/></label><label>Email<input className="control" defaultValue="analyst@fraudguard.eg" type="email"/></label><label>Role<input className="control" defaultValue="Fraud Analyst"/></label><button className="button button-lime" onClick={()=>setSaved(true)}>Save changes</button>{saved&&<p className="inline-notice" role="status">Profile settings saved for this demo.</p>}</section>:tab==='Notifications'?<section className="panel settings-card notification-settings"><h2>Notification preferences</h2>{[['critical','Critical risk alerts'],['high','High risk alerts'],['cases','New fraud cases'],['verification','Verification updates'],['system','System notifications']].map(([key,label])=><label className="toggle-row" key={key}>{label}<button type="button" role="switch" aria-checked={toggles[key]} className={`toggle ${toggles[key]?'on':''}`} onClick={()=>flip(key)}><i/></button></label>)}</section>:<section className="panel settings-card"><h2>Security</h2><p className="muted-text">Security controls will connect to your authentication service.</p><label className="toggle-row">Two-factor authentication <button type="button" role="switch" aria-checked={false} className="toggle" onClick={()=>setSaved(true)}><i/></button></label>{saved&&<p className="inline-notice">Connect the backend to manage sign-in security.</p>}</section>}</div>
  </>;
}
