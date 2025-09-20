import React, { useState } from 'react';
import { FiX, FiSave, FiUser } from 'react-icons/fi';

// API base URL ko ek variable mein define kar len, taa ke asani se change kiya ja sake
const API_URL = 'http://localhost:5002/api/employees'; // **Is URL ko apne backend server ke mutabiq change karna hai.**

function AddEmployee({ isDarkMode }) {
  const [employeeName, setEmployeeName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employeeEmail, setEmployeeEmail] = useState('');
  const [employeeStatus, setEmployeeStatus] = useState('in');
  const [employeeAddress, setEmployeeAddress] = useState('');
  const [employeeAge, setEmployeeAge] = useState('');
  const [employeeDepartment, setEmployeeDepartment] = useState('');
  const [employeeTitle, setEmployeeTitle] = useState('');
  const [employeeLevel, setEmployeeLevel] = useState('junior');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!employeeName.trim() || !employeeId.trim() || !employeeEmail.trim() || !employeeDepartment.trim()) {
      setError('Required fields (Name, ID, Email, Department) are missing.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const employeeData = {
        name: employeeName,
        employeeId: employeeId,
        email: employeeEmail,
        status: employeeStatus,
        address: employeeAddress,
        age: employeeAge,
        department: employeeDepartment,
        title: employeeTitle,
        level: employeeLevel
      };
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(employeeData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Failed to add employee');
      }
      
      // Server se newly created employee object ko receive karen
      const newEmployee = await response.json();
      
      setSuccess(true);
      
      // Form ko reset karen
      setEmployeeName('');
      setEmployeeId('');
      setEmployeeEmail('');
      setEmployeeAddress('');
      setEmployeeAge('');
      setEmployeeDepartment('');
      setEmployeeTitle('');
      setEmployeeLevel('junior');
      setEmployeeStatus('in');
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error adding employee:', err);
      setError(err.message || 'Failed to add employee. Please try again.');
    } finally {
      // Chahe success ho ya error, loading ko hamesha false kar do
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Success aur Error Messages */}
      {/* ... (yahan tumhara code bilkul theek hai) ... */}
      {success && (
        <div className="mb-6 p-4 rounded-md bg-green-100 text-green-800 flex items-center justify-between">
          <div className="flex items-center">
            <svg className="h-5 w-5 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            <span>Employee added successfully!</span>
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

      {/* Add Employee Form */}
      <div className={`bg-${isDarkMode ? 'gray-800' : 'white'} shadow-md rounded-lg overflow-hidden p-6 mb-8`}>
        <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
          <div className="flex items-center"><FiUser className="mr-2" /><span>Add New Employee</span></div>
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {/* Input Fields */}
            <Input label="Employee Name" id="employeeName" value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} type="text" placeholder="Enter name" isDarkMode={isDarkMode} required />
            <Input label="Employee ID" id="employeeId" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} type="text" placeholder="Enter ID" isDarkMode={isDarkMode} required />
            <Input label="Email" id="employeeEmail" value={employeeEmail} onChange={(e) => setEmployeeEmail(e.target.value)} type="email" placeholder="Enter email" isDarkMode={isDarkMode} required />
            <Input label="Address" id="employeeAddress" value={employeeAddress} onChange={(e) => setEmployeeAddress(e.target.value)} type="text" placeholder="Enter address" isDarkMode={isDarkMode} />
            <Input label="Age" id="employeeAge" value={employeeAge} onChange={(e) => setEmployeeAge(e.target.value)} type="number" placeholder="Enter age" isDarkMode={isDarkMode} />
            <Input label="Department" id="employeeDepartment" value={employeeDepartment} onChange={(e) => setEmployeeDepartment(e.target.value)} type="text" placeholder="e.g., Development" isDarkMode={isDarkMode} required />
            <Input label="Post/Title" id="employeeTitle" value={employeeTitle} onChange={(e) => setEmployeeTitle(e.target.value)} type="text" placeholder="e.g., Software Engineer" isDarkMode={isDarkMode} />
            
            {/* Dropdown for Level */}
            <div>
              <label htmlFor="employeeLevel" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Level
              </label>
              <select
                id="employeeLevel"
                value={employeeLevel}
                onChange={(e) => setEmployeeLevel(e.target.value)}
                className={`w-full px-4 py-2 rounded-md border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              >
                <option value="internee">Internee</option>
                <option value="junior">Junior</option>
                <option value="senior">Senior</option>
              </select>
            </div>
            
            {/* Dropdown for Status */}
            <div>
              <label htmlFor="employeeStatus" className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                Status
              </label>
              <select
                id="employeeStatus"
                value={employeeStatus}
                onChange={(e) => setEmployeeStatus(e.target.value)}
                className={`w-full px-4 py-2 rounded-md border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              >
                <option value="in">In (Currently Working)</option>
                <option value="out">Out (Not Working)</option>
              </select>
            </div>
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
                  <span>Add Employee</span>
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

export default AddEmployee;