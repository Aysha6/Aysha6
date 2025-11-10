import React, { useState, useEffect, useContext } from 'react';
import { AppContent } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { assets } from '../assets/assets';
import { backendUrl } from '../config/config';

const PatientHistory = () => {
  const { userData } = useContext(AppContent);
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
    console.log("userData",userData);
    
  useEffect(() => {
    if (!userData) {
      navigate('/login');
      return;
    }

    const fetchHistory = async () => {
      try {
        const response = await fetch(`${backendUrl}/api/patient/user/${userData.userId}`);
        const data = await response.json();
        
        if (data.success) {
          setHistory(data.data);
        }
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [userData, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-200 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <img 
            onClick={() => navigate('/predication')} 
            src={assets.logo} 
            alt='Logo' 
            className='w-24 sm:w-32 cursor-pointer' 
          />
          <button
            onClick={() => navigate('/predication')}
            className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L4.414 9H17a1 1 0 110 2H4.414l5.293 5.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back to Prediction
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-800 mb-8">
            Prediction History
          </h2>

          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <div className="space-y-6">
              {history.map((record) => (
                <div 
                  key={record._id}
                  className="bg-gray-50 rounded-lg p-6 hover:bg-gray-100 transition-colors"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-800 mb-2">
                        Patient Information
                      </h3>
                      <p><span className="text-gray-600">Name:</span> {record.name}</p>
                      <p><span className="text-gray-600">Email:</span> {record.email}</p>
                      <p><span className="text-gray-600">Age:</span> {record.age}</p>
                      <p><span className="text-gray-600">Gender:</span> {record.sex === 1 ? 'Male' : 'Female'}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-gray-800 mb-2">
                        Prediction Result
                      </h3>
                      <p className="text-blue-600 font-medium">{record.predictionResult}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Date: {new Date(record.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientHistory; 