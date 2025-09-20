import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/authContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/login',
        formData,
        { withCredentials: true }
      );
      login(response.data);
      navigate('/')
      toast.success('Login successful!');
    } catch (error) {
      console.error('Login Error:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <form
        onSubmit={handleLogin}
        className='w-full max-w-md p-6 bg-white rounded-lg shadow-md'
      >
        <h2 className='text-2xl font-bold mb-6 text-center text-gray-700'>
          Welcome Back
        </h2>

        <label className='block mb-2 text-sm font-medium text-gray-600'>
          Email
        </label>
        <input
          type='email'
          name='email'
          value={formData.email}
          onChange={handleChange}
          className='w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500'
          placeholder='Enter your email'
          required
        />

        <label className='block mb-2 text-sm font-medium text-gray-600'>
          Password
        </label>
        <input
          type='password'
          name='password'
          value={formData.password}
          onChange={handleChange}
          className='w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500'
          placeholder='Enter your password'
          required
        />

        <button
          type='submit'
          disabled={loading}
          className={`w-full bg-teal-500 text-white py-2 px-4 rounded hover:bg-teal-600 transition duration-300 ${
            loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? 'Logging...' : 'Login'}
        </button>
        <p className='text-center'>Dont't Have an Account? Then. <a href="/signup" className='text-blue-400'>Signup</a></p>
      </form>
    </div>
  );
};

export default LoginPage;
