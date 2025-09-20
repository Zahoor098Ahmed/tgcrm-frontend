import React, { useState, useEffect } from 'react';
import { FiDatabase, FiRefreshCw, FiSearch, FiEye, FiTrash2, FiDownload, FiUsers } from 'react-icons/fi';
import ConvertToLeads from '../components/ConvertToLeads';

const ViewScraper = ({ isDarkMode }) => {
  const [scraperData, setScraperData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedItems, setSelectedItems] = useState([]);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);


  // Fetch scraper data
  const fetchScraperData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/scraper/data?page=${currentPage}&limit=${itemsPerPage}&search=${searchTerm}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setScraperData(data.data || []);
        setTotalItems(data.total || 0);
      } else {
        console.error('Failed to fetch scraper data');
      }
    } catch (error) {
      console.error('Error fetching scraper data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchScraperData();
  }, [currentPage, searchTerm]);

  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handle item selection
  const handleSelectItem = (id) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedItems.length === scraperData.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(scraperData.map(item => item._id));
    }
  };

  // Handle delete selected
  const handleDeleteSelected = async () => {
    if (selectedItems.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedItems.length} selected items?`)) {
      try {
        const response = await fetch('/api/scraper/delete', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          },
          body: JSON.stringify({ ids: selectedItems })
        });
        
        if (response.ok) {
          setSelectedItems([]);
          fetchScraperData();
          // Dispatch event to update dashboard
          window.dispatchEvent(new CustomEvent('scraperDataUpdated'));
        }
      } catch (error) {
        console.error('Error deleting items:', error);
      }
    }
  };

  // Handle export data
  const handleExportData = async () => {
    try {
      const response = await fetch('/api/scraper/export', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'scraper-data.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  // Pagination
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <FiDatabase className={`h-8 w-8 mr-3 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className="text-3xl font-bold">View Scraper Data</h1>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleExportData}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                <FiDownload className="mr-2 h-4 w-4" />
                Export
              </button>
              <button
                onClick={fetchScraperData}
                disabled={isLoading}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                <FiRefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
          <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            View and manage imported scraper data
          </p>
        </div>

        {/* Search and Actions */}
        <div className={`rounded-lg shadow-lg p-6 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <FiSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search scraper data..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              {scraperData.length > 0 && (
                <button
                  onClick={() => setShowConvertModal(true)}
                  className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                    isDarkMode ? 'bg-purple-600 hover:bg-purple-700 text-white' : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  <FiUsers className="mr-2 h-4 w-4" />
                  Convert to Leads
                </button>
              )}
              
              {selectedItems.length > 0 && (
                <>

                  <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {selectedItems.length} selected
                  </span>
                  <button
                    onClick={handleDeleteSelected}
                    className="flex items-center px-3 py-2 rounded-lg font-medium transition-colors bg-red-600 hover:bg-red-700 text-white"
                  >
                    <FiTrash2 className="mr-2 h-4 w-4" />
                    Delete Selected
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className={`rounded-lg shadow-lg overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <FiRefreshCw className="animate-spin h-8 w-8 mr-3" />
              <span>Loading scraper data...</span>
            </div>
          ) : scraperData.length === 0 ? (
            <div className="text-center py-12">
              <FiDatabase className={`h-16 w-16 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                No scraper data found
              </h3>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Import data from MongoDB to get started
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="px-6 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedItems.length === scraperData.length && scraperData.length > 0}
                          onChange={handleSelectAll}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                        ID
                      </th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                        Title
                      </th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                        Description
                      </th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                        Source
                      </th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                        Date Added
                      </th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                    {scraperData.map((item, index) => {
                        const originalIndex = scraperData.findIndex(originalItem => originalItem._id === item._id);
                        return (
                          <tr key={item._id} className={`${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={selectedItems.includes(item._id)}
                                onChange={() => handleSelectItem(item._id)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              #{startIndex + originalIndex}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <div className="max-w-xs truncate">
                                {item.title || item.name || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="max-w-xs truncate">
                                {item.description || item.content || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              {item.source || 'Unknown'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => {
                                    setSelectedItem(item);
                                    setShowViewModal(true);
                                  }}
                                  className={`p-2 rounded-lg transition-colors ${
                                    isDarkMode ? 'hover:bg-gray-600 text-blue-400' : 'hover:bg-gray-100 text-blue-600'
                                  }`}
                                  title="View Details"
                                >
                                  <FiEye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleSelectItem(item._id)}
                                  className={`p-2 rounded-lg transition-colors ${
                                    isDarkMode ? 'hover:bg-gray-600 text-red-400' : 'hover:bg-gray-100 text-red-600'
                                  }`}
                                  title="Delete"
                                >
                                  <FiTrash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className={`px-6 py-3 border-t ${isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                  <div className="flex items-center justify-between">
                    <div className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Showing {startIndex} to {endIndex} of {totalItems} results
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === 1
                            ? (isDarkMode ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed')
                            : (isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300')
                        }`}
                      >
                        Previous
                      </button>
                      <span className={`px-3 py-1 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === totalPages
                            ? (isDarkMode ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed')
                            : (isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300')
                        }`}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Convert to Leads Modal */}
      {showConvertModal && (
        <ConvertToLeads
          scraperData={scraperData.filter(item => selectedItems.includes(item._id))}
          isDarkMode={isDarkMode}
          onConvert={(count) => {
            alert(`Successfully converted ${count} items to leads!`);
            setShowConvertModal(false);
            setSelectedItems([]);
            fetchScraperData();
            // Trigger a custom event to refresh Lead Management
            window.dispatchEvent(new CustomEvent('leadsUpdated'));
          }}
          onClose={() => setShowConvertModal(false)}
        />
      )}
      
      {/* View Details Modal */}
      {showViewModal && selectedItem && (
        <ViewDetailsModal
          item={selectedItem}
          isDarkMode={isDarkMode}
          onClose={() => {
            setShowViewModal(false);
            setSelectedItem(null);
          }}
        />
      )}
    </div>
  );
};

// ViewDetailsModal Component
const ViewDetailsModal = ({ item, isDarkMode, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-lg shadow-xl ${
        isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
      }`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Scraper Data Details</h2>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
              }`}
            >
              ✕
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <div className={`p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                {item.title || item.name || 'N/A'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Source</label>
              <div className={`p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                {item.source || 'Unknown'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Date Added</label>
              <div className={`p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">URL</label>
              <div className={`p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                {item.url ? (
                  <a 
                    href={item.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-600 underline break-all"
                  >
                    {item.url}
                  </a>
                ) : 'N/A'}
              </div>
            </div>
          </div>
          
          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <div className={`p-3 rounded-lg border min-h-[100px] ${
              isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
            }`}>
              {item.description || 'No description available'}
            </div>
          </div>
          
          {/* Content */}
          {item.content && (
            <div>
              <label className="block text-sm font-medium mb-2">Content</label>
              <div className={`p-3 rounded-lg border min-h-[150px] max-h-[300px] overflow-y-auto ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                <pre className="whitespace-pre-wrap text-sm">{item.content}</pre>
              </div>
            </div>
          )}
          
          {/* Metadata */}
          {item.metadata && (
            <div>
              <label className="block text-sm font-medium mb-2">Metadata</label>
              <div className={`p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'
              }`}>
                <pre className="text-xs overflow-x-auto">
                  {JSON.stringify(item.metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className={`px-6 py-4 border-t ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewScraper;