import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ListProperty Page - For agents and users to list properties
 */

const KENYAN_COUNTIES = [
  { id: 1, name: 'Baringo' }, { id: 2, name: 'Bomet' }, { id: 3, name: 'Bungoma' },
  { id: 4, name: 'Busia' }, { id: 5, name: 'Calibri' }, { id: 6, name: 'Elgeyo Marakwet' },
  { id: 7, name: 'Embu' }, { id: 8, name: 'Garissa' }, { id: 9, name: 'Homa Bay' },
  { id: 10, name: 'Isiolo' }, { id: 11, name: 'Kajiado' }, { id: 12, name: 'Kakamega' },
  { id: 13, name: 'Kericho' }, { id: 14, name: 'Kiambu' }, { id: 15, name: 'Kilifi' },
  { id: 16, name: 'Kirinyaga' }, { id: 17, name: 'Kisii' }, { id: 18, name: 'Kisumu' },
  { id: 19, name: 'Kitui' }, { id: 20, name: 'Kwale' }, { id: 21, name: 'Laikipia' },
  { id: 22, name: 'Lamu' }, { id: 23, name: 'Machakos' }, { id: 24, name: 'Makueni' },
  { id: 25, name: 'Mandera' }, { id: 26, name: 'Mara' }, { id: 27, name: 'Marsabit' },
  { id: 28, name: 'Meru' }, { id: 29, name: 'Migori' }, { id: 30, name: 'Mombasa' },
  { id: 31, name: 'Murang\'a' }, { id: 32, name: 'Nairobi' }, { id: 33, name: 'Nakuru' },
  { id: 34, name: 'Nandi' }, { id: 35, name: 'Narok' }, { id: 36, name: 'Nyamira' },
  { id: 37, name: 'Nyandarua' }, { id: 38, name: 'Nyeri' }, { id: 39, name: 'Samburu' },
  { id: 40, name: 'Siaya' }, { id: 41, name: 'Solai' }, { id: 42, name: 'Taita Taveta' },
  { id: 43, name: 'Tana River' }, { id: 44, name: 'Tharaka Nithi' }, { id: 45, name: 'Trans Nzoia' },
  { id: 46, name: 'Turkana' }, { id: 47, name: 'Uasin Gishu' }, { id: 48, name: 'Vihiga' },
  { id: 49, name: 'Wajir' }, { id: 50, name: 'West Pokot' }
];

const PROPERTY_CATEGORIES = [
  { id: 1, name: 'Residential' },
  { id: 2, name: 'Commercial' },
  { id: 3, name: 'Industrial' },
  { id: 4, name: 'Land' }
];

const ListProperty = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    county: '',
    price: '',
    category: '',
    bedrooms: '',
    bathrooms: '',
    square_feet: '',
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-6">
            You must be logged in to list a property.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors mb-2"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/register')}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded transition-colors"
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate API call
      console.log('Listing property:', formData);
      setSuccessMessage('Property listed successfully! You can manage it from your dashboard.');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Error listing property:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (!price) return '';
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">List Your Property</h1>
          <p className="text-gray-600 mb-8">
            Fill in the details below to list your property on RealEstateKE
          </p>

          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg mb-6">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Property Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Modern 3BR House in Karen"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your property in detail..."
                required
                rows="5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* County */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                County *
              </label>
              <select
                name="county"
                value={formData.county}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select County</option>
                {KENYAN_COUNTIES.map(county => (
                  <option key={county.id} value={county.name}>
                    {county.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Category</option>
                {PROPERTY_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Price (KES) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g., 5000000"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {formData.price && (
                <p className="text-sm text-gray-600 mt-2">
                  Formatted: {formatPrice(parseInt(formData.price))}
                </p>
              )}
            </div>

            {/* Property Details Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Bedrooms
                </label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Bathrooms
                </label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Sq Ft
                </label>
                <input
                  type="number"
                  name="square_feet"
                  value={formData.square_feet}
                  onChange={handleChange}
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Listing...' : 'List Property'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ListProperty;
