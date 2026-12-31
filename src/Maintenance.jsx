import React,{useCallback,useEffect,useState} from 'react';
import {Wrench,Download,WifiOff} from 'lucide-react';
import {supabase} from './shared.jsx';

export function useMaintenance(userId){
  const[state,setState]=useState(null);
  const load=useCallback(async()=>{
    const{data,error}=await supabase.from('app_settings').select('maintenance,message').eq('id',1).single();
    // A failed read keeps the last known state; before the first success the portal stays open.
    setState(old=>error?(old||{maintenance:false,message:''}):data);
  },[]);
  useEffect(()=>{
    if(!userId){setState(null);return}
    load();
    const ch=supabase.channel('app-settings').on('postgres_changes',{event:'*',schema:'public',table:'app_settings'},load).subscribe();
    const timer=setInterval(load,60000);
    return()=>{clearInterval(timer);supabase.removeChannel(ch)};
  },[userId,load]);
  return[state,load];
}

export function MaintenanceScreen({message,retry,logout}){
  return <div className="loading"><div className="card maintenanceScreen">
    <Wrench size={36}/><h2>Portal under maintenance</h2>
    <p>{message||'We are improving the portal. Please try again shortly.'}</p>
    <button className="primary" onClick={retry}>Check again</button> <button onClick={logout}>Logout</button>
  </div></div>;
}

export function MaintenanceControl({state,reload}){
  const[message,setMessage]=useState(state.message),[busy,setBusy]=useState(false);
  const on=state.maintenance;
  async function save(){
    if(!on&&!window.confirm('Turn on maintenance mode? All non-admin staff will be locked out of the portal.'))return;
    setBusy(true);
    const{data,error}=await supabase.from('app_settings').update({maintenance:!on,message:message.trim(),updated_at:new Date().toISOString()}).eq('id',1).select();
    setBusy(false);
    if(error||!data?.length)alert(error?.message||'Not saved. Check your admin permission.');
    reload();
  }
  return <div className="card">
    <div className="sectionTitle"><h3><Wrench size={17}/> Maintenance mode</h3><span>{on?'ON':'OFF'}</span></div>
    <textarea rows="2" maxLength="300" disabled={on} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Message to staff, e.g. Back at 14:00"/>
    <button className="primary" disabled={busy} onClick={save}>{busy?'Saving…':on?'Turn off maintenance':'Turn on maintenance'}</button>
  </div>;
}

export function OfflineBanner(){
  const[online,setOnline]=useState(navigator.onLine);
  useEffect(()=>{const u=()=>setOnline(navigator.onLine);window.addEventListener('online',u);window.addEventListener('offline',u);return()=>{window.removeEventListener('online',u);window.removeEventListener('offline',u)}},[]);
  return online?null:<div className="statusBanner"><WifiOff size={16}/> No internet connection. Changes will not be saved.</div>;
}

export function ExportStaff({staff}){
  function download(){
    const keys=['staff_id','full_name','official_email','department','system_role','account_status'];
    // Prefix formula characters so spreadsheet apps treat cells as text.
    const cell=v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';
    const csv=[keys,...staff.map(s=>keys.map(k=>s[k]))].map(r=>r.map(cell).join(',')).join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));
    a.download='terraviva-staff.csv';a.click();URL.revokeObjectURL(a.href);
  }
  return <button onClick={download} disabled={!staff.length}><Download size={15}/> Export staff (CSV)</button>;
}
