require('dotenv').config();
const express=require('express'), mongoose=require('mongoose'), bcrypt=require('bcrypt'), jwt=require('jsonwebtoken'), NodeCache=require('node-cache');
const {randomUUID}=require('crypto');
const Customer=require('./models/Customer'), Hub=require('./models/Hub'), Parcel=require('./models/Parcel');
const auth=require('./middleware/authGuard'), authorize=require('./middleware/authorize'), validate=require('./middleware/validateParcel');
const events=require('./events/parcelEvents');
require('./listeners/notificationListener');
const app=express(), router=express.Router(), cache=new NodeCache({stdTTL:60});
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const fail=(res,status,message)=>res.status(status).json({success:false,message});
const FLOW=['booked','in-transit','out-for-delivery','delivered'];
app.use(require('./middleware/requestLogger'));
app.use(require('cors')({exposedHeaders:['X-Cache']}));
app.use(express.json());

router.post('/auth/register',wrap(async(req,res)=>{
  const {name,email,password,phone}=req.body||{};
  if(typeof name!=='string'||!name.trim()||typeof email!=='string'||typeof password!=='string'||password.length<6)
    return fail(res,400,'Name, email and password (at least 6 characters) required');
  const customer=await Customer.create({name,email,password:await bcrypt.hash(password,10),phone,role:'customer'});
  res.status(201).json({success:true,customer:{id:customer.id,name:customer.name,email:customer.email,role:customer.role}});
}));
router.post('/auth/login',wrap(async(req,res)=>{
  const {email,password}=req.body||{};
  if(typeof email!=='string'||typeof password!=='string') return fail(res,400,'Email and password required');
  const c=await Customer.findOne({email:email.trim().toLowerCase()}).select('+password');
  if(!c||!await bcrypt.compare(password,c.password)) return fail(res,401,'Invalid credentials');
  const customer={id:c.id,name:c.name,email:c.email,role:c.role};
  const token=jwt.sign({id:c.id,role:c.role},process.env.JWT_SECRET,{expiresIn:'1h'});
  res.json({success:true,customer,token,role:c.role});
}));
router.get('/hubs',wrap(async(req,res)=>{
  const saved=cache.get('hubs:all');
  if(saved!==undefined) return res.set('X-Cache','HIT').json(saved);
  const hubs=await Hub.find().lean();
  cache.set('hubs:all',hubs);
  res.set('X-Cache','MISS').json(hubs);
}));
router.patch('/hubs/:id',auth,authorize('agent'),wrap(async(req,res)=>{
  const hub=await Hub.findById(req.params.id);
  if(!hub) return fail(res,404,'Hub not found');
  hub.isOperational=!hub.isOperational;
  await hub.save(); cache.del('hubs:all');
  res.json(hub);
}));
router.post('/parcels',auth,authorize('customer'),validate,wrap(async(req,res)=>{
  const {originHubId,destinationCity,weightKg,serviceType}=req.body;
  const hub=await Hub.findById(originHubId);
  if(!hub||!hub.isOperational) return fail(res,400,'Origin hub unavailable');
  const customer=await Customer.findById(req.user.id);
  if(!customer) return fail(res,401,'Customer not found');
  const charge=Math.round((50+20*weightKg)*(serviceType==='express'?1.5:1));
  const parcel=await Parcel.create({trackingId:'SP'+randomUUID().replace(/-/g,'').toUpperCase(),customerId:req.user.id,originHubId,destinationCity,weightKg,serviceType,charge});
  res.status(201).json(parcel);
  events.emit('parcel-booked',{trackingId:parcel.trackingId,destinationCity,email:customer.email});
}));
router.get('/parcels/my',auth,authorize('customer'),wrap(async(req,res)=>{
  res.json(await Parcel.find({customerId:req.user.id}).sort({createdAt:-1}).populate('originHubId','name city'));
}));
router.patch('/parcels/:id/cancel',auth,authorize('customer'),wrap(async(req,res)=>{
  const parcel=await Parcel.findOne({trackingId:req.params.id});
  // Accept either public tracking ID or database ID.
  const p=parcel || (mongoose.isValidObjectId(req.params.id)?await Parcel.findById(req.params.id):null);
  if(!p) return fail(res,404,'Parcel not found');
  if(String(p.customerId)!==req.user.id) return fail(res,403,'Not your parcel');
  if(p.status!=='booked') return fail(res,400,'Only booked parcels can be cancelled');
  const updated=await Parcel.findOneAndUpdate({_id:p.id,status:'booked'},{$set:{status:'cancelled'}},{new:true,runValidators:true}).populate('originHubId','name city');
  if(!updated) return fail(res,409,'Status changed; retry');
  res.json(updated);
}));
router.patch('/parcels/:id/status',auth,authorize('agent'),wrap(async(req,res)=>{
  const p=await Parcel.findOne({trackingId:req.params.id}) || (mongoose.isValidObjectId(req.params.id)?await Parcel.findById(req.params.id):null);
  if(!p) return fail(res,404,'Parcel not found');
  const i=FLOW.indexOf(p.status);
  const nextStatus=req.body?.status;
  if(i<0||i>=FLOW.length-1||nextStatus!==FLOW[i+1]) return fail(res,400,'Only the next status is permitted');
  const updated=await Parcel.findOneAndUpdate({_id:p.id,status:p.status},{$set:{status:nextStatus}},{new:true,runValidators:true});
  if(!updated) return fail(res,409,'Status changed; retry');
  res.json(updated);
}));
app.use('/api/v1',router);
app.use(require('./middleware/notFound'));
app.use(require('./middleware/errorHandler'));
async function start(){
  if(!process.env.MONGO_URI||!process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Customer.init(),Parcel.init(),Hub.init()]);
  app.listen(process.env.PORT||5000,()=>console.log('SwiftParcel API running'));
}
start().catch(e=>{console.error(e.message);process.exit(1)});
