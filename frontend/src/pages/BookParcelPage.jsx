import React,{useState,useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../api';
import {useAuth} from '../AuthContext';
export default function BookParcelPage(){
  const {token,logout}=useAuth(),navigate=useNavigate();
  const [hubs,setHubs]=useState([]),[hub,setHub]=useState(''),[city,setCity]=useState(''),[weight,setWeight]=useState(''),[service,setService]=useState('standard'),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const estimate=Math.round((50+20*Number(weight))*(service==='express'?1.5:1));
  useEffect(()=>{api('/hubs').then(setHubs).catch(e=>setMessage(e.message)).finally(()=>setLoading(false));},[]);
  async function book(e){e.preventDefault();setBusy(true);setMessage('');try{
    const p=await api('/parcels',{method:'POST',token,body:{originHubId:hub,destinationCity:city,weightKg:Number(weight),serviceType:service}});
    setMessage('Booked! Tracking ID: '+p.trackingId);
  }catch(e){if(e.status===401){logout();navigate('/');}else setMessage(e.message);}finally{setBusy(false);}}
  return <section className="form"><h1>Book a parcel</h1>{loading?<p>Loading hubs…</p>:<form onSubmit={book}><label>Origin hub<select required value={hub} onChange={e=>setHub(e.target.value)}><option value="">Select a hub</option>{hubs.map(h=><option key={h._id} value={h._id} disabled={!h.isOperational}>{h.name} — {h.city}{!h.isOperational?' (closed)':''}</option>)}</select></label><label>Destination city<input required value={city} onChange={e=>setCity(e.target.value)}/></label><label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={weight} onChange={e=>setWeight(e.target.value)}/></label><label>Service type<select value={service} onChange={e=>setService(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label><h3>Estimated charge: ₹{estimate}</h3><button disabled={busy}>{busy?'Booking…':'Book parcel'}</button></form>}<p className="tracking">{message}</p></section>;
}
