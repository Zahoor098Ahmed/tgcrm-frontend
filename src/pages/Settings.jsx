// import React, { useState } from 'react';
// import { FormContainer, TextInput, SubmitButton } from '../components/Components.jsx'; // Updated path

// function Settings({ isDarkMode }) {
//   const [countryName, setCountryName] = useState('');
//   const [languageName, setLanguageName] = useState('');
//   const [databaseName, setDatabaseName] = useState('');
//   const [serviceTypeName, setServiceTypeName] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState('');

//   const handleSubmit = async (formData, endpoint) => {
//     setLoading(true);
//     setMessage('');
//     try {
//       const response = await fetch(`/api/${endpoint}`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(formData),
//       });
//       const contentType = response.headers.get('content-type');
//       let data = {};
//       if (response.ok) {
//         if (contentType && contentType.includes('application/json')) {
//           data = await response.json();
//         }
//         setMessage(`Successfully added ${endpoint.split('/').pop()}!`);
//       } else {
//         try {
//           data = await response.json();
//         } catch (e) {
//           throw new Error(response.statusText || 'Server error occurred.');
//         }
//         throw new Error(data.message || 'Something went wrong.');
//       }
//     } catch (error) {
//       setMessage('Error submitting data: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const forms = [
//     { title: 'Add New Country', state: countryName, setState: setCountryName, endpoint: 'settings/countries', label: 'Country Name', id: 'countryName' },
//     { title: 'Add New Programming Language', state: languageName, setState: setLanguageName, endpoint: 'settings/programming-languages', label: 'Language Name', id: 'languageName' },
//     { title: 'Add New Database', state: databaseName, setState: setDatabaseName, endpoint: 'settings/databases', label: 'Database Name', id: 'databaseName' },
//     { title: 'Add New Service Type', state: serviceTypeName, setState: setServiceTypeName, endpoint: 'settings/service-types', label: 'Service Type Name', id: 'serviceTypeName' },
//   ];

//   return (
//     <div className={`p-8 rounded-2xl shadow-2xl w-full max-w-lg mx-auto ${isDarkMode ? 'bg-gray-800/70 backdrop-blur-lg border border-white/20 text-white' : 'bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-800'}`}>
//       <h2 className="text-3xl font-extrabold mb-6 text-center">Settings</h2>
//       <div className="grid grid-cols-1 gap-6">
//         {forms.map((form, index) => (
//           <FormContainer key={index} title={form.title} isDarkMode={isDarkMode} message={message} loading={loading}>
//             <form onSubmit={(e) => {
//               e.preventDefault();
//               handleSubmit({ [form.id]: form.state }, form.endpoint);
//               form.setState('');
//             }}>
//               <TextInput label={form.label} id={form.id} value={form.state} onChange={(e) => form.setState(e.target.value)} isDarkMode={isDarkMode} />
//               <SubmitButton label={`Add ${form.label.split(' ')[0]}`} loading={loading} isDarkMode={isDarkMode} />
//             </form>
//           </FormContainer>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default Settings;