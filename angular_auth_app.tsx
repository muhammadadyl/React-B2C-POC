import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

// MSAL Configuration
const msalConfig = {
  auth: {
    clientId: 'YOUR_CLIENT_ID', // Replace with your Azure AD B2C Application (client) ID
    authority: 'https://YOUR_TENANT_NAME.b2clogin.com/YOUR_TENANT_NAME.onmicrosoft.com/B2C_1_SIGNIN_SIGNUP', // Replace with your policy
    knownAuthorities: ['YOUR_TENANT_NAME.b2clogin.com'], // Replace with your tenant name
    redirectUri: window.location.origin, // Current page URL
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  }
};

const loginRequest = {
  scopes: ['openid', 'profile', 'email']
};

// Mock MSAL Public Client Application
class MockPublicClientApplication {
  constructor(config) {
    this.config = config;
    this.account = null;
  }

  async loginPopup(request) {
    // Simulate Azure AD B2C login
    return new Promise((resolve) => {
      setTimeout(() => {
        this.account = {
          username: 'user@example.com',
          name: 'Demo User',
          idTokenClaims: {
            sub: '12345',
            email: 'user@example.com'
          }
        };
        resolve({
          account: this.account,
          idToken: 'mock_id_token',
          accessToken: 'mock_access_token'
        });
      }, 1500);
    });
  }

  async loginRedirect(request) {
    // In a real implementation, this would redirect to Azure AD B2C
    console.log('Redirecting to Azure AD B2C with config:', this.config);
    console.log('Login request:', request);
    
    // Simulate redirect by showing alert
    alert('In a real implementation, you would be redirected to Azure AD B2C login page.\n\nPlease configure:\n- clientId\n- authority\n- knownAuthorities\n\nFor now, using popup simulation.');
    
    return this.loginPopup(request);
  }

  getAllAccounts() {
    return this.account ? [this.account] : [];
  }

  getAccountByUsername(username) {
    return this.account && this.account.username === username ? this.account : null;
  }

  async logout() {
    this.account = null;
    return Promise.resolve();
  }
}

// Initialize MSAL instance
const msalInstance = new MockPublicClientApplication(msalConfig);

// Login Component
const LoginPage = ({ onNavigate, onLogin }) => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAzureLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Use loginRedirect for Azure AD B2C (or loginPopup for popup experience)
      const response = await msalInstance.loginRedirect(loginRequest);
      
      console.log('Login successful:', response);
      onLogin(response.account);
      onNavigate('home');
    } catch (err) {
      console.error('Login failed:', err);
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Login</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2">
            <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Azure AD B2C Login</h3>
            <p className="text-sm text-blue-700 mb-4">
              Click the button below to sign in with your Microsoft account via Azure AD B2C.
            </p>
            <button
              onClick={handleAzureLogin}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 23 23" fill="none">
                    <path d="M11 0H0V11H11V0Z" fill="#F25022"/>
                    <path d="M23 0H12V11H23V0Z" fill="#7FBA00"/>
                    <path d="M11 12H0V23H11V12Z" fill="#00A4EF"/>
                    <path d="M23 12H12V23H23V12Z" fill="#FFB900"/>
                  </svg>
                  Sign in with Microsoft
                </>
              )}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with username</span>
            </div>
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter your username"
              disabled={loading}
            />
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={() => {
                if (username.trim()) {
                  onLogin({ username, name: username });
                  onNavigate('home');
                }
              }}
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Login
            </button>
            <button
              onClick={() => onNavigate('signup')}
              disabled={loading}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Sign Up
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-xs text-yellow-800">
            <strong>Configuration Required:</strong> Update the msalConfig object with your Azure AD B2C credentials:
          </p>
          <ul className="text-xs text-yellow-700 mt-2 space-y-1 ml-4 list-disc">
            <li>clientId: Your Application (client) ID</li>
            <li>authority: Your B2C policy URL</li>
            <li>knownAuthorities: Your tenant name</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Signup Component
const SignupPage = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    memberCardNumber: '',
    policyNumber: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.memberCardNumber.trim() && !formData.policyNumber.trim()) {
      newErrors.memberCardNumber = 'Either Member Card Number or Policy Number is required';
      newErrors.policyNumber = 'Either Member Card Number or Policy Number is required';
    }

    return newErrors;
  };

  const handleSubmit = () => {
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length === 0) {
      console.log('Form submitted:', formData);
      onNavigate('home');
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Sign Up</h1>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.firstName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.firstName && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.lastName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.lastName && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="dateOfBirth"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.dateOfBirth && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.dateOfBirth}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="memberCardNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Member Card Number
              </label>
              <input
                type="text"
                id="memberCardNumber"
                name="memberCardNumber"
                value={formData.memberCardNumber}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.memberCardNumber ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.memberCardNumber && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.memberCardNumber}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="policyNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Policy Number
              </label>
              <input
                type="text"
                id="policyNumber"
                name="policyNumber"
                value={formData.policyNumber}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.policyNumber ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.policyNumber && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.policyNumber}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm text-gray-600 italic">
            * Either Member Card Number or Policy Number must be provided
          </p>

          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSubmit}
              className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors font-medium"
            >
              Register
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors font-medium"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Home Component
const HomePage = ({ onNavigate, user }) => {
  const handleLogout = async () => {
    await msalInstance.logout();
    onNavigate('login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-12 w-full max-w-3xl text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">Welcome!</h1>
        {user && (
          <p className="text-2xl text-gray-700 mb-4">
            Hello, <span className="font-semibold text-teal-600">{user.name || user.username}</span>!
          </p>
        )}
        <p className="text-xl text-gray-600 mb-8">
          You have successfully logged in to your account.
        </p>
        <button
          onClick={handleLogout}
          className="bg-teal-600 text-white py-2 px-6 rounded-md hover:bg-teal-700 transition-colors font-medium"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      setUser(accounts[0]);
      setCurrentPage('home');
    }
  }, []);

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  const handleLogin = (account) => {
    setUser(account);
  };

  return (
    <div>
      {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} onLogin={handleLogin} />}
      {currentPage === 'signup' && <SignupPage onNavigate={handleNavigate} />}
      {currentPage === 'home' && <HomePage onNavigate={handleNavigate} user={user} />}
    </div>
  );
};

export default App;