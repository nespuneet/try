
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Spinner } from '../components/Spinner';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
    }
    const registered = await register(name, email, password);
    if (registered) {
      setSuccess('Registration successful! Your account is pending admin approval.');
      setName('');
      setEmail('');
      setPassword('');
      setTimeout(() => navigate('/login'), 3000);
    } else {
      setError('An account with this email already exists.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#2E2E2E] px-4">
      <div className="max-w-md w-full bg-[#404040] p-8 rounded-xl shadow-lg shadow-black/50">
        <h2 className="text-3xl font-bold text-center text-white mb-6">Expert Registration</h2>
        {error && <p className="bg-red-900 text-red-300 p-3 rounded-md text-center mb-4">{error}</p>}
        {success && <p className="bg-green-900 text-green-300 p-3 rounded-md text-center mb-4">{success}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
           <div>
            <label htmlFor="name" className="text-sm font-bold text-gray-300 block mb-2">Full Name</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-bold text-gray-300 block mb-2">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-bold text-gray-300 block mb-2">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-600 text-white font-bold py-3 px-4 rounded-md hover:bg-red-700 transition-all duration-300 disabled:bg-red-800 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {isLoading ? <Spinner /> : 'Register'}
            </button>
          </div>
        </form>
         <p className="text-center text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-red-500 hover:underline font-semibold">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};
