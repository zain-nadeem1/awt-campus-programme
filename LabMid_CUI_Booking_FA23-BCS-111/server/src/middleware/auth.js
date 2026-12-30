import jwt from 'jsonwebtoken';
import { users, publicUser } from '../store.js';
export async function authenticate(req,res,next){
  try { const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):null; if(!token)return res.status(401).json({message:'Authentication required'}); const p=jwt.verify(token,process.env.JWT_SECRET); const u=users.find(x=>x._id===p.sub); if(!u)return res.status(401).json({message:'Invalid account'}); req.user=publicUser(u); next(); }
  catch { return res.status(401).json({message:'Invalid or expired token'}); }
}
export const allow=(...roles)=>(req,res,next)=>{if(!req.user||!roles.includes(req.user.role))return res.status(403).json({message:'You do not have permission'});next();};
