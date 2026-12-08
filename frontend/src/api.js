const BASE=import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export async function api(path,{token,method='GET',body}={}){
  const response=await fetch(BASE+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json();
  if(!response.ok){const error=new Error(data.message||'Request failed');error.status=response.status;throw error;}
  return data;
}
