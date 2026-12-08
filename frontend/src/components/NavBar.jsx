import React from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../AuthContext';
export default function NavBar(){
  const {token,role,customer,logout}=useAuth(),navigate=useNavigate();
  return <nav><Link className="brand" to="/">SwiftParcel</Link>{token?<><span>{customer?.name}</span>{role==='agent'?<Link to="/agent">Agent Panel</Link>:<><Link to="/book">Book Parcel</Link><Link to="/my-parcels">My Parcels</Link></>}<button onClick={()=>{logout();navigate('/');}}>Logout</button></>:<Link to="/">Login</Link>}</nav>;
}
