import React, { useState, useEffect } from 'react';
import { FiSave, FiX, FiArrowLeft, FiUser } from 'react-icons/fi';
import { useParams, useNavigate } from 'react-router-dom';

function EditIndividual({ isDarkMode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State for form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [whatsAppNumber, setWhatsAppNumber] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  
  // State for UI
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Fetch individual data
  useEffect(() => {
    const fetchIndividual = async () => {
      try {
        setFetchLoading(true);
        const response = await fetch(`http://localhost:5002/api/individuals/${id}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch individual data');
        }
        
        const data = await response.json();
        
        // Populate form fields
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setEmail(data.email || '');
        setCountry(data.country || '');
        setWhatsAppNumber(data.whatsAppNumber || '');
        setLinkedIn(data.linkedIn || '');
      } catch (err) {
        console.error('Error fetching individual:', err);
        setError('Failed to load individual data. Please try again.');
      } finally {
        setFetchLoading(false);
      }
    };

    fetchIndividual();
  }, [id]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!firstName || !lastName || !email) {
      setError('Please fill in all required fields');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`/api/individuals/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          country,
          whatsAppNumber,
          linkedIn
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Failed to update individual');
      }
      
      setSuccess(true);
      
      // Navigate back to dashboard after successful update
      setTimeout(() => {
        navigate('/dashboard/individuals');
      }, 2000);
    } catch (err) {
      console.error('Error updating individual:', err);
      setError(err.message || 'Failed to update individual. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle back button
  const handleBack = () => {
    navigate('/dashboard/individuals');
  };

  if (fetchLoading) {
    return (
      <div className={`min-h-screen flex justify-center items-center ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 sm:p-6 lg:p-8 ${
      isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Success Message */}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
            <strong className="font-bold">Success!</strong>
            <span className="block sm:inline"> Individual has been updated successfully.</span>
            <span
              className="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer"
              onClick={() => setSuccess(false)}
            >
              <FiX className="h-5 w-5" />
            </span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> {error}</span>
            <span
              className="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer"
              onClick={() => setError('')}
            >
              <FiX className="h-5 w-5" />
            </span>
          </div>
        )}

        {/* Back Button */}
        <button
          onClick={handleBack}
          className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
            isDarkMode
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
          }`}
        >
          <FiArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </button>

        {/* Edit Individual Form */}
        <div className={`${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        } rounded-lg shadow-sm border p-6`}>
          <div className="flex items-center mb-6">
            <FiUser className={`h-6 w-6 mr-3 ${
              isDarkMode ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <h2 className={`text-xl font-semibold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Edit Individual
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Input
                label="First Name"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter first name"
                required
                isDarkMode={isDarkMode}
              />

              <Input
                label="Last Name"
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Enter last name"
                required
                isDarkMode={isDarkMode}
              />

              <Input
                label="Email"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                required
                isDarkMode={isDarkMode}
              />

              <Input
                label="Country"
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Enter country"
                isDarkMode={isDarkMode}
              />

              <Input
                label="WhatsApp Number"
                id="whatsAppNumber"
                type="tel"
                value={whatsAppNumber}
                onChange={(e) => setWhatsAppNumber(e.target.value)}
                placeholder="+923001234567"
                isDarkMode={isDarkMode}
              />

              <Input
                label="LinkedIn Profile"
                id="linkedIn"
                type="url"
                value={linkedIn}
                onChange={(e) => setLinkedIn(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                isDarkMode={isDarkMode}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-medium rounded-lg transition-colors ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : isDarkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating Individual...
                </>
              ) : (
                <>
                  <FiSave className="h-4 w-4 mr-2" />
                  Update Individual
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// Reusable Input Component
const Input = ({ label, id, value, onChange, type = 'text', placeholder, required, isDarkMode }) => {
  return (
    <div>
      <label htmlFor={id} className={`block text-sm font-medium mb-2 ${
        isDarkMode ? 'text-gray-300' : 'text-gray-700'
      }`}>
        {label} {required && '*'}
      </label>
      <input
        type={type}
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
          isDarkMode
            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
            : 'bg-gray-100/50 border-gray-300 text-gray-900 placeholder-gray-500'
        }`}
      />
    </div>
  );
};

export default EditIndividual;