import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BookOpen, Users, Activity, TrendingUp, Plus, ArrowRight, Server } from 'lucide-react';
import Layout from './Layout';
import { booksAPI, healthAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    booksByCategory: [],
    recentBooks: []
  });
  const [serverStatus, setServerStatus] = useState('Checking...');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats and health check in parallel
      const [statsRes, healthRes] = await Promise.all([
        booksAPI.getStats(),
        healthAPI.check()
      ]);

      setStats(statsRes.data.data);
      setServerStatus(healthRes.data.database === 'Connected' ? 'Online' : 'Offline');
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setServerStatus('Offline');
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all ${link ? 'cursor-pointer' : ''}`}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
          </div>
          <div className={`${color} p-3 rounded-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      {link && (
        <Link to={link} className="block bg-gray-50 px-6 py-3 text-sm font-medium text-blue-600 hover:bg-gray-100 flex items-center justify-between transition-colors">
          View all <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6 animate-fadeIn">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white">
          <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.nama || 'User'}!</h1>
          <p className="text-blue-100">Here's your book management overview.</p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard
                title="Total Books"
                value={stats.totalBooks}
                icon={BookOpen}
                color="bg-blue-500"
                link="/books"
              />
              <StatCard
                title="Total Users"
                value={stats.totalUsers}
                icon={Users}
                color="bg-green-500"
              />
              <StatCard
                title="Server Status"
                value={serverStatus}
                icon={Activity}
                color={serverStatus === 'Online' ? 'bg-emerald-500' : 'bg-red-500'}
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/books/add"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Add New Book
                </Link>
                <Link
                  to="/books"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  <BookOpen className="w-5 h-5" />
                  View All Books
                </Link>
              </div>
            </div>

            {/* Books by Category */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Books by Category</h2>
              {stats.booksByCategory.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {stats.booksByCategory.map((item, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600">{item.count}</p>
                      <p className="text-sm text-gray-600 mt-1">{item.kategori}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No books added yet.</p>
              )}
            </div>

            {/* Recent Books */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Recent Books</h2>
                <Link to="/books" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              {stats.recentBooks.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentBooks.map((book) => (
                    <div key={book.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div>
                        <h3 className="font-medium text-gray-800">{book.judul}</h3>
                        <p className="text-sm text-gray-500">{book.penulis}</p>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                        {book.kategori}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No books added yet.</p>
              )}
            </div>

            {/* System Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Server className="w-5 h-5" />
                System Information
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Database</p>
                  <p className="text-sm font-medium text-gray-800 mt-1">MySQL</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Frontend</p>
                  <p className="text-sm font-medium text-gray-800 mt-1">React</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Backend</p>
                  <p className="text-sm font-medium text-gray-800 mt-1">Node.js + Express</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Auth</p>
                  <p className="text-sm font-medium text-gray-800 mt-1">JWT</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
