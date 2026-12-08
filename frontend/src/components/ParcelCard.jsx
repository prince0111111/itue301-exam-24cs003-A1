import React from 'react';
const colors={booked:'#2563eb','in-transit':'#d97706','out-for-delivery':'#7c3aed',delivered:'#15803d',cancelled:'#64748b'};
export default function ParcelCard({trackingId,destinationCity,weightKg,serviceType,status,charge,onCancel}){
  return <article className="parcel"><div className="line"><span className="badge" style={{background:colors[status]}}>{status}</span>{serviceType==='express'&&<strong className="express">EXPRESS</strong>}</div><h3>{destinationCity}</h3><p className="tracking">{trackingId}</p><p>Weight: {weightKg} kg · Service: {serviceType}</p><h3>₹{charge}</h3>{status==='booked'&&<button className="danger" onClick={()=>onCancel(trackingId)}>Cancel</button>}</article>;
}
