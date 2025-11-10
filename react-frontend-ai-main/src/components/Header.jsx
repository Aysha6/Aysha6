import React, { useContext } from 'react';
import { assets } from '../assets/assets.js';
import { useNavigate } from 'react-router-dom';
import { AppContent } from '../context/AppContext.jsx';


const Header = () => {

  const { userData } = useContext(AppContent)
  console.log("userData",userData);
  
  const navigate = useNavigate()

  const handleGetStarted = () => {
    if (!userData) {
      navigate('/login');
    } else {
      navigate('/predication');
    }
  }

  return (
    <div className='flex flex-col items-center mt-20 px-4 text-center text-gray-800'>
      <img src={assets.header_img} alt='' className='w-36 h-36 rounded-full mb-6 sm:text-3xl' />
      <h1 className='flex items-center gap-2 text-xl sm:text-3xl font-medium mb-2'>Hey {userData ? userData.name : 'developer'}!<img className='w-8 aspect-square' src={assets.hand_wave} /></h1>
      <h2 className='text-3xl sm:text-5xl font-semibold mb-4'>Welcone to our app</h2>
      <p className='mb-8 max-w-md'>Lorem ipsum dolor sit amet consectetur adipisicing elit. Sit beatae molestias sunt cumque ipsa in</p>
      <button onClick={handleGetStarted} className='border border-gray-500 rounded-full px-8 py-2.5 hover:bg-gray-100 transition-all'>Get Started</button>
    </div>
  )
}

export default Header