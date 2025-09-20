import React from 'react';

const EmployeeDetailsModal = ({ employee, onClose, isDarkMode }) => {
  if (!employee) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className={`rounded-lg shadow-xl max-w-3xl w-full transform transition-all duration-300 ease-out ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} flex justify-between items-center`}>
          <h3 className="text-2xl font-bold">{employee.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Employee Details */}
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className="text-lg font-semibold mb-4">Employee Details</h4>
              <div className="space-y-3">
                <div className="flex">
                  <span className="font-medium w-32">Employee ID:</span>
                  <span>{employee.employeeId}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Email:</span>
                  <span>{employee.email}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Department:</span>
                  <span>{employee.department}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Title:</span>
                  <span>{employee.title}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Level:</span>
                  <span className="capitalize">{employee.level}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${employee.status === 'in' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {employee.status === 'in' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className="text-lg font-semibold mb-4">Personal Information</h4>
              <div className="space-y-3">
                <div className="flex">
                  <span className="font-medium w-32">Age:</span>
                  <span>{employee.age}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Address:</span>
                  <span>{employee.address}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-32">Joined:</span>
                  <span>{new Date(employee.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`px-6 py-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} flex justify-end`}>
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-150 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'}`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetailsModal;