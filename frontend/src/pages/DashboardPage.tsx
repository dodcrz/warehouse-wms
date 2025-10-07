import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { Package, MapPin, Boxes, TrendingUp, AlertCircle, ShoppingCart } from 'lucide-react';

export const DashboardPage = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Warehouse Management System</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/products')}
                className="px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
              >
                Products
              </button>
              <button
                onClick={() => navigate('/locations')}
                className="px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
              >
                Locations
              </button>
              <button
                onClick={() => navigate('/inventory')}
                className="px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
              >
                Inventory
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Products</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Package className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Low Stock Items</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <AlertCircle className="text-yellow-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/products')}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <Package className="mx-auto mb-2 text-blue-600" size={32} />
              <p className="text-sm font-medium">Manage Products</p>
            </button>
            
            <button
              onClick={() => navigate('/locations')}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
            >
              <MapPin className="mx-auto mb-2 text-green-600" size={32} />
              <p className="text-sm font-medium">Manage Locations</p>
            </button>
            
            <button
              onClick={() => navigate('/inventory')}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <Boxes className="mx-auto mb-2 text-purple-600" size={32} />
              <p className="text-sm font-medium">Track Inventory</p>
            </button>
            
            <button
              onClick={() => alert('Orders page coming soon!')}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
            >
              <ShoppingCart className="mx-auto mb-2 text-yellow-600" size={32} />
              <p className="text-sm font-medium">View Orders</p>
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Product Management Card */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg shadow-lg p-8 text-white">
            <h2 className="text-2xl font-bold mb-2">Product Management</h2>
            <p className="text-blue-100 mb-4">
              Manage your product catalog with full CRUD operations. Add, edit, and track all your products.
            </p>
            <button
              onClick={() => navigate('/products')}
              className="bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Go to Products
            </button>
          </div>

          {/* Inventory Tracking Card */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg shadow-lg p-8 text-white">
            <h2 className="text-2xl font-bold mb-2">Inventory Tracking</h2>
            <p className="text-purple-100 mb-4">
              Track stock levels across multiple locations. Adjust inventory and transfer stock easily.
            </p>
            <button
              onClick={() => navigate('/inventory')}
              className="bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
            >
              Go to Inventory
            </button>
          </div>

          {/* Locations Card */}
          <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-lg shadow-lg p-8 text-white">
            <h2 className="text-2xl font-bold mb-2">Warehouse Locations</h2>
            <p className="text-green-100 mb-4">
              Organize your warehouse with custom locations. Track capacity and utilization rates.
            </p>
            <button
              onClick={() => navigate('/locations')}
              className="bg-white text-green-600 px-6 py-2 rounded-lg font-semibold hover:bg-green-50 transition-colors"
            >
              Go to Locations
            </button>
          </div>

          {/* System Info Card */}
          <div className="bg-gradient-to-r from-gray-700 to-gray-900 rounded-lg shadow-lg p-8 text-white">
            <h2 className="text-2xl font-bold mb-2">System Information</h2>
            <div className="space-y-2 text-gray-300 mb-4">
              <p>• User: {user?.email}</p>
              <p>• Role: {user?.role}</p>
              <p>• Status: Active</p>
            </div>
            <div className="text-sm text-gray-400">
              <p>Warehouse Management System v1.0</p>
            </div>
          </div>
        </div>

        {/* Getting Started Guide */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Getting Started</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-bold text-gray-900 mb-2">1. Add Products</h3>
              <p className="text-sm text-gray-600">
                Start by adding products to your catalog with SKU, name, and pricing information.
              </p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-bold text-gray-900 mb-2">2. Create Locations</h3>
              <p className="text-sm text-gray-600">
                Set up your warehouse locations (receiving, storage, picking, shipping areas).
              </p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-bold text-gray-900 mb-2">3. Track Inventory</h3>
              <p className="text-sm text-gray-600">
                Adjust stock levels, receive shipments, and transfer items between locations.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};