import React from 'react';
import Nav from '../components/Nav.jsx'
import Header from '../components/Header.jsx'


const Home = () => {
  return (
    <div className='flex flex-col items-center justify-center min-h-screen bg-[url("/bg_img.pbg")] bg-cover bg-center'>
      <Nav />
      <Header/>
    </div>
  )
}

export default Home