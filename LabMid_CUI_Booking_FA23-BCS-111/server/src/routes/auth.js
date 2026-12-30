import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users,id,publicUser } from '../store.js';
import { authenticate,allow } from '../middleware/auth.js';
const router=Router();
router.post('/login',async(req,res)=>{const email=String(req.body.email||'').toLowerCase();const u=users.find(x=>x.email===email);if(!u||!(await bcrypt.compare(req.body.password||'',u.passwordHash)))return res.status(401).json({message:'Invalid email or password'});const token=jwt.sign({sub:u._id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'1d'});res.json({token,user:publicUser(u)});});
router.post('/users',authenticate,allow('admin'),async(req,res)=>{const {name,email,password,role}=req.body;if(!name||!email||!password||!['student','staff','admin'].includes(role))return res.status(400).json({message:'name, email, password and a valid role are required'});if(password.length<8)return res.status(400).json({message:'Password must be at least 8 characters'});if(users.some(u=>u.email===String(email).toLowerCase()))return res.status(409).json({message:'Email already exists'});const u={_id:id(),name,email:String(email).toLowerCase(),passwordHash:await bcrypt.hash(password,10),role,createdAt:new Date().toISOString()};users.push(u);res.status(201).json(publicUser(u));});
export default router;
