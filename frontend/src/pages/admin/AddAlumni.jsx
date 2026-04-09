import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from 'xlsx';

const AddAlumni = () => {
  const navigate = useNavigate();
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    profile: {
      basicInfo: {
        department: ''
      },
      academic: {
        graduationYear: ''
      }
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/admin/add-alumni`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('userToken')}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add alumni');
      }

      alert('Alumni added successfully!');
      navigate('/alumni-list');
    } catch (error) {
      console.error('Error:', error);
      alert(`Error adding alumni: ${error.message}`);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      // Read file as binary string instead of arrayBuffer
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          const data = event.target.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          console.log('Parsed data:', jsonData); // Debug log

          if (jsonData.length === 0) {
            alert('No data found in the Excel file. Please make sure you have data in the correct format.');
            return;
          }

          const requiredFields = ['name', 'email', 'password'];
          const missingFields = [];

          // Check for required fields in the first row
          for (const field of requiredFields) {
            if (!jsonData[0].hasOwnProperty(field)) {
              missingFields.push(field);
            }
          }

          if (missingFields.length > 0) {
            alert(`The Excel file is missing required columns: ${missingFields.join(', ')}. Please use the template.`);
            return;
          }

          const formattedAlumni = jsonData.map(alumni => ({
            name: String(alumni.name || '').trim(),
            email: String(alumni.email || '').trim(),
            password: String(alumni.password || ''),
            profile: {
              basicInfo: {
                department: String(alumni.department || '').trim()
              },
              academic: {
                graduationYear: String(alumni.graduationYear || '').trim()
              }
            }
          }));

          console.log('Formatted alumni:', formattedAlumni); // Debug log

          const response = await fetch(`${import.meta.env.VITE_API_URL}/admin/add-alumni-bulk`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('userToken')}`
            },
            body: JSON.stringify({ alumni: formattedAlumni }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to add alumni');
          }

          const result = await response.json();
          console.log('Bulk upload result:', result);
          
          if (result.results && result.results.failed && result.results.failed.length > 0) {
            alert(`Added ${result.results.success.length} alumni. Failed to add ${result.results.failed.length} alumni.`);
          } else {
            alert('All alumni added successfully!');
          }
          
          setShowBulkUploadModal(false);
          navigate('/alumni-list');
        } catch (error) {
          console.error('Error processing file:', error);
          alert('Failed to process Excel file: ' + error.message);
        }
      };

      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        alert('Failed to read file. Please try again.');
      };

      reader.readAsBinaryString(file);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to upload file: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/90 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
            Add New Alumni
          </h1>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/alumni-list')}
              className="flex items-center px-4 py-2 text-gray-700 bg-white rounded-lg shadow hover:bg-gray-50"
            >
              Back to List
            </button>
            <button
              onClick={() => setShowBulkUploadModal(true)}
              className="flex items-center px-4 py-2 text-white bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow hover:opacity-90"
            >
              Bulk Upload
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <input
                  type="text"
                  required
                  className="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  required
                  className="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  type="password"
                  required
                  className="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Department</label>
                <input
                  type="text"
                  required
                  className="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.profile.basicInfo.department}
                  onChange={(e) => setFormData({
                    ...formData,
                    profile: {
                      ...formData.profile,
                      basicInfo: {
                        ...formData.profile.basicInfo,
                        department: e.target.value
                      }
                    }
                  })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Graduation Year</label>
                <input
                  type="text"
                  required
                  className="mt-1 w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.profile.academic.graduationYear}
                  onChange={(e) => setFormData({
                    ...formData,
                    profile: {
                      ...formData.profile,
                      academic: {
                        ...formData.profile.academic,
                        graduationYear: e.target.value
                      }
                    }
                  })}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 text-white bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg hover:opacity-90"
            >
              Add Alumni
            </button>
          </form>
        </div>

        {/* Bulk Upload Modal */}
        {showBulkUploadModal && (
          <div className="fixed inset-0 z-50">
            {/* Backdrop with blur */}
            <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"></div>
            
            {/* Modal Content */}
            <div className="relative h-full flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-8 transform transition-all animate-fade-in">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
                    Bulk Upload Alumni
                  </h3>
                  <button 
                    onClick={() => setShowBulkUploadModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                    <p className="text-sm text-gray-600">
                      Upload an Excel file (.xlsx) containing alumni information. Make sure the file follows the required format.
                    </p>
                  </div>
                  
                  <div className="relative">
                    <input
                      type="file"
                      accept=".xlsx"
                      onChange={handleFileUpload}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:bg-gray-50"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t">
                    <a 
                      href="/templates/alumni-template.xlsx" 
                      download
                      className="inline-flex items-center text-blue-600 font-medium"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Template
                    </a>
                   
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddAlumni;
