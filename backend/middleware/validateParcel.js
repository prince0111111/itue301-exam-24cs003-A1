module.exports=(req,res,next)=>{
  const {originHubId,destinationCity,weightKg,serviceType}=req.body||{};
  if(typeof originHubId!=='string'||typeof destinationCity!=='string'||!destinationCity.trim()||
    typeof weightKg!=='number'||!Number.isFinite(weightKg)||weightKg<0.1||weightKg>30||
    !['standard','express'].includes(serviceType))
    return res.status(400).json({success:false,message:'Provide valid hub, city, weight (0.1–30 kg), and service type'});
  next();
};
