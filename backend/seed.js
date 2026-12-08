require('dotenv').config();
const mongoose=require('mongoose'), Hub=require('./models/Hub');
(async()=>{
  await mongoose.connect(process.env.MONGO_URI);
  for(const hub of [
    {name:'Anand Central',city:'Anand',pincode:'388001',isOperational:true},
    {name:'Vadodara Express',city:'Vadodara',pincode:'390001',isOperational:true},
    {name:'Bharuch Depot',city:'Bharuch',pincode:'392001',isOperational:false}
  ]) await Hub.updateOne({name:hub.name},{$setOnInsert:hub},{upsert:true,runValidators:true});
  console.log('3 hubs seeded');
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>mongoose.disconnect());
