import React, { useState, useEffect } from 'react';
import { FiUser, FiX, FiSave } from 'react-icons/fi';

function AddIndividual({ isDarkMode }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [whatsAppNumber, setWhatsAppNumber] = useState('');
  const [linkedIn, setLinkedIn] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('Required fields (First Name, Last Name, Email) are missing.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const individualData = {
        firstName,
        lastName,
        email,
        country,
        whatsAppNumber,
        linkedIn,
      };
      
      const response = await fetch('/api/individuals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(individualData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Failed to add individual');
      }
      
      const newIndividual = await response.json();
      
      setSuccess(true);
      
      // Reset form
      setFirstName('');
      setLastName('');
      setEmail('');
      setCountry('');
      setWhatsAppNumber('');
      setLinkedIn('');
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error adding individual:', err);
      setError(err.message || 'Failed to add individual. Please try again.');
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Success and Error Messages */}
      {success && (
        <div className="mb-6 p-4 rounded-md bg-green-100 text-green-800 flex items-center justify-between">
          <div className="flex items-center">
            <svg className="h-5 w-5 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            <span>Individual added successfully!</span>
          </div>
          <button onClick={() => setSuccess(false)} className="text-green-800 hover:text-green-900"><FiX className="h-5 w-5" /></button>
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 rounded-md bg-red-100 text-red-800 flex items-center justify-between">
          <div className="flex items-center">
            <svg className="h-5 w-5 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-red-800 hover:text-red-900"><FiX className="h-5 w-5" /></button>
        </div>
      )}

      {/* Add Individual Form */}
      <div className={`bg-${isDarkMode ? 'gray-800' : 'white'} shadow-md rounded-lg overflow-hidden p-6 mb-8`}>
        <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
          <div className="flex items-center"><FiUser className="mr-2" /><span>Add New Individual</span></div>
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {/* Input Fields */}
            <Input label="First Name" id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} type="text" placeholder="Enter first name" isDarkMode={isDarkMode} required />
            <Input label="Last Name" id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} type="text" placeholder="Enter last name" isDarkMode={isDarkMode} required />
            <Input label="Email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Enter email" isDarkMode={isDarkMode} required />
            
            <Input label="Country" id="country" value={country} onChange={(e) => setCountry(e.target.value)} type="text" placeholder="Enter country name" isDarkMode={isDarkMode} />
            
            <Input label="WhatsApp Number" id="whatsAppNumber" value={whatsAppNumber} onChange={(e) => setWhatsAppNumber(e.target.value)} type="tel" placeholder="+923001234567" isDarkMode={isDarkMode} />
            <Input label="LinkedIn Profile" id="linkedIn" value={linkedIn} onChange={(e) => setLinkedIn(e.target.value)} type="url" placeholder="https://linkedin.com/in/..." isDarkMode={isDarkMode} />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center px-4 py-2 rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <FiSave className="mr-2" />
                  <span>Add Individual</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>


    </div>
  );
}

// A simple reusable Input component to keep code clean
const Input = ({ label, id, value, onChange, type, placeholder, isDarkMode, required = false }) => (
  <div>
    <label htmlFor={id} className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      id={id}
      value={value}
      onChange={onChange}
      className={`w-full px-4 py-2 rounded-md border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
      placeholder={placeholder}
      required={required}
    />
  </div>
);

export default AddIndividual;