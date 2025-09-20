import React, { useState } from 'react';
import { FiDatabase, FiPlus, FiRefreshCw, FiUpload, FiFile } from 'react-icons/fi';

const AddScraperData = ({ isDarkMode }) => {
  const [mongoUrl, setMongoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [activeTab, setActiveTab] = useState('mongo'); // 'mongo' or 'excel'

  const handleImportFromMongo = async () => {
    if (!mongoUrl.trim()) {
      setMessage('Please enter a valid MongoDB URL');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/scraper/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mongoUrl }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Successfully imported ${data.count} records from MongoDB!`);
        setMessageType('success');
        setMongoUrl('');
        // Dispatch event to update dashboard
        window.dispatchEvent(new CustomEvent('scraperDataUpdated'));
      } else {
        setMessage(data.message || 'Failed to import data');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error connecting to server. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['.xlsx', '.xls'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!allowedTypes.includes(fileExtension)) {
        setMessage('Please select a valid Excel file (.xlsx or .xls)');
        setMessageType('error');
        return;
      }
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setMessage('File size must be less than 10MB');
        setMessageType('error');
        return;
      }
      
      setSelectedFile(file);
      setMessage('');
    }
  };

  const handleImportFromExcel = async () => {
    if (!selectedFile) {
      setMessage('Please select an Excel file');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('excelFile', selectedFile);

      const response = await fetch('/api/scraper/import-excel', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Successfully imported ${data.count} records from Excel file!`);
        setMessageType('success');
        setSelectedFile(null);
        // Reset file input
        const fileInput = document.getElementById('excel-file-input');
        if (fileInput) fileInput.value = '';
        // Dispatch event to update dashboard
        window.dispatchEvent(new CustomEvent('scraperDataUpdated'));
      } else {
        setMessage(data.message || 'Failed to import Excel file');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error uploading file. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <FiDatabase className={`h-8 w-8 mr-3 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
            <h1 className="text-3xl font-bold">Add Scraper Data</h1>
          </div>
          <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Import data from MongoDB database or Excel file into your CRM system
          </p>
        </div>

        {/* Tabs */}
        <div className={`rounded-lg shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('mongo')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'mongo'
                  ? (isDarkMode ? 'bg-blue-600 text-white border-b-2 border-blue-400' : 'bg-blue-50 text-blue-600 border-b-2 border-blue-500')
                  : (isDarkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50')
              }`}
            >
              <FiDatabase className="inline mr-2" />
              MongoDB Import
            </button>
            <button
              onClick={() => setActiveTab('excel')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'excel'
                  ? (isDarkMode ? 'bg-blue-600 text-white border-b-2 border-blue-400' : 'bg-blue-50 text-blue-600 border-b-2 border-blue-500')
                  : (isDarkMode ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50')
              }`}
            >
              <FiFile className="inline mr-2" />
              Excel Import
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'mongo' ? (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <FiDatabase className="mr-2" />
                  Import from MongoDB
                </h2>
          
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      MongoDB Connection URL
                    </label>
                    <input
                      type="text"
                      value={mongoUrl}
                      onChange={(e) => setMongoUrl(e.target.value)}
                      placeholder="mongodb://username:password@host:port/database"
                      className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                      } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
                      disabled={isLoading}
                    />
                    <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Enter the complete MongoDB connection string including credentials and database name
                    </p>
                  </div>

                  {/* Message Display */}
                  {message && (
                    <div className={`p-4 rounded-lg ${
                      messageType === 'success' 
                        ? (isDarkMode ? 'bg-green-900 text-green-200 border border-green-700' : 'bg-green-50 text-green-800 border border-green-200')
                        : (isDarkMode ? 'bg-red-900 text-red-200 border border-red-700' : 'bg-red-50 text-red-800 border border-red-200')
                    }`}>
                      {message}
                    </div>
                  )}

                  {/* Import Button */}
                  <button
                    onClick={handleImportFromMongo}
                    disabled={isLoading || !mongoUrl.trim()}
                    className={`w-full flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-colors ${
                      isLoading || !mongoUrl.trim()
                        ? (isDarkMode ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-gray-300 text-gray-500 cursor-not-allowed')
                        : (isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white')
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <FiRefreshCw className="animate-spin mr-2 h-5 w-5" />
                        Importing from MongoDB...
                      </>
                    ) : (
                      <>
                        <FiDatabase className="mr-2 h-5 w-5" />
                        Import from MongoDB
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <FiFile className="mr-2" />
                  Import from Excel File
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Select Excel File
                    </label>
                    <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                      isDarkMode 
                        ? 'border-gray-600 hover:border-gray-500 bg-gray-700' 
                        : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                    }`}>
                      <input
                        id="excel-file-input"
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleFileSelect}
                        className="hidden"
                        disabled={isLoading}
                      />
                      <label htmlFor="excel-file-input" className="cursor-pointer">
                        <FiUpload className={`mx-auto h-12 w-12 mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                        <p className={`text-lg font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {selectedFile ? selectedFile.name : 'Click to select Excel file'}
                        </p>
                        <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          Supports .xlsx and .xls files
                        </p>
                      </label>
                    </div>
                  </div>

                  {/* Message Display */}
                  {message && (
                    <div className={`p-4 rounded-lg ${
                      messageType === 'success' 
                        ? (isDarkMode ? 'bg-green-900 text-green-200 border border-green-700' : 'bg-green-50 text-green-800 border border-green-200')
                        : (isDarkMode ? 'bg-red-900 text-red-200 border border-red-700' : 'bg-red-50 text-red-800 border border-red-200')
                    }`}>
                      {message}
                    </div>
                  )}

                  {/* Import Button */}
                  <button
                    onClick={handleImportFromExcel}
                    disabled={isLoading || !selectedFile}
                    className={`w-full flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-colors ${
                      isLoading || !selectedFile
                        ? (isDarkMode ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-gray-300 text-gray-500 cursor-not-allowed')
                        : (isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white')
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <FiRefreshCw className="animate-spin mr-2 h-5 w-5" />
                        Importing from Excel...
                      </>
                    ) : (
                      <>
                        <FiUpload className="mr-2 h-5 w-5" />
                        Import from Excel
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className={`mt-8 rounded-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-blue-50'}`}>
          <h3 className={`text-lg font-semibold mb-3 ${isDarkMode ? 'text-blue-400' : 'text-blue-800'}`}>
            Instructions
          </h3>
          
          {activeTab === 'mongo' ? (
            <div>
              <h4 className={`font-medium mb-2 ${isDarkMode ? 'text-gray-200' : 'text-blue-700'}`}>MongoDB Import:</h4>
              <ul className={`space-y-2 ${isDarkMode ? 'text-gray-300' : 'text-blue-700'}`}>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Ensure your MongoDB URL includes proper authentication credentials</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>The database should contain collections with scraper data</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Data will be automatically mapped to your CRM structure</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Duplicate entries will be handled automatically</span>
                </li>
              </ul>
            </div>
          ) : (
            <div>
              <h4 className={`font-medium mb-2 ${isDarkMode ? 'text-gray-200' : 'text-blue-700'}`}>Excel Import:</h4>
              <ul className={`space-y-2 ${isDarkMode ? 'text-gray-300' : 'text-blue-700'}`}>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Upload ANY Excel file in .xlsx or .xls format</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>System intelligently maps any column names to appropriate fields</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Supports columns like: Country, Name, Company, Job, Position, etc.</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>All original data is preserved in metadata for reference</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Maximum file size: 10MB</span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddScraperData;