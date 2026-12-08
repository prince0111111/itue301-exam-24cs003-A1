import React,{useState,useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../api';
import {useAuth} from '../AuthContext';
import ParcelCard from '../components/ParcelCard';
export default function MyParcelsPage(){
  const {token,logout}=useAuth(),navigate=useNavigate();
  const [parcels,setParcels]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[filter,setFilter]=useState('All');
  useEffect(()=>{
    let active=true;
    api('/parcels/my',{token}).then(data=>{if(active)setParcels(data);}).catch(e=>{if(!active)return;if(e.status===401){logout();navigate('/');}else setError('Unable to load your parcels. Please try again.');}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[token,logout,navigate]);
  async function cancel(id){try{const updated=await api('/parcels/'+id+'/cancel',{method:'PATCH',token});setParcels(previous=>previous.map(p=>p.trackingId===id?updated:p));}catch(e){if(e.status===401){logout();navigate('/');}else setError(e.message);}}
  const visible=parcels.filter(p=>filter==='All'||p.status===filter);
  return <section><div className="line"><h1>My parcels</h1><select aria-label="Status filter" value={filter} onChange={e=>setFilter(e.target.value)}>{['All','booked','in-transit','out-for-delivery','delivered','cancelled'].map(s=><option key={s}>{s}</option>)}</select></div>{loading?<p>Loading your parcels…</p>:<><p role="alert">{error}</p><div className="grid">{visible.map(p=><ParcelCard key={p.trackingId} {...p} onCancel={cancel}/>)}</div>{!visible.length&&!error&&<p>No matching parcels.</p>}</>}</section>;
}
