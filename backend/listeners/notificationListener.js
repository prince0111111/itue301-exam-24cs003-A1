const events=require('../events/parcelEvents');
events.on('parcel-booked',async ({trackingId,destinationCity,email})=>{
  try {
    console.log('[NOTIFY] start',new Date().toISOString(),trackingId,email,destinationCity);
    await new Promise(resolve=>setTimeout(resolve,2000));
    console.log('[NOTIFY] done',new Date().toISOString(),trackingId);
  } catch(err){console.error('[NOTIFY] error',err.message);}
});
