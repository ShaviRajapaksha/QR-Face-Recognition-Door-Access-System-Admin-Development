import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const PlanLimitsSettings = () => {
  const [planLimits, setPlanLimits] = useState([]);

  useEffect(() => {
    fetchPlanLimits();
  }, []);

  const fetchPlanLimits = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/plan-limits', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlanLimits(response.data);
    } catch (error) {
      toast.error('Failed to fetch plan limits');
    }
  };

  const handleUpdate = async (packageType, limits) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/admin/plan-limits/${packageType}`, limits, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Plan limits updated successfully');
    } catch (error) {
      toast.error('Failed to update plan limits');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100 mb-4">Package Limits</h2>
      {planLimits.map((plan) => (
        <div key={plan.packageType} className="bg-white dark:bg-slate-700 p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4 text-gray-800 dark:text-slate-100">{plan.packageType} Package</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-slate-200">Max Admins</label>
              <input
                type="number"
                value={plan.maxAdmins}
                onChange={(e) => {
                  setPlanLimits(planLimits.map(p => 
                    p.packageType === plan.packageType 
                      ? {...p, maxAdmins: parseInt(e.target.value)} 
                      : p
                  ));
                }}
                className="w-full p-2 border rounded dark:bg-slate-600 dark:border-slate-500 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-slate-200">Max Doors</label>
              <input
                type="number"
                value={plan.maxDoors}
                onChange={(e) => {
                  setPlanLimits(planLimits.map(p =>
                    p.packageType === plan.packageType
                      ? {...p, maxDoors: parseInt(e.target.value)}
                      : p
                  ));
                }}
                className="w-full p-2 border rounded dark:bg-slate-600 dark:border-slate-500 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-slate-200">Max Users</label>
              <input
                type="number"
                value={plan.maxUsers}
                onChange={(e) => {
                  setPlanLimits(planLimits.map(p =>
                    p.packageType === plan.packageType
                      ? {...p, maxUsers: parseInt(e.target.value)}
                      : p
                  ));
                }}
                className="w-full p-2 border rounded dark:bg-slate-600 dark:border-slate-500 dark:text-slate-100"
              />
            </div>
          </div>
          <button
            onClick={() => handleUpdate(plan.packageType, plan)}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Save Changes
          </button>
        </div>
      ))}
    </div>
  );
};

export default PlanLimitsSettings;
