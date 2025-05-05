import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';

const PermissionModal = ({ 
  isVisible, 
  onClose, 
  user, 
  doors 
}) => {
  const [permissionType, setPermissionType] = useState('door');
  const [selectedGates, setSelectedGates] = useState([]);
  const [selectedDoorLocation, setSelectedDoorLocation] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    date: '',
    inTime: '',
    outTime: ''
  });
  console.log("PermissionModal doors", doors);
  const now = new Date();
  const currentDate = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().slice(0, 5);

  const [formData, setFormData] = useState({
    door: '',
    date: currentDate,
    inTime: '',
    outTime: '',
    message: ''
  });

  const togglePermissionType = () => {
    setPermissionType(prev => prev === 'door' ? 'gate' : 'door');
    setFormData(prev => ({ ...prev, door: '' }));
    setSelectedGates([]);
  };

  const validateTimes = () => {
    const errors = {};
    const { date, inTime, outTime } = formData;

    if (date < currentDate) {
      errors.date = "Cannot select a date in the past";
    }

    if (date === currentDate && inTime < currentTime) {
      errors.inTime = "In time cannot be in the past for today's date";
    }

    if (inTime && outTime && outTime <= inTime) {
      errors.outTime = "Out time must be after in time";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'door') {
      const selectedDoor = doors.find(door => door._id === value);
      setSelectedDoorLocation(selectedDoor?.location || '');
    }
  };

  const handleGateSelection = (gateId) => {
    setSelectedGates(prev => 
      prev.includes(gateId) 
        ? prev.filter(id => id !== gateId) 
        : [...prev, gateId]
    );
  };

  const handleSubmit = async () => {
    if (permissionType === 'door' && !formData.door) {
      toast.error("Please select a door");
      return;
    }

    if (permissionType === 'gate' && selectedGates.length === 0) {
      toast.error("Please select at least one gate");
      return;
    }

    if (permissionType === 'door' && !validateTimes()) {
      toast.error("Please fix validation errors");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      
      if (permissionType === 'door') {
        await axios.post('/api/permission-requests/make', {
          user: user._id,
          door: formData.door,
          date: formData.date,
          inTime: formData.inTime,
          outTime: formData.outTime,
          message: formData.message,
          status: 'Approved'
        }, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
      } else {
        await Promise.all(selectedGates.map(gateId => 
          axios.post('/api/permission-requests/make', {
            user: user._id,
            door: gateId,
            date: currentDate,
            inTime: '00:00',
            outTime: '23:59',
            message: formData.message,
            status: 'Approved'
          }, {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          })
        ));
      }
      
      toast.success(`Permission request${selectedGates.length > 1 ? 's' : ''} submitted!`);
      onClose();
      resetForm();
    } catch (err) {
      console.error("Error submitting request:", err);
      toast.error("Failed to submit permission request");
    }
  };

  const resetForm = () => {
    setFormData({
      door: '',
      date: currentDate,
      inTime: '',
      outTime: '',
      message: ''
    });
    setSelectedGates([]);
    setSelectedDoorLocation('');
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-700 rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">
            Create Permission Request
          </h2>
          <div className="flex items-center">
            <span className={`mr-2 ${permissionType === 'door' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}>
              Door
            </span>
            <button
              onClick={togglePermissionType}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                permissionType === 'gate' ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  permissionType === 'gate' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`ml-2 ${permissionType === 'gate' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}>
              Gate
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-slate-700 dark:text-slate-200 mb-2">
              User ID
            </label>
            <input
              type="text"
              value={user?.userId || ''}
              className="w-full px-4 py-2 border rounded-lg bg-gray-100 dark:bg-slate-600 dark:text-slate-100"
              disabled
            />
          </div>

          {permissionType === 'door' ? (
            <>
              <div>
                <label className="block text-slate-700 dark:text-slate-200 mb-2">
                  Door Access
                </label>
                <select
                  name="door"
                  value={formData.door}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none dark:bg-slate-600 dark:text-slate-100"
                  required
                >
                  <option value="">Select Door</option>
                  {doors
                    ?.filter(door => door.doorType === 'Door')
                    .map(door => (
                      <option key={door._id} value={door._id}>
                        {door.doorCode} - {door.roomName}
                      </option>
                    ))}
                </select>
                {selectedDoorLocation && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Location: {selectedDoorLocation}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-200 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  min={currentDate}
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg dark:bg-slate-600 dark:text-slate-100"
                  required
                />
                {validationErrors.date && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.date}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 dark:text-slate-200 mb-2">
                    In Time
                  </label>
                  <input
                    type="time"
                    name="inTime"
                    min={formData.date === currentDate ? currentTime : undefined}
                    value={formData.inTime}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg dark:bg-slate-600 dark:text-slate-100"
                    required
                  />
                  {validationErrors.inTime && (
                    <p className="text-red-500 text-sm mt-1">{validationErrors.inTime}</p>
                  )}
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-200 mb-2">
                    Out Time
                  </label>
                  <input
                    type="time"
                    name="outTime"
                    min={formData.inTime || undefined}
                    value={formData.outTime}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg dark:bg-slate-600 dark:text-slate-100"
                    required
                  />
                  {validationErrors.outTime && (
                    <p className="text-red-500 text-sm mt-1">{validationErrors.outTime}</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-slate-700 dark:text-slate-200 mb-2">
                Gate Access (Select one or more)
              </label>
              <div className="max-h-60 overflow-y-auto border rounded-lg dark:border-slate-600 bg-white dark:bg-slate-800 p-2">
                {doors
                  ?.filter(door => door.doorType === 'Gate')
                  .map(gate => (
                    <div 
                      key={gate._id} 
                      className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded cursor-pointer"
                      onClick={() => handleGateSelection(gate._id)}
                    >
                      <input
                        type="checkbox"
                        checked={selectedGates.includes(gate._id)}
                        onChange={() => handleGateSelection(gate._id)}
                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <label className="ml-2 text-slate-700 dark:text-slate-300">
                        {gate.doorCode} - {gate.roomName} ({gate.location})
                      </label>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-700 dark:text-slate-200 mb-2">
              Message {permissionType === 'gate' && '(Optional)'}
            </label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg dark:bg-slate-600 dark:text-slate-100"
              rows="3"
              placeholder={permissionType === 'gate' ? "Enter reason for gate access" : "Enter message"}
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button
              onClick={() => {
                onClose();
                resetForm();
              }}
              className="px-4 py-2 bg-gray-500 dark:bg-slate-500 text-white rounded hover:bg-gray-600 dark:hover:bg-slate-400"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionModal;