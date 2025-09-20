import React, { useState, useEffect } from 'react';
import { FormContainer, TextInput, SelectInput, FileInput, SubmitButton } from '../components/Components.jsx'; // Updated path

function AddService({ isDarkMode }) {
  const [serviceName, setServiceName] = useState('');
  const [description, setDescription] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [services, setServices] = useState([]);

  const serviceTypes = ['Consulting', 'Development', 'Support', 'Training'];

  // Fetch existing services on component mount
  useEffect(() => {
    fetchServices();
  }, []);

  // Function to fetch all services
  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services');
      if (response.ok) {
        const data = await response.json();
        setServices(data);
      } else {
        console.error('Failed to fetch services');
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleSubmit = async (formData, endpoint) => {
    setLoading(true);
    setMessage('');
    try {
      const requestBody = new FormData();
      for (const key in formData) {
        requestBody.append(key, formData[key]);
      }
      const response = await fetch(`/api/${endpoint}`, {
        method: 'POST',
        body: requestBody,
      });
      const contentType = response.headers.get('content-type');
      let data = {};
      if (response.ok) {
        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        }
        setMessage(`Successfully added ${endpoint.split('/').pop()}!`);
        // Refresh the services list after adding a new service
        fetchServices();
      } else {
        try {
          data = await response.json();
        } catch (e) {
          throw new Error(response.statusText || 'Server error occurred.');
        }
        throw new Error(data.message || 'Something went wrong.');
      }
    } catch (error) {
      setMessage('Error submitting data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const formData = { serviceName, description, serviceType, image };
    handleSubmit(formData, 'services');
    setServiceName('');
    setDescription('');
    setServiceType('');
    setImage(null);
  };

  return (
    <div className={`container mx-auto p-4 ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
      <FormContainer title="Add New Service" isDarkMode={isDarkMode} message={message} loading={loading}>
        <form onSubmit={onSubmit}>
          <TextInput label="Service Title" id="serviceName" value={serviceName} onChange={(e) => setServiceName(e.target.value)} isDarkMode={isDarkMode} />
          <TextInput label="Description" id="description" value={description} onChange={(e) => setDescription(e.target.value)} isDarkMode={isDarkMode} />
          <SelectInput label="Service Type" id="serviceType" value={serviceType} onChange={(e) => setServiceType(e.target.value)} options={serviceTypes} isDarkMode={isDarkMode} />
          <FileInput label="Upload Image" id="serviceImage" onChange={(e) => setImage(e.target.files[0])} isDarkMode={isDarkMode} />
          <SubmitButton label="Add Service" loading={loading} isDarkMode={isDarkMode} />
        </form>
      </FormContainer>
      
      {/* Services Dashboard */}
      <div className={`mt-8 p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Services Dashboard</h2>
        
        {services.length === 0 ? (
          <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>No services added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service) => (
              <div key={service._id} className={`p-4 rounded-lg shadow-md ${isDarkMode ? 'bg-gray-600' : 'bg-white'}`}>
                {service.image && (
                  <img 
                    src={service.image} 
                    alt={service.serviceName} 
                    className="w-full h-40 object-cover rounded-md mb-3"
                  />
                )}
                <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{service.serviceName}</h3>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mt-2`}>{service.description}</p>
                <div className={`mt-2 inline-block px-3 py-1 rounded-full text-xs ${isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-800'}`}>
                  {service.serviceType}
                </div>
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
                  Added on {new Date(service.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AddService;