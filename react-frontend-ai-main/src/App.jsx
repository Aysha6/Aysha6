import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import EmailVerify from './pages/EmailVerify.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import HeartDiseasePredictionForm from './pages/HeartDiseasePredictionForm.jsx';
import PatientHistory from './pages/PatientHistory.jsx';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/ReactToastify.css'

const App = () => {
  return (
    <div>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/email-verify" element={<EmailVerify />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/predication" element={<HeartDiseasePredictionForm />} />
        <Route path="/patient-history" element={<PatientHistory />} />
        <Route path="*" element={<div>Page not found</div>} />
      </Routes>
    </div>
  );
};

export default App;
