import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface LoginRegisterProps {
  onClose?: () => void;
  isOpen?: boolean;
}

const LoginRegister: React.FC<LoginRegisterProps> = ({
  onClose,
  isOpen = true,
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  // Handle login form change
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm({ ...loginForm, [name]: value });
  };

  // Handle register form change
  const handleRegisterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setRegisterForm({ ...registerForm, [name]: value });
  };

  // Handle login submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    // Validate form
    const newErrors: string[] = [];
    if (!loginForm.username) newErrors.push('Username is required');
    if (!loginForm.password) newErrors.push('Password is required');

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const success = await login(loginForm.username, loginForm.password);
      if (success) {
        setSuccess(true);
        // Close the modal after successful login
        if (onClose) {
          setTimeout(onClose, 1000);
        }
      } else {
        setErrors(['Invalid username or password']);
      }
    } catch (error) {
      setErrors(['An error occurred. Please try again.']);
    } finally {
      setLoading(false);
    }
  };

  // Handle register submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    // Validate form
    const newErrors: string[] = [];
    if (!registerForm.username) newErrors.push('Username is required');
    if (!registerForm.email) newErrors.push('Email is required');
    if (!registerForm.password) newErrors.push('Password is required');
    if (registerForm.password !== registerForm.confirmPassword) {
      newErrors.push('Passwords do not match');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const success = await register(
        registerForm.username,
        registerForm.email,
        registerForm.password,
      );

      if (success) {
        setSuccess(true);
        // Close the modal after successful registration
        if (onClose) {
          setTimeout(onClose, 1000);
        }
      } else {
        setErrors(['Username or email already exists']);
      }
    } catch (error) {
      setErrors(['An error occurred. Please try again.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">
            {mode === 'login' ? 'Sign In' : 'Create an Account'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-gray-200 mb-4">
          <button
            className={`py-2 px-4 font-medium ${
              mode === 'login'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            className={`py-2 px-4 font-medium ${
              mode === 'register'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setMode('register')}
          >
            Register
          </button>
        </div>

        {/* Success message */}
        {success && (
          <div className="mb-4 bg-green-50 text-green-600 p-3 rounded">
            <p className="text-center">
              {mode === 'login'
                ? 'Login successful!'
                : 'Account created successfully!'}
            </p>
          </div>
        )}

        {/* Error messages */}
        {errors.length > 0 && (
          <div className="mb-4 bg-red-50 text-red-600 p-3 rounded">
            <ul className="list-disc pl-4">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Login form */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit}>
            <div className="mb-4">
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={loginForm.username}
                onChange={handleLoginChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Your username"
                disabled={loading}
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Your password"
                disabled={loading}
              />
              <div className="mt-1 text-right">
                <button
                  type="button"
                  className="text-sm text-purple-600 hover:text-purple-800"
                  onClick={() =>
                    alert(
                      'Reset password functionality will be implemented soon!',
                    )
                  }
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-2 px-4 rounded-md text-white font-medium ${
                loading
                  ? 'bg-purple-400 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-700'
              }`}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-purple-600 hover:text-purple-800 font-medium"
                >
                  Register
                </button>
              </p>
            </div>
          </form>
        )}

        {/* Register form */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit}>
            <div className="mb-4">
              <label
                htmlFor="reg-username"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Username
              </label>
              <input
                type="text"
                id="reg-username"
                name="username"
                value={registerForm.username}
                onChange={handleRegisterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Choose a username"
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Your email address"
                disabled={loading}
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password
              </label>
              <input
                type="password"
                id="reg-password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Create a password"
                disabled={loading}
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={registerForm.confirmPassword}
                onChange={handleRegisterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Confirm your password"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className={`w-full py-2 px-4 rounded-md text-white font-medium ${
                loading
                  ? 'bg-purple-400 cursor-not-allowed'
                  : 'bg-purple-600 hover:bg-purple-700'
              }`}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-purple-600 hover:text-purple-800 font-medium"
                >
                  Sign In
                </button>
              </p>
            </div>
          </form>
        )}

        {/* Social login options */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                Or continue with
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              className="w-full p-2 border border-gray-300 rounded-md flex justify-center items-center hover:bg-gray-50"
            >
              <svg className="h-5 w-5 mr-2" fill="#4285F4" viewBox="0 0 24 24">
                <path
                  d="M12.545 12.151c0 .269-.025.533-.074.79h-5.04v-1.58h5.04c.05.257.074.52.074.79z"
                  fill="none"
                />
                <path
                  d="M12.545 10.012c0 .308-.024.588-.074.844h-5.04V9.168h5.04c.05.256.074.537.074.844z"
                  fill="none"
                />
                <path
                  d="M5.064 13.546a6.59 6.59 0 01-.407-2.292c0-.809.146-1.588.415-2.311l1.455.84a5.02 5.02 0 00-.249 1.563 5 5 0 00.266 1.613l-1.48.587z"
                  fill="none"
                />
                <path
                  d="M12.545 10.012c0 .308-.024.588-.074.844H9.16V9.168h3.31c.05.256.075.537.075.844z"
                  fill="none"
                />
                <path
                  d="M11.638 15.826l-1.323-.756a4.19 4.19 0 01-2.41.743 4.22 4.22 0 01-3.95-2.766l-1.402.584a5.82 5.82 0 005.296 3.587 5.79 5.79 0 003.789-1.392z"
                  fill="none"
                />
                <path
                  d="M12.545 12.151c0 .269-.025.533-.074.79H9.16v-1.58h3.31c.05.257.075.52.075.79z"
                  fill="none"
                />
                <path
                  d="M17.326 11.982a5.77 5.77 0 00-.164-1.342H12v2.033h3.003a2.58 2.58 0 01-1.106 1.674v1.4h1.788c1.05-.965 1.641-2.386 1.641-4.025z"
                  fill="none"
                />
                <path
                  d="M12 18c1.5 0 2.747-.497 3.662-1.349l-1.788-1.394a3.262 3.262 0 01-1.874.537 3.26 3.26 0 01-3.052-2.25H6.902v1.442A5.72 5.72 0 0012 18z"
                  fill="none"
                />
                <path
                  d="M8.948 13.544a3.259 3.259 0 010-2.088V10.01H6.902a5.76 5.76 0 000 5.193l2.046-1.659z"
                  fill="none"
                />
                <path d="M12 6.58c.71 0 1.348.244 1.849.655l1.593-1.592A5.683 5.683 0 0012 4c-2.87 0-5.35 1.7-6.465 4.135l2.065 1.589a3.26 3.26 0 013.05-2.945V7.78z" />
                <path d="M12 6.58v1.199a3.26 3.26 0 00-3.051 2.945L6.885 9.135A5.724 5.724 0 0112 6.58z" />
                <path d="M5.535 8.135l-2.066-1.59a5.724 5.724 0 000 10.91l2.046-1.659a3.259 3.259 0 010-2.088 3.259 3.259 0 01.001-2.088c-.001 0-.001 0-.002-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001 0 0 0 0 0-.001" />
                <path d="M12 6.58v1.199a3.26 3.26 0 00-3.051 2.945L6.885 9.135A5.724 5.724 0 0112 6.58z" />
                <path d="M17.326 11.982a5.77 5.77 0 00-4.174-4.75v1.196a3.194 3.194 0 012.885 2.521h-2.037v2.033h3.003a2.58 2.58 0 01-1.106 1.674v1.4h1.788c1.05-.965 1.641-2.386 1.641-4.025v-.049z" />
                <path d="M12 18c1.5 0 2.747-.497 3.662-1.349l-1.788-1.394a3.262 3.262 0 01-1.874.537 3.26 3.26 0 01-3.052-2.25H6.902v1.442A5.72 5.72 0 0012 18z" />
                <path d="M8.948 13.544a3.259 3.259 0 010-2.088V10.01H6.902a5.76 5.76 0 000 5.193l2.046-1.659z" />
              </svg>
              <span>Google</span>
            </button>
            <button
              type="button"
              className="w-full p-2 border border-gray-300 rounded-md flex justify-center items-center hover:bg-gray-50"
            >
              <svg className="h-5 w-5 mr-2" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M12.001 2.002c-5.522 0-9.999 4.477-9.999 9.999 0 4.99 3.656 9.126 8.437 9.879v-6.988h-2.54v-2.891h2.54V9.798c0-2.508 1.493-3.891 3.776-3.891 1.094 0 2.24.195 2.24.195v2.459h-1.264c-1.24 0-1.628.772-1.628 1.563v1.875h2.771l-.443 2.891h-2.328v6.988C18.344 21.129 22 16.992 22 12.001c0-5.522-4.477-9.999-9.999-9.999z" />
              </svg>
              <span>Facebook</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginRegister;
