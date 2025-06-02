import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiAlertTriangle, FiClipboard, FiTrash2 } from 'react-icons/fi';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Use a hard-coded value or import from a config file instead of process.env
const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:5000';

const ApiTokens = () => {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newToken, setNewToken] = useState(null);
  const [formData, setFormData] = useState({
    expiresAt: '',
    note: ''
  });
  const [formErrors, setFormErrors] = useState({});
  
  // State for managing the confirmation modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tokenToRevoke, setTokenToRevoke] = useState(null);

  useEffect(() => {
    fetchTokens();
  }, []);

  const fetchTokens = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      // Use relative URL instead of absolute URL with base
      const response = await axios.get('/api/tokens', {
        headers: { 
          Authorization: `Bearer ${token}` 
        }
      });
      setTokens(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tokens:', error);
      toast.error('Failed to load API tokens: ' + (error.response?.data?.message || 'Unknown error'));
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.expiresAt) {
      errors.expiresAt = 'Expiration date is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const authToken = localStorage.getItem('token');
      
      if (!authToken) {
        toast.error('Authentication required. Please log in again.');
        return;
      }
      
      // Format the request data
      const requestData = {
        note: formData.note
      };
      
      // Only include expiresAt if it's not empty
      if (formData.expiresAt) {
        // Set the expiration to the end of the selected day (23:59:59)
        const expirationDate = new Date(formData.expiresAt);
        expirationDate.setHours(23, 59, 59, 999);
        requestData.expiresAt = expirationDate.toISOString();
      }
      
      console.log("Sending token request:", requestData);
      
      const response = await axios.post(
        '/api/tokens',
        requestData,
        {
          headers: { 
            Authorization: `Bearer ${authToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      setNewToken(response.data.token);
      toast.success('API token created successfully');
      
      // Reset form
      setFormData({ expiresAt: '', note: '' });
      setFormErrors({});
      
      fetchTokens();
    } catch (error) {
      console.error('Error creating token:', error);
      toast.error('Failed to create API token: ' + (error.response?.data?.message || 'Server error'));
    }
  };

  // Open the confirmation modal
  const openRevokeConfirmation = (id) => {
    setTokenToRevoke(id);
    setIsModalOpen(true);
  };

  // Close the confirmation modal without taking action
  const closeModal = () => {
    setIsModalOpen(false);
    setTokenToRevoke(null);
  };

  // Confirm token revocation
  const confirmRevoke = () => {
    if (tokenToRevoke) {
      revokeToken(tokenToRevoke);
      setIsModalOpen(false);
      setTokenToRevoke(null);
    }
  };

  // Execute the token revocation
  const revokeToken = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/tokens/${id}/revoke`,
        {},
        {
          headers: { 
            Authorization: `Bearer ${token}` 
          }
        }
      );
      toast.success('Token revoked successfully');
      fetchTokens();
    } catch (error) {
      console.error('Error revoking token:', error);
      toast.error('Failed to revoke token: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.info('Token copied to clipboard');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No expiration';
    
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleString(undefined, options);
  };

  return (
    <div className="flex h-full dark:bg-slate-700">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <div className="p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
            API Token Management
          </h2>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4 dark:text-white">Create New API Token</h2>
            
            <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
                {/* Note Field */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Note (optional)
                    </label>
                    <input
                    type="text"
                    name="note"
                    value={formData.note}
                    onChange={handleInputChange}
                    placeholder="e.g., Client A API Access"
                    className="p-2 border border-gray-300 rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white w-64"
                    />
                </div>

                {/* Expiration Field - now required again */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Expiration Date (required)
                    </label>
                    <input
                        type="date"
                        name="expiresAt"
                        value={formData.expiresAt}
                        onChange={handleInputChange}
                        className="p-2 border border-gray-300 rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white w-64"
                        required
                    />
                    {formErrors.expiresAt && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.expiresAt}</p>
                    )}
                </div> 

                {/* Submit Button */}
                <div>
                    <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 mt-6"
                    >
                    Generate Token
                    </button>
                </div>
            </form>
            
            {newToken && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md dark:bg-green-900 dark:border-green-700">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium text-green-800 dark:text-green-200">Token Generated Successfully</h3>
                  <button
                    onClick={() => copyToClipboard(newToken.token)}
                    className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 flex items-center gap-1"
                  >
                    <FiClipboard /> Copy
                  </button>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 break-all font-mono bg-gray-100 dark:bg-gray-800 p-2 rounded">
                  {newToken.token}
                </p>
                <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                  <FiAlertTriangle /> Store this token securely as it won't be shown again.
                </p>
              </div>
            )}
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
            <h2 className="text-xl font-semibold p-6 border-b dark:text-white dark:border-slate-700">Existing API Tokens</h2>
            
            {loading ? (
              <div className="p-6 text-center text-gray-600 dark:text-gray-400">Loading tokens...</div>
            ) : tokens.length === 0 ? (
              <div className="p-6 text-center text-gray-600 dark:text-gray-400">No API tokens found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-slate-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Note</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Created</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Expires</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-slate-600">
                    {tokens.map((token) => (
                      <tr key={token._id} className="dark:text-gray-200">
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{token.note || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {formatDate(token.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {formatDate(token.expiresAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {token.revoked ? (
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs dark:bg-red-900 dark:text-red-200">Revoked</span>
                          ) : new Date() > new Date(token.expiresAt) ? (
                            <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs dark:bg-orange-900 dark:text-orange-200">Expired</span>
                          ) : (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs dark:bg-green-900 dark:text-green-200">Active</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {!token.revoked && (
                            <button
                              onClick={() => openRevokeConfirmation(token._id)}
                              className="text-red-600 hover:text-red-800 flex items-center gap-1"
                            >
                              <FiTrash2 /> Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Add the ConfirmationModal component */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white dark:bg-slate-700 p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold mb-4 dark:text-slate-200">Confirm Revoke</h2>
            <p className="mb-4 dark:text-slate-300">
                Are you sure you want to revoke this token? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-4">
                <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                Cancel
                </button>
                <button
                onClick={confirmRevoke}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                Revoke
                </button>
            </div>
            </div>
        </div>
        )}
      <ToastContainer />
    </div>
  );
};

export default ApiTokens;
