import React,{createContext,useContext,useState,useCallback} from 'react';
const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [auth,setAuth]=useState(()=>{try{return JSON.parse(sessionStorage.getItem('auth'))||{};}catch{return {};}});
  const login=useCallback(data=>{const next={customer:data.customer,token:data.token,role:data.role};sessionStorage.setItem('auth',JSON.stringify(next));setAuth(next);},[]);
  const logout=useCallback(()=>{sessionStorage.removeItem('auth');setAuth({});},[]);
  return <AuthContext.Provider value={{...auth,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
