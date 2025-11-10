import React, { useState, useContext, useEffect } from "react";
import { assets } from '../assets/assets';
import { AppContent } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './HeartDisease.css'
import { backendUrl } from '../config/config';

const HeartDiseasePredictionForm = () => {
  const { userData } = useContext(AppContent);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    sex: "",
    cp: "",
    trestbps: "",
    chol: "",
    fbs: "",
    restecg: "",
    thalach: "",
    exang: "",
    oldpeak: "",
    slope: "",
    ca: "",
    thal: "",
  });

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  
  useEffect(() => {
    if (result && showPopup) {
      // Remove the auto-redirect timer
      const timer = setTimeout(() => {
        setShowPopup(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [result, showPopup]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log("Checking userData:", userData);
    
    if (!userData || !userData.name) {
      console.log("User not logged in, redirecting to login");
      navigate('/login');
      return;
    }

    setLoading(true);
    const input_data = Object.values(formData).slice(2).map((value) => parseFloat(value));
    
    try {
      const response = await axios.post(`${backendUrl}/api/patient/predict`, {
        name: formData.name,
        email: formData.email,
        userId: userData.userId,
        input_data: input_data
      });

      console.log('API Response:', response.data.data.predictionResult ,"||", response.data.message);

      if (!response.data.success) {
        setResult(response.data.message);
      } else {
        setResult(response.data.data.predictionResult || response.data.message);
        try {
          const historyResponse = await axios.get(
            `${backendUrl}/api/patient/user/${userData.userId}`
          );
          console.log('History Response:', historyResponse.data);
          if (historyResponse.data.success) {
            setShowPopup(true);
          }
        } catch (historyError) {
          console.error('Error fetching history:', historyError);
        }
      }
    } catch (error) {
      console.error('Prediction Error:', error);
      setResult(error.response?.data?.message || "Error making prediction. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const PopupContent = () => (
    <div className="relative bg-white rounded-2xl shadow-xl p-8 max-w-md mx-4 animate-fade-in">
      <h3 className='text-2xl font-bold text-gray-800 mb-4'>Prediction Result</h3>
      <div className='text-lg text-gray-700 mb-4'>
        <p className='font-medium mb-4'>{result}</p>
        <div className='mt-4 p-4 bg-gray-50 rounded-lg'>
          <h4 className='font-medium mb-2'>Patient Information</h4>
          <div className='grid grid-cols-2 gap-2 text-sm'>
            <p><span className='text-gray-600'>Name:</span> {formData.name}</p>
            <p><span className='text-gray-600'>Age:</span> {formData.age}</p>
            <p><span className='text-gray-600'>Email:</span> {formData.email}</p>
            <p><span className='text-gray-600'>Gender:</span> {formData.sex === "1" ? "Male" : "Female"}</p>
          </div>
        </div>
      </div>
      <div className='flex justify-center mt-6'>
        <button
          onClick={() => navigate('/patient-history')}
          className='bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors'
        >
          View History
        </button>
      </div>
    </div>
  );

  return (
    <div className='relative min-h-screen bg-gradient-to-br from-blue-100 to-purple-200 py-8 px-4'>
      <div className='max-w-4xl mx-auto'>
        <div className='flex items-center justify-between mb-8'>
          <img 
            onClick={() => navigate('/')} 
            src={assets.logo} 
            alt='Logo' 
            className='w-24 sm:w-32 cursor-pointer' 
          />
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L4.414 9H17a1 1 0 110 2H4.414l5.293 5.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back Home
          </button>
        </div>
        
        <div className='bg-white rounded-2xl shadow-xl p-6 sm:p-8'>
          <h2 className='text-2xl sm:text-3xl font-bold text-center text-gray-800 mb-8'>Heart Disease Prediction</h2>
          
          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Personal Information Section */}
            <div className='bg-blue-50 rounded-lg p-6 mb-8'>
              <h3 className='text-lg font-semibold text-gray-800 mb-4'>Personal Information</h3>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>
              </div>
            </div>

            {/* Medical Information Section */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter your age"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Gender</label>
                  <select 
                    name="sex" 
                    value={formData.sex} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="1">Male</option>
                    <option value="0">Female</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Chest Pain Type</label>
                  <select 
                    name="cp" 
                    value={formData.cp} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Chest Pain Type</option>
                    <option value="0">Typical Angina</option>
                    <option value="1">Atypical Angina</option>
                    <option value="2">Non-Anginal Pain</option>
                    <option value="3">Asymptomatic</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Resting Blood Pressure</label>
                  <input
                    type="number"
                    name="trestbps"
                    value={formData.trestbps}
                    onChange={handleChange}
                    placeholder="Enter resting blood pressure"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Cholesterol</label>
                  <input
                    type="number"
                    name="chol"
                    value={formData.chol}
                    onChange={handleChange}
                    placeholder="Enter cholesterol level"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Fasting Blood Sugar</label>
                  <select 
                    name="fbs" 
                    value={formData.fbs} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Fasting Blood Sugar</option>
                    <option value="1">True ({'>'} 120 mg/dl)</option>
                    <option value="0">False (≤ 120 mg/dl)</option>
                  </select>
                </div>
              </div>

              <div className='space-y-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Resting ECG</label>
                  <select 
                    name="restecg" 
                    value={formData.restecg} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Resting ECG</option>
                    <option value="0">Normal</option>
                    <option value="1">ST-T Wave Abnormality</option>
                    <option value="2">Probable/Definite LVH</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Max Heart Rate</label>
                  <input
                    type="number"
                    name="thalach"
                    value={formData.thalach}
                    onChange={handleChange}
                    placeholder="Enter maximum heart rate"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Exercise-Induced Angina</label>
                  <select 
                    name="exang" 
                    value={formData.exang} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Exercise-Induced Angina</option>
                    <option value="1">Yes</option>
                    <option value="0">No</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>ST Depression</label>
                  <input
                    type="number"
                    name="oldpeak"
                    value={formData.oldpeak}
                    onChange={handleChange}
                    step="0.1"
                    placeholder="Enter ST depression value"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Slope of Peak Exercise</label>
                  <select 
                    name="slope" 
                    value={formData.slope} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Slope</option>
                    <option value="0">Upsloping</option>
                    <option value="1">Flat</option>
                    <option value="2">Downsloping</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Number of Major Vessels</label>
                  <input
                    type="number"
                    name="ca"
                    value={formData.ca}
                    onChange={handleChange}
                    placeholder="Enter number of major vessels"
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Thalassemia</label>
                  <select 
                    name="thal" 
                    value={formData.thal} 
                    onChange={handleChange}
                    className='w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    required
                  >
                    <option value="">Select Thalassemia Type</option>
                    <option value="1">Normal</option>
                    <option value="2">Fixed Defect</option>
                    <option value="3">Reversible Defect</option>
                  </select>
                </div>
              </div>
            </div>

            <div className='flex justify-center gap-4 mt-8'>
              <button 
                type="submit"
                disabled={loading}
                className='bg-blue-600 text-white px-8 py-3 rounded-full hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed'
              >
                {loading ? 'Processing...' : 'Get Prediction'}
              </button>
              <button 
                type="button"
                onClick={() => navigate('/patient-history')}
                className='bg-gray-600 text-white px-8 py-3 rounded-full hover:bg-gray-700 transition-colors'
              >
                View History
              </button>
            </div>
          </form>

          {result && (
            <div className='mt-8 p-4 bg-gray-50 rounded-lg'>
              <h3 className='text-lg font-semibold text-gray-800 mb-2'>Prediction Result:</h3>
              <p className='text-gray-700'>{result}</p>
            </div>
          )}
        </div>
      </div>

      {/* Blur overlay and popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
          <PopupContent />
        </div>
      )}
    </div>
  );
};

export default HeartDiseasePredictionForm;
