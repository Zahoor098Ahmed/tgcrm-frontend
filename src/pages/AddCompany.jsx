import React, { useState, useEffect } from 'react';
import { FormContainer, TextInput, SelectInput, FileInput, SubmitButton } from '../components/Components.jsx'; // Updated path

function AddCompany({ isDarkMode }) {
  const [companyName, setCompanyName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [country, setCountry] = useState('');
  const [logo, setLogo] = useState(null);
  const [totalEmployees, setTotalEmployees] = useState('');
  const [industry, setIndustry] = useState('');
  const [services, setServices] = useState('');
  const [products, setProducts] = useState('');
  const [website, setWebsite] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [email, setEmail] = useState('');
  const [selectedIndividuals, setSelectedIndividuals] = useState([{ individual: '', designation: '' }]);
  const [availableIndividuals, setAvailableIndividuals] = useState([]);
  const [documents, setDocuments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const countries = ['USA', 'Canada', 'UK', 'Pakistan', 'Germany'];
  const industries = ['IT', 'Healthcare', 'Finance', 'Retail', 'Education'];

  // Fetch individuals from backend
  useEffect(() => {
    const fetchIndividuals = async () => {
      try {
        const response = await fetch('/api/individuals');
        if (response.ok) {
          const individuals = await response.json();
          setAvailableIndividuals(individuals.map(ind => ({
            id: ind._id,
            name: `${ind.firstName} ${ind.lastName}`
          })));
        } else {
          console.error('Failed to fetch individuals');
          setMessage('Failed to load individuals');
        }
      } catch (error) {
        console.error('Error fetching individuals:', error);
        setMessage('Error loading individuals');
      }
    };
    fetchIndividuals();
  }, []);



  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const formData = new FormData();
      formData.append('companyName', companyName);
      formData.append('startDate', startDate);
      formData.append('country', country);
      if (logo) formData.append('logo', logo);
      formData.append('totalEmployees', totalEmployees);
      formData.append('industry', industry);
      formData.append('services', services);
      formData.append('products', products);
      formData.append('website', website);
      formData.append('linkedIn', linkedIn);
      formData.append('email', email);
      formData.append('selectedIndividuals', JSON.stringify(selectedIndividuals.filter(item => item.individual && item.designation)));
      
      documents.forEach((doc) => {
        formData.append('documents', doc);
      });
      
      const response = await fetch('/api/companies', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
         setMessage('Successfully added company!');
         // Reset form
         setCompanyName('');
         setStartDate('');
         setCountry('');
         setLogo(null);
         setTotalEmployees('');
         setIndustry('');
         setServices('');
         setProducts('');
         setWebsite('');
         setLinkedIn('');
         setEmail('');
         setSelectedIndividuals([{ individual: '', designation: '' }]);
         setDocuments([]);
       } else {
         const errorData = await response.json();
         setMessage('Error: ' + (errorData.message || 'Failed to add company'));
       }
     } catch (error) {
       console.error('Error submitting form:', error);
       setMessage('Error: ' + error.message);
     } finally {
       setLoading(false);
     }
  };

  return (
    <div className={`container mx-auto p-2 sm:p-4 md:p-6 lg:p-8 min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'}`}>
      <FormContainer title="Add New Company" isDarkMode={isDarkMode} message={message} loading={loading}>
        <form onSubmit={onSubmit}>
          <TextInput label="Company Name" id="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} isDarkMode={isDarkMode} />
          <TextInput label="Start Date" id="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" isDarkMode={isDarkMode} />
          <TextInput label="Country" id="country" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Type country name" isDarkMode={isDarkMode} />
          <FileInput label="Upload Logo" id="companyLogo" onChange={(e) => setLogo(e.target.files[0])} isDarkMode={isDarkMode} />
          <TextInput label="Total Employees" id="totalEmployees" value={totalEmployees} onChange={(e) => setTotalEmployees(e.target.value)} type="number" isDarkMode={isDarkMode} />
          <TextInput label="Industry" id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Type industry name" isDarkMode={isDarkMode} />
          <TextInput label="Services (comma-separated)" id="services" value={services} onChange={(e) => setServices(e.target.value)} placeholder="e.g., Web Development, SEO" isDarkMode={isDarkMode} />
          <TextInput label="Products (comma-separated)" id="products" value={products} onChange={(e) => setProducts(e.target.value)} placeholder="e.g., CRM Software, Analytics Tool" isDarkMode={isDarkMode} />
          <TextInput label="Website" id="website" value={website} onChange={(e) => setWebsite(e.target.value)} type="url" placeholder="https://www.example.com" isDarkMode={isDarkMode} />
          <TextInput label="LinkedIn Profile" id="linkedIn" value={linkedIn} onChange={(e) => setLinkedIn(e.target.value)} type="url" placeholder="https://linkedin.com/company/..." isDarkMode={isDarkMode} />
          <TextInput label="Email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" isDarkMode={isDarkMode} />
          <div className="mb-4 sm:mb-6">
            <label className={`block text-sm sm:text-base font-bold mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Add Individuals with Designations:
            </label>
            <div className="space-y-3">
              {selectedIndividuals.map((item, index) => (
                <div key={`individual-${index}-${item.individual || 'empty'}`} className="flex gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Individual Name"
                    value={item.individual}
                    onChange={(e) => {
                      const newSelected = [...selectedIndividuals];
                      newSelected[index].individual = e.target.value;
                      setSelectedIndividuals(newSelected);
                    }}
                    className={`flex-1 shadow-sm border rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400
                      ${isDarkMode ? 'bg-gray-700/50 text-white border-gray-600' : 'bg-gray-100/50 text-gray-700 border-gray-300'}`}
                  />
                  <input
                    type="text"
                    placeholder="Designation"
                    value={item.designation}
                    onChange={(e) => {
                      const newSelected = [...selectedIndividuals];
                      newSelected[index].designation = e.target.value;
                      setSelectedIndividuals(newSelected);
                    }}
                    className={`flex-1 shadow-sm border rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400
                      ${isDarkMode ? 'bg-gray-700/50 text-white border-gray-600' : 'bg-gray-100/50 text-gray-700 border-gray-300'}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newSelected = selectedIndividuals.filter((_, i) => i !== index);
                      setSelectedIndividuals(newSelected);
                    }}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setSelectedIndividuals([...selectedIndividuals, { individual: '', designation: '' }])}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
              >
                Add Individual
              </button>
            </div>
          </div>
          <div className="mb-4 sm:mb-6">
            <label className={`block text-sm sm:text-base font-bold mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Upload Documents:
            </label>
            <input
              type="file"
              multiple
              onChange={(e) => setDocuments(Array.from(e.target.files))}
              className={`shadow-sm border rounded-lg w-full py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400
                ${isDarkMode ? 'bg-gray-700/50 text-white border-gray-600' : 'bg-gray-100/50 text-gray-700 border-gray-300'}`}
            />
            {documents.length > 0 && (
              <div className="mt-2">
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Selected files:</p>
                <ul className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {documents.map((file, index) => (
                    <li key={`doc-${index}-${file.name}`}>• {file.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <SubmitButton label="Add Company" loading={loading} isDarkMode={isDarkMode} />
        </form>
      </FormContainer>
    </div>
  );
}

export default AddCompany;