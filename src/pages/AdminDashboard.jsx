import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Users, FileText, CheckCircle, Clock, Trash2, Check } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch Resources
      const resourcesQuery = query(collection(db, 'resources'));
      const resourcesSnap = await getDocs(resourcesQuery);
      const resData = [];
      resourcesSnap.forEach(doc => {
        resData.push({ id: doc.id, ...doc.data() });
      });
      setResources(resData);

      // Fetch Users (Simulated count for demo, typically requires cloud functions or tracking)
      const usersQuery = query(collection(db, 'users'));
      const usersSnap = await getDocs(usersQuery);
      setUsersCount(usersSnap.size);

    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      const resourceRef = doc(db, 'resources', id);
      await updateDoc(resourceRef, { status: 'approved' });
      fetchData(); // Refresh list
    } catch (error) {
      console.error("Error approving resource:", error);
    }
  };

  const pendingResources = resources.filter(r => r.status === 'pending');
  const approvedResources = resources.filter(r => r.status === 'approved');

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Platform overview and management.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-blue-50 p-4 rounded-xl mr-4">
              <Users className="h-8 w-8 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Users</p>
              <p className="text-2xl font-bold text-slate-900">{usersCount}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-purple-50 p-4 rounded-xl mr-4">
              <FileText className="h-8 w-8 text-purple-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Resources</p>
              <p className="text-2xl font-bold text-slate-900">{resources.length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-yellow-50 p-4 rounded-xl mr-4">
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Pending</p>
              <p className="text-2xl font-bold text-slate-900">{pendingResources.length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center">
            <div className="bg-green-50 p-4 rounded-xl mr-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Approved</p>
              <p className="text-2xl font-bold text-slate-900">{approvedResources.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Pending Approvals */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-900">Pending Approvals</h2>
                <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full">
                  {pendingResources.length} requests
                </span>
              </div>
              
              {loading ? (
                <div className="p-8 text-center text-slate-500">Loading...</div>
              ) : pendingResources.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {pendingResources.map(resource => (
                    <li key={resource.id} className="p-6 hover:bg-slate-50 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-slate-900">{resource.title}</h3>
                        <p className="text-sm text-slate-500 mb-1">By: {resource.authorEmail}</p>
                        <div className="flex space-x-2 text-xs">
                          <span className="bg-slate-100 px-2 py-1 rounded text-slate-600">{resource.category}</span>
                          <span className="bg-slate-100 px-2 py-1 rounded text-slate-600">{resource.ageGroup}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 w-full md:w-auto mt-4 md:mt-0">
                        <button 
                          onClick={() => handleApprove(resource.id)}
                          className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg font-medium transition-colors"
                        >
                          <Check className="h-4 w-4 mr-1" /> Approve
                        </button>
                        <button className="flex-1 md:flex-none flex items-center justify-center px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-medium transition-colors">
                          <Trash2 className="h-4 w-4 mr-1" /> Reject
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-8 text-center text-slate-500">
                  <CheckCircle className="h-12 w-12 text-green-200 mx-auto mb-3" />
                  <p>All caught up! No pending approvals.</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions / Recent Users (Placeholder) */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-sm font-medium text-slate-700">
                  Manage Categories
                </button>
                <button className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-sm font-medium text-slate-700">
                  Post Global Announcement
                </button>
                <button className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-sm font-medium text-slate-700">
                  View Analytics Report
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
