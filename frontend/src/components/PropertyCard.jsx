import { useState } from 'react';
import { Link } from 'react-router-dom';
import PropertyInquiryModal from './PropertyInquiryModal';
import MpesaPaymentModal from './MpesaPaymentModal';

const PropertyCard = ({ property, onImageError }) => {
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [imageError, setImageError] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const primaryImage = property.images?.find((img) => img.is_primary) || property.images?.[0];
  const imageSrc = primaryImage?.image || null;

  const handleImageError = (event) => {
    setImageError(true);
    onImageError?.(property.id, event);
  };

  return (
    <article className="group relative bg-white/90 rounded-3xl border border-white/70 shadow-[0_18px_40px_rgba(15,23,42,0.12)] hover:shadow-[0_24px_60px_rgba(15,23,42,0.18)] transition-all duration-300 overflow-hidden transform hover:-translate-y-1 backdrop-blur">
      <div className="relative bg-slate-200 h-64 overflow-hidden">
        {imageError || !imageSrc ? (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
            <div className="text-center">
              <p className="text-slate-700 font-semibold">No Image</p>
            </div>
          </div>
        ) : (
          <img
            src={imageSrc}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={handleImageError}
          />
        )}

        {property.is_featured && (
          <div className="absolute top-3 right-3 bg-amber-400 text-slate-900 px-3 py-1 rounded-full text-xs font-bold">
            Featured
          </div>
        )}

        <div
          className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white ${
            property.status === 'available'
              ? 'bg-emerald-600'
              : property.status === 'sold'
                ? 'bg-rose-600'
                : property.status === 'rented'
                  ? 'bg-sky-600'
                  : 'bg-slate-500'
          }`}
        >
          {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
        </div>

        <div className="absolute bottom-3 right-3 bg-slate-900/70 text-white px-3 py-1 rounded-lg text-xs font-semibold">
          {property.views_count} views
        </div>

        <div className="absolute bottom-3 left-3 bg-white/90 text-slate-900 px-3 py-1 rounded-lg text-xs font-bold">
          {formatPrice(property.price)}
        </div>
      </div>

      <div className="p-5">
        <Link to={`/property/${property.slug}`}>
          <h3 className="text-lg font-bold text-slate-800 hover:text-teal-700 transition-colors mb-2 line-clamp-2">
            {property.title}
          </h3>
        </Link>

        <p className="text-sm text-slate-600 mb-3">
          {property.county?.name}, Kenya
          {property.sub_county && ` - ${property.sub_county.name}`}
        </p>

        <div className="mb-3 flex flex-wrap gap-2">
          <span className="inline-block bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-xs font-semibold">
            {property.category?.name}
          </span>
          {property.features?.slice(0, 2).map((feature) => (
            <span
              key={feature.id}
              className="inline-block bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-semibold"
            >
              {feature.feature}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 text-center text-sm">
          {property.bedrooms !== null && (
            <div className="bg-slate-100 p-2 rounded-lg">
              <p className="font-semibold text-slate-800">{property.bedrooms}</p>
              <p className="text-xs text-slate-600">Beds</p>
            </div>
          )}
          {property.bathrooms !== null && (
            <div className="bg-slate-100 p-2 rounded-lg">
              <p className="font-semibold text-slate-800">{property.bathrooms}</p>
              <p className="text-xs text-slate-600">Baths</p>
            </div>
          )}
          {property.square_feet && (
            <div className="bg-slate-100 p-2 rounded-lg">
              <p className="font-semibold text-slate-800">{property.square_feet}</p>
              <p className="text-xs text-slate-600">Sqft</p>
            </div>
          )}
        </div>

        <p className="text-slate-600 text-sm mb-4 line-clamp-2">{property.description}</p>

        {property.agent && (
          <div className="flex items-center gap-2 mb-4 pb-4 border-t border-slate-200 pt-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center text-white font-bold">
              {property.agent.name?.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800">{property.agent.name || property.agent_name}</p>
              <p className="text-xs text-slate-500">{property.agent.phone_number}</p>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Link
            to={`/property/${property.slug}`}
            className="flex-1 bg-teal-700 hover:bg-teal-800 text-white font-bold py-2 px-4 rounded-lg transition-colors text-center text-sm"
          >
            View Details
          </Link>
          <button
            onClick={() => setShowInquiryModal(true)}
            className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2 px-4 rounded-lg transition-colors text-sm"
          >
            Enquire
          </button>
        </div>

        {property.status === 'available' && (
          <div className="mt-3">
            <button
              onClick={() => setShowPaymentModal(true)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"
            >
              Buy Now (M-Pesa)
            </button>
            {paymentSuccess && (
              <p className="text-xs text-emerald-700 mt-2">
                Payment received. We will contact you shortly.
              </p>
            )}
          </div>
        )}

        <PropertyInquiryModal
          isOpen={showInquiryModal}
          onClose={() => setShowInquiryModal(false)}
          property={property}
        />

        <MpesaPaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          amount={property.price}
          transactionType="property_purchase"
          onSuccess={() => setPaymentSuccess(true)}
        />
      </div>
    </article>
  );
};

export default PropertyCard;
