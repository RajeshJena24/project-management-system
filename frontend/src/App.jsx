import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import SignupPage from './pages/SignupPage';
import { ToastContainer } from 'react-toastify';
import DashBoardPage from './pages/DashBoardPage'
import LoginPage from './pages/LoginPage';
import IntroPage from './pages/IntroPage';
import { useAuth } from './context/authContext';
import ProtectRoute from "./components/ProtectRoute"
import ProfilePage from './pages/ProfilePage';
import MainLayout from './layout/MainLayout';
import MyProjectsPage from './pages/MyProjectsPage';
import AllProjectPage from './pages/AllProjectPage';
import AllUsers from './pages/AllUsers';
import UserDetails from './pages/UserDetails';
import ProjectDetails from './pages/ProjectDetails';
import MyTasksPage from './pages/MyTasksPage';

const App = () => {
  const {authUser} = useAuth();
  return (
    <div className='bg-gray-100'>
      <Navbar />
      <Routes>
        <Route path='/signup' element={<SignupPage />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/' element={authUser ? <MainLayout /> : <IntroPage />} >
          <Route path='profile' element={<ProtectRoute><ProfilePage /></ProtectRoute>} />
          <Route path="" element={<ProtectRoute><DashBoardPage /></ProtectRoute>} />
          <Route path="projects" element={<ProtectRoute><MyProjectsPage /></ProtectRoute>} />
          <Route path="allprojects" element={<ProtectRoute><AllProjectPage /></ProtectRoute>} />
          <Route path="users" element={<ProtectRoute><AllUsers /></ProtectRoute>} />
          <Route path='users/:id' element={<ProtectRoute><UserDetails></UserDetails></ProtectRoute>} />
          <Route path='projects/:id' element={<ProtectRoute><ProjectDetails></ProjectDetails></ProtectRoute>} />
          <Route path="my/:projectId" element={<ProtectRoute><MyTasksPage /></ProtectRoute>} />
        </Route>
      </Routes>
      <ToastContainer />
    </div>
  );
};

export default App;
