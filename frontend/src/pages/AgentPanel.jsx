import React,{useState} from 'react';
import {api} from '../api';
import {useAuth} from '../AuthContext';
export default function AgentPanel(){
  const {token,logout}=useAuth();
  const [id,setId]=useState(''),[status,setStatus]=useState('in-transit'),[message,setMessage]=useState('');
  async function update(e){e.preventDefault();try{const p=await api('/parcels/'+encodeURIComponent(id)+'/status',{method:'PATCH',token,body:{status}});setMessage('Updated: '+p.status);}catch(e){if(e.status===401)logout();else setMessage(e.message);}}
  return <section className="form"><h1>Agent Panel</h1><p>Update parcel delivery status in sequence.</p><form onSubmit={update}><label>Tracking ID<input required value={id} onChange={e=>setId(e.target.value)}/></label><label>Next status<select value={status} onChange={e=>setStatus(e.target.value)}>{['in-transit','out-for-delivery','delivered'].map(s=><option key={s}>{s}</option>)}</select></label><button>Update status</button></form><p>{message}</p></section>;
}
