import React, { useState } from 'react';
import { FiUsers, FiArrowRight, FiCheck, FiX, FiLoader } from 'react-icons/fi';

const ConvertToLeads = ({ scraperData, isDarkMode, onConvert, onClose }) => {
  const [selectedItems, setSelectedItems] = useState(scraperData.map(item => item._id));
  const [isConverting, setIsConverting] = useState(false);
  const [convertedCount, setConvertedCount] = useState(0);
  const [assignTo, setAssignTo] = useState('');
  const [customPersonName, setCustomPersonName] = useState('');
  const [availableAssignees, setAvailableAssignees] = useState([]);
  const [defaultStatus, setDefaultStatus] = useState('new');
  const [defaultInterest, setDefaultInterest] = useState('not_assessed');
  const [tags, setTags] = useState('');
  const [forceConvert, setForceConvert] = useState(false);
  
  const statusOptions = [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'interested', label: 'Interested' },
    { value: 'not_interested', label: 'Not Interested' },
    { value: 'follow_up', label: 'Follow Up' }
  ];
  
  const interestOptions = [
    { value: 'very_high', label: 'Very High' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
    { value: 'very_low', label: 'Very Low' },
    { value: 'not_assessed', label: 'Not Assessed' }
  ];

  // Fetch available assignees
  const fetchAvailableAssignees = async () => {
    try {
      const response = await fetch('/api/leads?page=1&limit=1000');
      if (response.ok) {
        const data = await response.json();
        const assignees = [...new Set(data.leads.map(lead => lead.assignedTo).filter(Boolean))];
        setAvailableAssignees(assignees);
      }
    } catch (error) {
      console.error('Error fetching assignees:', error);
    }
  };

  // Fetch assignees on component mount and set all items as selected
  React.useEffect(() => {
    fetchAvailableAssignees();
    setSelectedItems(scraperData.map(item => item._id));
  }, [scraperData]);
  
  // Toggle selection for all items
  const toggleSelectAll = () => {
    if (selectedItems.length === scraperData.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(scraperData.map(item => item._id));
    }
  };
  
  // Toggle individual item selection
  const toggleItemSelection = (itemId) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };
  
  // Convert selected items to leads
  const handleConvert = async () => {
    if (selectedItems.length === 0) {
      alert('Please select at least one item to convert');
      return;
    }
    
    setIsConverting(true);
    setConvertedCount(0);
    
    try {
      const response = await fetch('/api/leads/convert-from-scraper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            scraperDataIds: selectedItems,
            assignedTo: assignTo === 'custom' ? customPersonName : assignTo || undefined,
            status: 'new',
            interestLevel: 'not_assessed',
            tags: [],
            forceConvert: forceConvert
          }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setConvertedCount(result.count || selectedItems.length);
        
        // Dispatch event to update dashboard
        window.dispatchEvent(new CustomEvent('scraperDataUpdated'));
        
        // Call parent callback
        if (onConvert) {
          onConvert(result.count);
        }
        
        // Auto-close after 2 seconds
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        const error = await response.json();
        alert(`Error converting to leads: ${error.message}`);
      }
    } catch (error) {
      console.error('Error converting to leads:', error);
      alert('Error converting to leads. Please try again.');
    } finally {
      setIsConverting(false);
    }
  };
  
  // Get contact info from scraper data fields
  const getContactInfo = (item) => {
    // Extract email from metadata if available
    const email = item.metadata?.originalData?.email || 
                  item.metadata?.originalData?.contactEmail || 
                  item.metadata?.originalData?.workEmail || '';
    
    // Extract phone from metadata if available
    const phone = item.metadata?.originalData?.phone || 
                  item.metadata?.originalData?.contactPhone || 
                  item.metadata?.originalData?.workPhone || '';
    
    // Use title as name since scraper data doesn't have name field
    const name = item.title || 'No Title';
    
    return { email, phone, name };
  };
  
  // Get company info from scraper data
  const getCompanyInfo = (item) => {
    return item.metadata?.originalData?.company || 
           item.metadata?.originalData?.companyName || 
           item.metadata?.originalData?.organization || 
           item.source || 'No Company';
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b ${
          isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <FiUsers className={`h-6 w-6 mr-3 ${
                isDarkMode ? 'text-blue-400' : 'text-blue-600'
              }`} />
              <h2 className="text-xl font-semibold">Convert to Leads</h2>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg hover:${
                isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
              }`}
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>
          <p className={`mt-2 text-sm ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Select scraper data items to convert into sales leads
          </p>
        </div>
        
        {/* Conversion Settings */}
        <div className={`px-6 py-4 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="max-w-xs">
            <div>
              <label className="block text-sm font-medium mb-1">Assign To</label>
              <select
                value={assignTo}
                onChange={(e) => setAssignTo(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="">Select person name</option>
                {availableAssignees.map(assignee => (
                  <option key={assignee} value={assignee}>{assignee}</option>
                ))}
                <option value="custom">Add New Person...</option>
              </select>
              {assignTo === 'custom' && (
                <input
                  type="text"
                  placeholder="Enter new person name"
                  value={customPersonName}
                  className={`w-full px-3 py-2 rounded border mt-2 ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                  onChange={(e) => setCustomPersonName(e.target.value)}
                />
              )}
            </div>
            
            {/* Force Convert Option */}
            <div className="mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={forceConvert}
                  onChange={(e) => setForceConvert(e.target.checked)}
                  className="mr-2"
                />
                <span className={`text-sm font-medium ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Force Convert (Re-convert existing leads)
                </span>
              </label>
              <p className={`text-xs mt-1 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Check this to convert items that have already been converted to leads
              </p>
            </div>
          </div>
        </div>
        
        {/* Selection Controls */}
        <div className={`px-6 py-3 border-b flex items-center justify-between ${
          isDarkMode ? 'border-gray-700 bg-gray-750' : 'border-gray-200 bg-gray-25'
        }`}>
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={selectedItems.length === scraperData.length && scraperData.length > 0}
                onChange={toggleSelectAll}
                className="mr-2"
              />
              <span className="text-sm font-medium">Select All</span>
            </label>
            <span className={`text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              {selectedItems.length} of {scraperData.length} selected
            </span>
          </div>
          
          {isConverting && (
            <div className="flex items-center text-blue-600">
              <FiLoader className="animate-spin h-4 w-4 mr-2" />
              <span className="text-sm">Converting... {convertedCount} completed</span>
            </div>
          )}
        </div>
        
        {/* Data List */}
        <div className="overflow-y-auto" style={{ maxHeight: '400px' }}>
          {scraperData.length === 0 ? (
            <div className="text-center py-12">
              <FiUsers className={`h-16 w-16 mx-auto mb-4 ${
                isDarkMode ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <h3 className={`text-lg font-medium mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                No scraper data available
              </h3>
              <p className={`${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Import some data first to convert to leads
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {scraperData.map((item) => {
                const { email, phone, name } = getContactInfo(item);
                const company = getCompanyInfo(item);
                const isSelected = selectedItems.includes(item._id);
                
                return (
                  <div
                    key={item._id}
                    className={`px-6 py-4 hover:${
                      isDarkMode ? 'bg-gray-700' : 'bg-gray-50'
                    } ${isSelected ? (isDarkMode ? 'bg-blue-900' : 'bg-blue-50') : ''}`}
                  >
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleItemSelection(item._id)}
                        className="mr-4"
                      />
                      
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <div className="font-medium">{name}</div>
                          <div className={`text-sm ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {company}
                          </div>
                        </div>
                        
                        <div>
                          <div className={`text-sm ${
                            isDarkMode ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            {email || 'No email'}
                          </div>
                          <div className={`text-sm ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {phone || 'No phone'}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-sm ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {item.source || item.url || 'No source'}
                          </div>
                          <div className={`text-xs ${
                            isDarkMode ? 'text-gray-500' : 'text-gray-500'
                          }`}>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className={`px-6 py-4 border-t flex items-center justify-between ${
          isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
        }`}>
          <div className={`text-sm ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {selectedItems.length} items selected for conversion
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Cancel
            </button>
            
            <button
              onClick={handleConvert}
              disabled={selectedItems.length === 0 || isConverting}
              className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center ${
                selectedItems.length === 0 || isConverting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isConverting ? (
                <>
                  <FiLoader className="animate-spin h-4 w-4 mr-2" />
                  Converting...
                </>
              ) : (
                <>
                  <FiArrowRight className="h-4 w-4 mr-2" />
                  Convert to Leads ({selectedItems.length})
                </>
              )}
            </button>
          </div>
        </div>
        
        {/* Success Message */}
        {convertedCount > 0 && !isConverting && (
          <div className={`px-6 py-3 border-t border-green-200 bg-green-50 ${
            isDarkMode ? 'bg-green-900 border-green-700' : ''
          }`}>
            <div className="flex items-center text-green-700">
              <FiCheck className="h-5 w-5 mr-2" />
              <span className="font-medium">
                Successfully converted {convertedCount} items to leads!
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConvertToLeads;