import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { BiError } from "react-icons/bi";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10; // Set maximum users per page
  const navigate = useNavigate();

  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    userId: '',
    email: '',
    password: ''
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [emailUnique, setEmailUnique] = useState(null);
  const [userIdUnique, setUserIdUnique] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [userIdError, setUserIdError] = useState('');
  // Add these new state variables at the top of the component
  const [doors, setDoors] = useState([]);
  const [selectedDoors, setSelectedDoors] = useState([]);

  // Add this useEffect hook to fetch doors when modal opens
  useEffect(() => {
    const fetchDoors = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/doors', {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setDoors(response.data.doors || []);
      } catch (err) {
        console.error("Error fetching doors:", err);
        toast.error('Error loading door list');
      }
    };

    if (isModalVisible) {
      fetchDoors();
    }
  }, [isModalVisible]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/users', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });
        console.log("users",response)

        // Sort users by createdAt descending
      const sortedUsers = [...response.data].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      
      setUsers(sortedUsers);
      setFilteredUsers(sortedUsers);
      setLoading(false);

      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error('Error fetching users');
      }
    };

    fetchUsers();
  }, []);

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = users.filter(
      (user) =>
        user.firstName.toLowerCase().includes(query) ||
        user.lastName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.userId.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
    setCurrentPage(1); // Reset to the first page on a new search
  };

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setNewUser((prevUser) => ({
      ...prevUser,
      [name]: value,
    }));

    const token = localStorage.getItem('token');

    if (name === 'email') {
      try {
        const response = await axios.get(`/api/users/check-email?email=${value}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });
        if (value.includes('@')) {
          setEmailUnique(true);
          setEmailError('');
          if (!response.data.isUnique) {
            setEmailUnique(false);
            setEmailError('Email is already taken');
          }
        } else {
          setEmailUnique(false);
          setEmailError('Please enter a valid email address');
        }
      } catch (error) {
        console.error('Error checking email uniqueness', error);
        toast.error('Error checking email uniqueness');
      }
    }

    if (name === 'userId') {
      try {
        const response = await axios.get(`/api/users/check-userId?userId=${value}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });
        setUserIdUnique(response.data.isUnique);
        setUserIdError(response.data.isUnique ? '' : 'User ID already in use');
      } catch (error) {
        console.error('Error checking user ID uniqueness', error);
        toast.error('Error checking user ID uniqueness');
      }
    }
  };

