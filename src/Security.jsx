import React,{useCallback,useEffect,useState} from 'react';
import {ShieldCheck} from 'lucide-react';
import {supabase} from './shared.jsx';

export async function verifyCode(code){
  const{data,error}=await supabase.auth.mfa.listFactors();
  if(error)throw error;
  const factor=data.totp[0];
  if(!factor)throw Error('No authenticator is set up for this account.');
  const res=await supabase.auth.mfa.challengeAndVerify({factorId:factor.id,code:code.trim()});
  if(res.error)throw res.error;
}

// null = checking, true = code still required, false = go ahead
export function useMfaRequired(userId){
  const[required,setRequired]=useState(null);
  const check=useCallback(async()=>{
    const{data,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    setRequired(!!error||(data.nextLevel==='aal2'&&data.currentLevel!=='aal2'));
  },[]);
  useEffect(()=>{setRequired(null);if(userId)check()},[userId,check]);
  return[required,check];
}

const CodeInput=({value,onChange})=><input inputMode="numeric" autoComplete="one-time-code" maxLength="6" placeholder="6-digit code" value={value} onChange={e=>onChange(e.target.value.replace(/\D/g,''))}/>;

export function MfaChallenge({done,logout}){
  const[code,setCode]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setBusy(true);setMsg('');try{await verifyCode(code);await done()}catch(err){setMsg(err.message)}finally{setBusy(false)}}
  return <div className="loading"><form className="card maintenanceScreen" onSubmit={submit}>
    <ShieldCheck size={36}/><h2>Enter your authenticator code</h2>
    <CodeInput value={code} onChange={setCode}/>
    <button className="primary" disabled={busy||code.length!==6}>{busy?'Checking…':'Verify'}</button>
    <button type="button" onClick={logout}>Logout</button>
    {msg&&<div className="notice">{msg}</div>}
  </form></div>;
}

export function TwoFactor(){
  const[factor,setFactor]=useState(undefined),[setup,setSetup]=useState(null),[code,setCode]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
  const load=useCallback(async()=>{const{data,error}=await supabase.auth.mfa.listFactors();if(error)setMsg(error.message);else setFactor(data.totp[0]||null)},[]);
  useEffect(()=>{load()},[load]);
  async function run(task){setBusy(true);setMsg('');try{await task()}catch(e){setMsg(e.message)}finally{setBusy(false)}}
  const start=()=>run(async()=>{
    const{data:list,error:le}=await supabase.auth.mfa.listFactors();if(le)throw le;
    for(const f of list.all.filter(f=>f.status!=='verified'))await supabase.auth.mfa.unenroll({factorId:f.id});
    const{data,error}=await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:'Terraviva'});if(error)throw error;
    setSetup(data);setCode('');
  });
  const confirm=()=>run(async()=>{
    const{error}=await supabase.auth.mfa.challengeAndVerify({factorId:setup.id,code});if(error)throw error;
    setSetup(null);setCode('');await load();setMsg('Authenticator is now on.');
  });
  const disable=()=>run(async()=>{
    if(!window.confirm('Turn off authenticator protection?'))return;
    const{error}=await supabase.auth.mfa.unenroll({factorId:factor.id});if(error)throw error;
    await supabase.auth.refreshSession();await load();setMsg('Authenticator is now off.');
  });
  if(factor===undefined)return msg?<div className="card"><div className="notice">{msg}</div></div>:null;
  return <div className="card">
    <div className="sectionTitle"><h3><ShieldCheck size={17}/> Authenticator (optional)</h3><span>{factor?'ON':'OFF'}</span></div>
    {factor?<button disabled={busy} onClick={disable}>Turn off</button>
    :setup?<>
      <p>Scan with Google Authenticator or Microsoft Authenticator, then enter the code.</p>
      <img src={setup.totp.qr_code} alt="Authenticator QR code" width="180" height="180" style={{background:'#fff'}}/>
      <p className="muted">Cannot scan? Key: <code style={{wordBreak:'break-all'}}>{setup.totp.secret}</code></p>
      <CodeInput value={code} onChange={setCode}/>
      <button className="primary" disabled={busy||code.length!==6} onClick={confirm}>Confirm</button> <button onClick={()=>setSetup(null)}>Cancel</button>
    </>:<button className="primary" disabled={busy} onClick={start}>Set up authenticator</button>}
    {msg&&<div className="notice">{msg}</div>}
  </div>;
}
