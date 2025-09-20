import React from 'react';

export const NavButton = ({ viewName, label, currentView, setCurrentView, isDarkMode }) => (
  <button
    onClick={() => setCurrentView(viewName)}
    className={`px-6 py-3 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-105
      ${currentView === viewName ? 
        `${isDarkMode ? 'bg-indigo-500 text-white' : 'bg-indigo-600 text-white'} shadow-lg` : 
        `${isDarkMode ? 'bg-gray-700/50 text-gray-200' : 'bg-indigo-500/80 text-white'} hover:bg-indigo-600`
      } backdrop-blur-sm border ${isDarkMode ? 'border-white/20' : 'border-indigo-200'} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50`}
  >
    {label}
  </button>
);

export const ThemeToggle = ({ isDarkMode, setIsDarkMode }) => (
  <button
    onClick={() => setIsDarkMode(!isDarkMode)}
    className={`mt-4 px-4 py-2 rounded-full ${isDarkMode ? 'bg-yellow-400 text-gray-900' : 'bg-gray-900 text-yellow-400'} font-semibold transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400`}
  >
    {isDarkMode ? 'Light Mode' : 'Dark Mode'}
  </button>
);

export const FormContainer = ({ title, children, isDarkMode, message, loading }) => (
  <div className={`p-4 sm:p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-xs sm:max-w-sm md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto transform transition-all duration-300
    ${isDarkMode ? 'bg-gray-800/70 backdrop-blur-lg border border-white/20 text-white' : 'bg-transparent backdrop-blur-sm border border-gray-300/50 text-gray-800'}`}>
    <h2 className="text-3xl font-extrabold mb-6 text-center">{title}</h2>
    {message && (
      <div className={`mb-4 p-3 rounded-lg text-center font-medium ${message.startsWith('Error') ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
        {message}
      </div>
    )}
    {children}
    {loading && (
      <div className="flex justify-center items-center mt-4">
        <div className={`animate-spin rounded-full h-8 w-8 border-b-2 ${isDarkMode ? 'border-white' : 'border-indigo-600'}`}></div>
        <span className={`ml-3 ${isDarkMode ? 'text-white' : 'text-indigo-600'}`}>Submitting...</span>
      </div>
    )}
  </div>
);

export const TextInput = ({ label, id, value, onChange, type = 'text', placeholder = '', isDarkMode }) => (
  <div className="mb-4 sm:mb-6">
    <label htmlFor={id} className={`block text-sm sm:text-base font-bold mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
      {label}:
    </label>
    <input
      type={type}
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`shadow-sm appearance-none border rounded-lg w-full py-2 sm:py-3 px-3 sm:px-4 text-sm sm:text-base leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all duration-200
        ${isDarkMode ? 'bg-gray-700/50 text-white border-gray-600 placeholder-gray-400' : 'bg-gray-100/50 text-gray-700 border-gray-300 placeholder-gray-500'}`}
      required={type !== 'checkbox'}
    />
  </div>
);

export const SelectInput = ({ label, id, value, onChange, options, isDarkMode }) => (
  <div className="mb-4 sm:mb-6">
    <label htmlFor={id} className={`block text-sm sm:text-base font-bold mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
      {label}:
    </label>
    <select
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      className={`shadow-sm appearance-none border rounded-lg w-full py-2 sm:py-3 px-3 sm:px-4 text-sm sm:text-base leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all duration-200
        ${isDarkMode ? 'bg-gray-700/50 text-white border-gray-600' : 'bg-gray-100/50 text-gray-700 border-gray-300'}`}
      required
    >
      <option value="">Select {label}</option>
      {options.map((option, index) => (
        <option key={`option-${index}-${option.value || option}`} value={option.value || option}>
          {option.label || option}
        </option>
      ))}
    </select>
  </div>
);

export const FileInput = ({ label, id, onChange, multiple = false, isDarkMode }) => (
  <div className="mb-4 sm:mb-6">
    <label htmlFor={id} className={`block text-sm sm:text-base font-bold mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
      {label}:
    </label>
    <input
      type="file"
      id={id}
      name={id}
      onChange={onChange}
      multiple={multiple}
      className={`block w-full text-xs sm:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}
        file:mr-2 sm:file:mr-4 file:py-1 sm:file:py-2 file:px-2 sm:file:px-4 file:rounded-full file:border-0 file:text-xs sm:file:text-sm file:font-semibold
        ${isDarkMode ? 'file:bg-indigo-600 file:text-white hover:file:bg-indigo-500' : 'file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200'}`}
    />
    <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
      {multiple ? 'Select one or more files.' : 'Select a file.'}
    </p>
  </div>
);

export const CheckboxInput = ({ label, id, checked, onChange, isDarkMode }) => (
  <div className="mb-4 flex items-center">
    <input
      type="checkbox"
      id={id}
      name={id}
      checked={checked}
      onChange={onChange}
      className={`h-4 w-4 ${isDarkMode ? 'text-indigo-400 focus:ring-indigo-500 border-gray-600' : 'text-indigo-600 focus:ring-indigo-500 border-gray-300'} rounded`}
    />
    <label htmlFor={id} className={`ml-2 block text-sm font-bold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
      {label}
    </label>
  </div>
);

export const SubmitButton = ({ label, loading, isDarkMode }) => (
  <button
    type="submit"
    className={`w-full font-bold py-2 sm:py-3 px-3 sm:px-4 text-sm sm:text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75 transition-all duration-200 transform hover:scale-105
      ${isDarkMode ? 'bg-indigo-500 hover:bg-indigo-400 text-white' : 'bg-indigo-700 hover:bg-indigo-800 text-white'} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
    disabled={loading}
  >
    {label}
  </button>
);