// Update the handleSubmit function to assign doors after user creation
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const token = localStorage.getItem('token');
    
    // 1st API Call: Create User
    const userResponse = await axios.post('/api/users/register', newUser, {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });

    // 2nd API Call: Create Door Permissions
    if (selectedDoors.length > 0) {
      const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format
      
      await axios.post(`/api/permission-requests/make`, {
        permissions: selectedDoors.map(doorId => ({
          user: userResponse.data._id,
          door: doorId,
          date: today,
          status: 'Approved',
          defaultAccess: true
        }))
      }, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
    }

    // Reset form and state
    setIsModalVisible(false);
    setNewUser({
      firstName: '',
      lastName: '',
      userId: '',
      email: '',
      password: ''
    });
    setSelectedDoors([]);

    // Refresh user list
    const response = await axios.get('/api/users', {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });

    const sortedUsers = [...response.data].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    setUsers(sortedUsers);
    setFilteredUsers(sortedUsers);
    
    toast.success(`User created${selectedDoors.length > 0 ? ' with door permissions' : ''}`);

  } catch (err) {
    console.error(err);
    toast.error(err.response?.data?.message || 'Error creating user');
  }
};

  const handleRowClick = (id) => {
    navigate(`/users/${id}`);
  };

  if (loading) return <Spinner />;
  if (error) return <p>Error: {error}</p>;

  // Calculate pagination indices
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  // Handle pagination
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };
  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="p-4 border dark:border-none rounded-lg shadow-sm bg-white dark:bg-slate-600">
      <ToastContainer />
      {/* Search and Add Button */}
      <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-semibold dark:text-slate-100 mb-4">User List</h2>
      
      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="Search by name, email, or user ID"
          value={searchQuery}
          onChange={handleSearch}
          className="border dark:border-none px-4 py-2 rounded w-80 dark:bg-slate-700 dark:text-slate-100"
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={() => setIsModalVisible(true)}
        >
           Add User
        </button>
      </div>
      </div>
      <table className="w-full mt-4 bg-white dark:bg-slate-700 shadow-md rounded-lg overflow-hidden">
        <thead>
          <tr className="text-left bg-gray-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <th className="p-4 border-b border-gray-300 dark:border-slate-400">Full Name</th>
            <th className="p-4 border-b border-gray-300 dark:border-slate-400">Email</th>
            <th className="p-4 border-b border-gray-300 dark:border-slate-400">User ID</th>
            <th className="p-4 border-b border-gray-300 dark:border-slate-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentUsers.map((user, index) => (
            <tr
              key={user._id}
              className={`hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 ${
                index === currentUsers.length - 1 ? "rounded-b-md" : ""
              }`}
            >
              <td className="p-3 border-t border-gray-200 dark:border-slate-500">
                {user.firstName} {user.lastName}
              </td>
              <td className="p-3 border-t border-gray-200 dark:border-slate-500">{user.email}</td>
              <td className="p-3 border-t border-gray-200 dark:border-slate-500">{user.userId}</td>
              <td className="p-3 border-t border-gray-200 dark:border-slate-500">
                <button
                  className="text-blue-400"
                  onClick={() => handleRowClick(user._id)}
                >
                  Manage
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className={`px-4 py-2 rounded ${
            currentPage === 1 ? 'bg-gray-200 text-gray-400 dark:bg-slate-500 cursor-not-allowed' : 'bg-blue-600 dark:bg-slate-800 text-white hover:bg-blue-700'
          }`}
        >
          Previous
        </button>
        <div className="flex items-center">
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              onClick={() => setCurrentPage(index + 1)}
              className={`px-3 py-1 mx-1 rounded ${
                currentPage === index + 1 ? 'bg-blue-700 dark:bg-slate-800 text-white' : 'bg-gray-200 dark:bg-slate-500 dark:text-gray-100 text-gray-600 hover:bg-gray-300'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className={`px-4 py-2 rounded ${
            currentPage === totalPages ?  'bg-gray-200 text-gray-400 dark:bg-slate-500 cursor-not-allowed' : 'bg-blue-600 dark:bg-slate-800 text-white hover:bg-blue-700'
          }`}
        >
          Next
        </button>
      </div>
      <Modal isVisible={isModalVisible} onClose={() => setIsModalVisible(false)}>
        <h2 className="text-xl text-slate-700 dark:text-slate-200 font-bold mb-4">Add New User</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-slate-700 dark:text-slate-200">First Name</label>
            <input
              type="text"
              name="firstName"
              value={newUser.firstName}
              placeholder='John'
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2  dark:bg-slate-600 dark:text-slate-100 focus:ring-blue-400"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 dark:text-slate-200">Last Name</label>
            <input
              type="text"
              name="lastName"
              value={newUser.lastName}
              placeholder='Smith'
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2  dark:bg-slate-600 dark:text-slate-100 focus:ring-blue-400"
              required
            />
          </div>
          <div className="mb-4 relative">
            <label className="block text-gray-700 dark:text-slate-200">Email</label>
            <input
              type="email"
              name="email"
              value={newUser.email}
              placeholder='johnsmith@gmail.com'
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2  dark:bg-slate-600 dark:text-slate-100 focus:ring-blue-400"
              required
            />
            {emailUnique !== null && (
              <span className="absolute right-3 top-10 transform -translate-y-1/2 text-lg">
                {emailUnique ? (
                  <FaCheckCircle className="text-green-500" />
                ) : (
                  <FaTimesCircle className="text-red-500" />
                )}
              </span>
            )}
            {emailError && (
              <p className="text-red-500 mt-1 flex items-center">
                <BiError className="mr-1" /> {emailError}
              </p>
            )}
          </div>
<div className="mb-6">
  <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-3">
    Door Access
    <span className="text-gray-400 ml-2">(Select one or multiple)</span>
  </label>

  {/* Door grid */}
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto p-1">
    {doors.filter(door => 
      door.doorCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      door.roomName.toLowerCase().includes(searchQuery.toLowerCase())
    ).map(door => (
      <div
        key={door._id}
        onClick={() => {
          setSelectedDoors(prev => 
            prev.includes(door._id)
              ? prev.filter(id => id !== door._id)
              : [...prev, door._id]
          );
        }}
        className={`p-4 rounded-xl border-2 cursor-pointer transition-all
          ${selectedDoors.includes(door._id)
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
            : 'border-gray-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-slate-400'}
          `}
      >
        <div className="flex items-start">
          <div className={`shrink-0 w-4 h-4 mt-1 mr-3 border rounded-sm flex items-center justify-center
            ${selectedDoors.includes(door._id)
              ? 'bg-blue-500 border-blue-500'
              : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-500'}
            `}>
            {selectedDoors.includes(door._id) && (
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-slate-100">
              {door.doorCode}
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              {door.roomName}
              <span className="block text-xs mt-1 text-blue-500 dark:text-blue-300">
                {door.location}
              </span>
            </p>
          </div>
        </div>
      </div>
    ))}
  </div>

  {/* Selected counter */}
  <div className="mt-3 text-sm text-gray-500 dark:text-slate-400">
    {selectedDoors.length} door{selectedDoors.length !== 1 && 's'} selected
  </div>
</div>
          <div className="mb-4 relative">
            <label className="block text-gray-700 dark:text-slate-200">User ID</label>
            <input
              type="text"
              name="userId"
              value={newUser.userId}
              placeholder='InSP/yyyy/xxx/xxx'
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2  dark:bg-slate-600 dark:text-slate-100 focus:ring-blue-400"
              required
            />
            {userIdUnique !== null && (
              <span className="absolute right-3 top-10 transform -translate-y-1/2 text-lg">
                {userIdUnique ? <FaCheckCircle className="text-green-500" /> : <FaTimesCircle className="text-red-500" />}
              </span>
            )}
            {userIdError && (
              <p className="text-red-500 mt-1 flex items-center">
                <BiError className="mr-1" /> {userIdError}
              </p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 dark:text-slate-200">Password</label>
            <input
              type="password"
              name="password"
              value={newUser.password}
              placeholder='******'
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2  dark:bg-slate-600 dark:text-slate-100 focus:ring-blue-400"
              required
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              className="bg-gray-500 w-20 dark:bg-slate-500 text-white px-4 py-2 rounded mr-2"
              onClick={() => setIsModalVisible(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`w-20 px-4 py-2 rounded ${!emailUnique || !userIdUnique ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 text-white'}`}
              disabled={!emailUnique || !userIdUnique} // Disable submit if email or userId is not unique
            >
              Create
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserList;