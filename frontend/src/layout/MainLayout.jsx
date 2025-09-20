import React from 'react'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'

const MainLayout = () => {
  return (
    <div className='flex'>
      <Sidebar />
      <main className='ml-64 p-6 w-full min-h-150 bg-gray-100 mt-16'>
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout