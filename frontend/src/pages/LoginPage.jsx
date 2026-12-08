import React,{useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../api';
import {useAuth} from '../AuthContext';
export default function LoginPage(){
  const [register,setRegister]=useState(false),[form,setForm]=useState({name:'',email:'',password:'',phone:''}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const {login}=useAuth(),navigate=useNavigate();
  const field=(key,type='text',required=true)=><label>{key}<input type={type} required={required} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>;
  async function submit(e){e.preventDefault();setBusy(true);setMessage('');try{
    if(register){await api('/auth/register',{method:'POST',body:form});setRegister(false);setMessage('Registration successful. Please log in.');}
    else {const data=await api('/auth/login',{method:'POST',body:{email:form.email,password:form.password}});login(data);navigate(data.role==='agent'?'/agent':'/book');}
  }catch(e){setMessage(e.message);}finally{setBusy(false);}}
  return <section className="form"><h1>{register?'Create account':'Welcome to SwiftParcel'}</h1><form onSubmit={submit}>{register&&field('name')}{field('email','email')}{field('password','password')}{register&&field('phone','tel',false)}<button disabled={busy}>{busy?'Please wait…':register?'Register':'Login'}</button></form><p>{message}</p><button className="secondary" onClick={()=>{setRegister(!register);setMessage('');}}>{register?'Already registered? Login':'New customer? Register'}</button></section>;
}
