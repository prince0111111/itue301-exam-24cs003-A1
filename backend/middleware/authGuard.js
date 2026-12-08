const jwt=require('jsonwebtoken');
module.exports=(req,res,next)=>{
  try {
    const [scheme,token]= (req.headers.authorization || '').split(' ');
    if(scheme!=='Bearer'||!token) throw new Error('Missing token');
    const {id,role}=jwt.verify(token,process.env.JWT_SECRET);
    req.user={id,role}; next();
  } catch {res.status(401).json({success:false,message:'Invalid or expired token'});}
};
