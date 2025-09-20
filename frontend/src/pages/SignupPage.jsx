import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/authContext';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';

const SignupPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'pending',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/signup',
        formData,
        { withCredentials: true }
      );
      signup(response.data);
      navigate('/')
      toast.success('Signup successful!');
    } catch (error) {
      console.error('Signup Error:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Signup failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <form
        onSubmit={handleSignup}
        className='w-full max-w-md p-6 bg-white rounded-lg shadow-md'
      >
        <h2 className='text-2xl font-bold mb-6 text-center text-gray-700'>
          Create an Account
        </h2>

        <label className='block mb-2 text-sm font-medium text-gray-600'>
          Name
        </label>
        <input
          type='text'
          name='name'
          value={formData.name}
          onChange={handleChange}
          className='w-full p-2 mb-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500'
          placeholder='Enter your name'
          required
        />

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

        {/* <label className='block mb-2 text-sm font-medium text-gray-600'>
          Role
        </label>
        <select
          name='role'
          value={formData.role}
          onChange={handleChange}
          className='w-full p-2 mb-6 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500'
        >
          <option value='developer'>Developer</option>
          <option value='project-manager'>Project Manager</option>
          <option value='admin'>Admin</option>
        </select> */}

        <button
          type='submit'
          disabled={loading}
          className={`w-full bg-teal-500 text-white py-2 px-4 rounded hover:bg-teal-600 transition duration-300 ${
            loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>
        <p className='text-center'>Already Have an Account? Then. <a href="/login" className='text-blue-400'>Login</a></p>
      </form>
    </div>
  );
};

export default SignupPage;
