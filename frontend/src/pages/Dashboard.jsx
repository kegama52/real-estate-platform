import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeNotification from '../components/WelcomeNotification';
import { useAuth } from '../context/AuthContext';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';

/**
 * Dashboard Page - For users/agents to manage their properties and inquiries
 */

const Dashboard = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [myProperties, setMyProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [activeTab, setActiveTab] = useState('properties');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    // Load user's properties (demo data)
    const properties = SAMPLE_PROPERTIES.slice(0, 3);
    setMyProperties(properties);

    // Simulate inquiries
    setInquiries([
      {
        id: 1,
        propertyId: 1,
        propertyTitle: 'Cozy 1BR Apartment in Kajiado',
        visitorName: 'James Kipchoge',
        visitorEmail: 'james@example.com',
        visitorPhone: '254789012345',
        message: 'Interested in viewing this property next weekend.',
        date: '2026-02-14',
        status: 'unread'
      },
      {
        id: 2,
        propertyId: 2,
        propertyTitle: 'Modern 2BR Apartment in Westlands, Nairobi',
        visitorName: 'Mary Wanjiru',
        visitorEmail: 'mary@example.com',
        visitorPhone: '254723456789',
        message: 'What are your final prices? Can we negotiate?',
        date: '2026-02-13',
        status: 'read'
      }
    ]);
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEditProperty = (propertyId) => {
    // Navigate to edit property page with property ID
    navigate(`/edit-property/${propertyId}`);
  };

  const handlePromoteProperty = (propertyId) => {
    // Find the property and set promotion status
    setMyProperties(prev =>
      prev.map(p =>
        p.id === propertyId 
          ? { ...p, is_promoted: !p.is_promoted, promoted_date: new Date().toISOString() }
          : p
      )
    );
    
    // Show success message
    alert('Property promotion status updated!');
  };

  const handleDeleteProperty = (id) => {
    if (window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      setMyProperties(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleMarkAsRead = (id) => {
    setInquiries(prev =>
      prev.map(inq =>
        inq.id === id ? { ...inq, status: 'read' } : inq
      )
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <WelcomeNotification />
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-2">Welcome, {user?.first_name || 'User'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b">
          <button
            onClick={() => setActiveTab('properties')}
            className={`pb-4 px-4 font-semibold border-b-2 transition-colors ${
              activeTab === 'properties'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            My Properties ({myProperties.length})
          </button>
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`pb-4 px-4 font-semibold border-b-2 transition-colors ${
              activeTab === 'inquiries'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Inquiries ({inquiries.length})
          </button>
        </div>

        {/* Properties Tab */}
        {activeTab === 'properties' && (
          <div>
            <div className="mb-8 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Your Properties</h2>
              <button
                onClick={() => navigate('/list-property')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
              >
                + List New Property
              </button>
            </div>

            {myProperties.length > 0 ? (
              <div className="space-y-4">
                {myProperties.map(property => (
                  <div key={property.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                    <div className="flex gap-6">
                      <div className="w-40 h-40 rounded-lg overflow-hidden">
                        <img
                          src={property.images?.[0]?.image || '/images/property-placeholder.jpg'}
                          alt={property.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{property.title}</h3>
                        <p className="text-gray-600 mb-3">{property.description.substring(0, 150)}...</p>
                        
                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-600">Price</p>
                            <p className="font-bold text-green-600">KES {property.price.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Location</p>
                            <p className="font-semibold text-gray-800">{property.county_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Views</p>
                            <p className="font-semibold text-gray-800">👁️ {property.views_count}</p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => handleEditProperty(property.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handlePromoteProperty(property.id)}
                            className={`font-bold py-2 px-4 rounded transition-colors text-sm ${
                              property.is_promoted
                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                            }`}
                          >
                            {property.is_promoted ? '✓ Promoted' : 'Promote'}
                          </button>
                          <button
                            onClick={() => handleDeleteProperty(property.id)}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-600 text-lg mb-4">You haven't listed any properties yet.</p>
                <button
                  onClick={() => navigate('/list-property')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
                >
                  List Your First Property
                </button>
              </div>
            )}
          </div>
        )}

        {/* Inquiries Tab */}
        {activeTab === 'inquiries' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Property Inquiries</h2>

            {inquiries.length > 0 ? (
              <div className="space-y-4">
                {inquiries.map(inquiry => (
                  <div
                    key={inquiry.id}
                    className={`bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow border-l-4 ${
                      inquiry.status === 'unread' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{inquiry.propertyTitle}</h3>
                        <p className="text-sm text-gray-600">{inquiry.date}</p>
                      </div>
                      {inquiry.status === 'unread' && (
                        <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                          Unread
                        </span>
                      )}
                    </div>

                    <div className="bg-gray-50 rounded p-4 mb-4">
                      <p className="text-gray-700">{inquiry.message}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Name</p>
                        <p className="font-semibold text-gray-800">{inquiry.visitorName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-semibold text-gray-800 text-sm">{inquiry.visitorEmail}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-semibold text-gray-800">{inquiry.visitorPhone}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      {inquiry.status === 'unread' && (
                        <button
                          onClick={() => handleMarkAsRead(inquiry.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm"
                        >
                          Mark as Read
                        </button>
                      )}
                      <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm">
                        Contact Visitor
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-600 text-lg">No inquiries yet. Keep promoting your properties!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
