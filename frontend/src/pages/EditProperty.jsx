import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';

/**
 * EditProperty Page - For editing existing property listings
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

const EditProperty = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { propertyId } = useParams();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [property, setProperty] = useState(null);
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

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Load property data
    const foundProperty = SAMPLE_PROPERTIES.find(p => p.id === parseInt(propertyId));
    if (foundProperty) {
      setProperty(foundProperty);
      setFormData({
        title: foundProperty.title,
        description: foundProperty.description,
        county: foundProperty.county_name,
        price: foundProperty.price,
        category: foundProperty.property_type,
        bedrooms: foundProperty.bedrooms || '',
        bathrooms: foundProperty.bathrooms || '',
        square_feet: foundProperty.square_feet || '',
      });
    }
  }, [propertyId, isAuthenticated, navigate]);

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
      // Validate form data
      if (!formData.title || !formData.description || !formData.county || !formData.price || !formData.category) {
        alert('Please fill in all required fields');
        setLoading(false);
        return;
      }

      // Simulate API call to update property
      console.log('Updating property:', { id: propertyId, ...formData });
      
      setSuccessMessage('Property updated successfully!');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Error updating property:', err);
      alert('Error updating property. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-600 text-lg">Property not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Property</h1>
          <p className="text-gray-600">Update your property details below</p>
        </div>
      </section>

      {/* Form */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            {successMessage && (
              <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Property Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                  placeholder="e.g., Cozy 2BR Apartment"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                  placeholder="Describe your property in detail..."
                ></textarea>
              </div>

              {/* County */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">County *</label>
                <select
                  name="county"
                  value={formData.county}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                >
                  <option value="">Select a county</option>
                  {KENYAN_COUNTIES.map(county => (
                    <option key={county.id} value={county.name}>{county.name}</option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Price (KES) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                  placeholder="e.g., 5000000"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Property Type *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                >
                  <option value="">Select a category</option>
                  {PROPERTY_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Bedrooms</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                  placeholder="Number of bedrooms"
                />
              </div>

              {/* Bathrooms */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Bathrooms</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                  placeholder="Number of bathrooms"
                />
              </div>

              {/* Square Feet */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">Square Feet</label>
                <input
                  type="number"
                  name="square_feet"
                  value={formData.square_feet}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
                  placeholder="e.g., 1500"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-6 rounded-lg transition-colors text-lg"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-colors text-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EditProperty;
