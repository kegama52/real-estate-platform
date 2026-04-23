import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';
import MpesaPaymentModal from './MpesaPaymentModal';

/**
 * PropertyDetail Component
 * Displays comprehensive details of a single property
 * Includes images gallery, payment integration, and inquiry form
 */

const PropertyDetail = () => {
  const { slug } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const inquiryFormRef = useRef(null);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  useEffect(() => {
    fetchPropertyDetails();
  }, [slug]);

  const fetchPropertyDetails = async () => {
    try {
      setLoading(true);
      
      // First try API
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_API_URL}/api/properties/${slug}/`
        );
        setProperty(response.data);
        setError(null);
        return;
      } catch (apiError) {
        console.log('API failed, using sample data...');
      }
      
      // Fallback to sample data
      const foundProperty = SAMPLE_PROPERTIES.find(p => p.slug === slug);
      if (foundProperty) {
        setProperty(foundProperty);
        setError(null);
      } else {
        setError('Property not found');
      }
    } catch (err) {
      setError('Failed to load property details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInquiryClick = () => {
    if (inquiryFormRef.current) {
      inquiryFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        inquiryFormRef.current.querySelector('input[type="text"]')?.focus();
      }, 500);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/properties/${property.id}/inquiries/`,
        inquiryForm,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`
          }
        }
      );
      alert('Inquiry sent successfully!');
      setInquiryForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      alert('Failed to send inquiry');
      console.error(err);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (error) {
    return <div className="text-center text-red-600 py-10">{error}</div>;
  }

  if (!property) {
    return <div className="text-center text-gray-600 py-10">Property not found</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{property.title}</h1>
          <p className="text-gray-600 text-lg">
            📍 {property.county_name || property.county?.name}
            {(property.sub_county_name || property.sub_county?.name) && `, ${property.sub_county_name || property.sub_county?.name}`}
            {(property.area_name || property.area?.name) && `, ${property.area_name || property.area?.name}`}
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Images Gallery - Left Side */}
          <div className="lg:col-span-2">
            
            {/* Main Image */}
            <div className="bg-gray-300 rounded-lg overflow-hidden mb-4 h-96 group">
              {property.images?.length > 0 && property.images[selectedImage]?.image ? (
                <img
                  src={property.images[selectedImage]?.image}
                  alt={`${property.title} image ${selectedImage + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-400 to-gray-500 text-white" 
                   style={{ display: property.images?.length > 0 && property.images[selectedImage]?.image ? 'none' : 'flex' }}>
                <div className="text-center">
                  <p className="text-6xl mb-3">🏠</p>
                  <p className="text-xl">Property Image</p>
                </div>
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {property.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto mb-6">
                {property.images.map((image, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx ? 'border-blue-600' : 'border-gray-300'
                    }`}
                  >
                    <img
                      src={image.image}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Property Description */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {property.description}
              </p>
            </div>

            {/* Features */}
            {property.features?.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Features & Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {property.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-blue-600">✓</span>
                      <span className="text-gray-700">{feature.feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Property Details Grid */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Property Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {property.bedrooms !== null && (
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl">🛏️</p>
                    <p className="text-lg font-bold text-gray-900">{property.bedrooms}</p>
                    <p className="text-gray-600">Bedrooms</p>
                  </div>
                )}
                {property.bathrooms !== null && (
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl">🛁</p>
                    <p className="text-lg font-bold text-gray-900">{property.bathrooms}</p>
                    <p className="text-gray-600">Bathrooms</p>
                  </div>
                )}
                {property.square_feet && (
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl">📐</p>
                    <p className="text-lg font-bold text-gray-900">{property.square_feet}</p>
                    <p className="text-gray-600">Sq. Feet</p>
                  </div>
                )}
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl">📂</p>
                  <p className="text-lg font-bold text-gray-900">{property.category?.name}</p>
                  <p className="text-gray-600">Type</p>
                </div>
              </div>
            </div>

            {/* Location Details */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Location Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-600 font-medium">County:</span>
                  <span className="text-gray-900 font-semibold">{property.county_name || property.county?.name}</span>
                </div>
                {property.sub_county_name && (
                  <div className="flex justify-between border-b pb-3">
                    <span className="text-gray-600 font-medium">Sub-County:</span>
                    <span className="text-gray-900 font-semibold">{property.sub_county_name || property.sub_county?.name}</span>
                  </div>
                )}
                {property.area_name && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-medium">Area:</span>
                    <span className="text-gray-900 font-semibold">{property.area_name || property.area?.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Right Side */}
          <div>
            
            {/* Price Box */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg shadow-lg p-6 mb-6 sticky top-4">
              <p className="text-sm font-semibold mb-2 opacity-90">PRICE</p>
              <h3 className="text-4xl font-bold mb-4">{formatPrice(property.price)}</h3>
              <p className="text-blue-100 text-sm mb-6">Price per unit in KES</p>
              
              {property.status === 'available' && (
                <>
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-lg transition-colors mb-3"
                  >
                    Buy Now (M-Pesa)
                  </button>
                  <button
                    onClick={handleInquiryClick}
                    className="w-full bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-4 rounded-lg transition-colors mb-3"
                  >
                    Make Inquiry
                  </button>
                  <button className="w-full bg-blue-700 hover:bg-blue-900 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                    Schedule Viewing
                  </button>
                </>
              )}
              
              {property.status !== 'available' && (
                <p className="text-center text-blue-100 font-semibold">
                  Status: {property.status.toUpperCase()}
                </p>
              )}
            </div>

            {/* Agent Contact */}
            {property.agent && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Listed By</h3>
                <div className="space-y-3">
                  <p className="font-bold text-gray-900 text-lg">{property.agent_name || property.agent.name}</p>
                  <p className="text-sm text-gray-600">{property.agent.user_type || 'Real Estate Agent'}</p>
                  
                  <div className="flex items-center gap-2 text-blue-600 font-semibold">
                    <span>📞</span>
                    <a href={`tel:${property.agent.phone_number}`}>
                      {property.agent.phone_number}
                    </a>
                  </div>
                  
                  {property.agent.email && (
                    <div className="flex items-center gap-2 text-blue-600 font-semibold">
                      <span>📧</span>
                      <a href={`mailto:${property.agent.email}`}>
                        {property.agent.email}
                      </a>
                    </div>
                  )}
                </div>
                <button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mt-4 transition-colors">
                  Contact Agent
                </button>
              </div>
            )}

            {/* Quick Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-semibold px-3 py-1 rounded-full text-sm ${
                    property.status === 'available' ? 'bg-green-100 text-green-700' :
                    property.status === 'sold' ? 'bg-red-100 text-red-700' :
                    property.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {property.status?.charAt(0).toUpperCase() + property.status?.slice(1)}
                  </span>
                </div>
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Views:</span>
                  <span className="font-semibold">👁️ {property.views_count || 0}</span>
                </div>
                <div className="flex justify-between pb-3 border-b">
                  <span className="text-gray-600">Listed:</span>
                  <span className="font-semibold">
                    {new Date(property.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per Sq.Ft:</span>
                  <span className="font-semibold text-blue-600">
                    KES {property.square_feet ? Math.round(property.price / property.square_feet) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Inquiry Form */}
        <div ref={inquiryFormRef} className="mt-12 bg-white rounded-lg shadow p-8 scroll-mt-20">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Make an Inquiry</h2>
          <p className="text-gray-600 mb-6">Fill out the form below to inquire about this property</p>
          <form onSubmit={handleInquirySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="text"
              placeholder="Your Name"
              value={inquiryForm.name}
              onChange={(e) => setInquiryForm(prev => ({ ...prev, name: e.target.value }))}
              required
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <input
              type="email"
              placeholder="Your Email"
              value={inquiryForm.email}
              onChange={(e) => setInquiryForm(prev => ({ ...prev, email: e.target.value }))}
              required
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <input
              type="tel"
              placeholder="Your Phone"
              value={inquiryForm.phone}
              onChange={(e) => setInquiryForm(prev => ({ ...prev, phone: e.target.value }))}
              required
              className="col-span-2 md:col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <textarea
              placeholder="Your Message"
              value={inquiryForm.message}
              onChange={(e) => setInquiryForm(prev => ({ ...prev, message: e.target.value }))}
              rows={5}
              className="col-span-2 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Send Inquiry
            </button>
          </form>
        </div>
      </div>

      <MpesaPaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={property.price}
        transactionType="property_purchase"
        onSuccess={() => {
          alert('Payment received. We will contact you shortly to finalize the purchase.');
        }}
      />
    </div>
  );
};

export default PropertyDetail;
