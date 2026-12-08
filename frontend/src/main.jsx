import React,{lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {AuthProvider} from './AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './style.css';
const AgentPanel=lazy(()=>import('./pages/AgentPanel'));
function App(){return <BrowserRouter><AuthProvider><NavBar/><main><Routes><Route path="/" element={<LoginPage/>}/><Route path="/book" element={<ProtectedRoute><BookParcelPage/></ProtectedRoute>}/><Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage/></ProtectedRoute>}/><Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<p>Loading agent tools…</p>}><AgentPanel/></Suspense></ProtectedRoute>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></main></AuthProvider></BrowserRouter>}
createRoot(document.getElementById('root')).render(<App/>);
