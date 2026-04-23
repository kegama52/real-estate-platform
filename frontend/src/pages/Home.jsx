import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import PropertyCard from '../components/PropertyCard';
import PropertySearch from '../components/PropertySearch';
import WelcomeNotification from '../components/WelcomeNotification';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';
import * as propertyService from '../services/propertyService';

const Home = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isShowingResults, setIsShowingResults] = useState(false);
  const [lastSearchFilters, setLastSearchFilters] = useState({});
  const [externalSearchUrl, setExternalSearchUrl] = useState('');
  const [readyToBuy, setReadyToBuy] = useState([]);
  const [readyLoading, setReadyLoading] = useState(true);
  const [readyError, setReadyError] = useState(null);
  const [readyPage, setReadyPage] = useState(1);
  const [readyHasNext, setReadyHasNext] = useState(false);
  const [readyHasPrev, setReadyHasPrev] = useState(false);
  const readyPageSize = 6;

  useEffect(() => {
    const featured = SAMPLE_PROPERTIES.filter((p) => p.is_featured).slice(0, 6);
    setFeaturedProperties(featured);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchReadyToBuy();
  }, [readyPage]);

  const fetchReadyToBuy = async () => {
    try {
      setReadyLoading(true);
      const data = await propertyService.getProperties({
        status: 'available',
        page: readyPage,
        page_size: readyPageSize,
      });
      const items = data.results || data || [];
      setReadyToBuy(items);
      setReadyHasNext(Boolean(data.next));
      setReadyHasPrev(Boolean(data.previous));
      setReadyError(null);
    } catch (err) {
      const available = SAMPLE_PROPERTIES.filter((p) => p.status === 'available');
      const start = (readyPage - 1) * readyPageSize;
      const paged = available.slice(start, start + readyPageSize);
      setReadyToBuy(paged);
      setReadyHasNext(start + readyPageSize < available.length);
      setReadyHasPrev(readyPage > 1);
      setReadyError(null);
    } finally {
      setReadyLoading(false);
    }
  };

  const handleSearch = async (filters) => {
    try {
      setLoading(true);
      setIsShowingResults(true);
      setLastSearchFilters(filters);
      const data = await propertyService.getProperties(filters);
      setProperties(data.results || data);
      setExternalSearchUrl(data.external_search_url || '');
    } catch (err) {
      let filtered = [...SAMPLE_PROPERTIES];

      if (filters.min_price) {
        filtered = filtered.filter((p) => p.price >= filters.min_price);
      }
      if (filters.max_price) {
        filtered = filtered.filter((p) => p.price <= filters.max_price);
      }
      if (filters.county) {
        filtered = filtered.filter((p) => p.county_name.toLowerCase().includes(filters.county.toLowerCase()));
      }
      if (filters.category) {
        filtered = filtered.filter((p) => p.category_name.toLowerCase().includes(filters.category.toLowerCase()));
      }
      if (filters.bedrooms) {
        filtered = filtered.filter((p) => p.bedrooms >= parseInt(filters.bedrooms, 10));
      }

      setProperties(filtered);
      setExternalSearchUrl('');
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleFallback = () => {
    if (externalSearchUrl) {
      window.open(externalSearchUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const location = lastSearchFilters.county_name || 'Kenya';
    const category = lastSearchFilters.category || 'property';
    const bedrooms = lastSearchFilters.bedrooms ? `${lastSearchFilters.bedrooms}+ bedrooms` : '';
    const minPrice = lastSearchFilters.min_price ? `min KES ${lastSearchFilters.min_price}` : '';
    const maxPrice = lastSearchFilters.max_price ? `max KES ${lastSearchFilters.max_price}` : '';

    const searchText = [
      `${category} for sale or rent`,
      location,
      bedrooms,
      minPrice,
      maxPrice
    ]
      .filter(Boolean)
      .join(' ');

    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(searchText)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="min-h-screen">
      <WelcomeNotification />
      <Hero onSearchClick={() => window.scrollTo({ top: 620, behavior: 'smooth' })} />

      <section className="px-4 pt-10 pb-6">
        <PropertySearch onSearch={handleSearch} />
      </section>

      {isShowingResults && (
        <section className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Search Results</h2>
              <p className="text-lg text-slate-600 mb-6">
                Found {properties.length} propert{properties.length === 1 ? 'y' : 'ies'}
              </p>
              <button
                onClick={() => {
                  setIsShowingResults(false);
                  setProperties([]);
                }}
                className="text-teal-700 hover:text-teal-800 font-semibold underline"
              >
                Back to Featured Properties
              </button>
            </div>

            {loading && (
              <div className="text-center py-12">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-700"></div>
                </div>
              </div>
            )}

            {!loading && properties.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onImageError={(_id, event) => {
                      if (event?.target) {
                        event.target.src = '/images/property-placeholder.jpg';
                      }
                    }}
                  />
                ))}
              </div>
            )}

            {!loading && properties.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-6 py-8 rounded-xl text-center">
                <p className="text-lg font-semibold mb-2">No properties found</p>
                <p className="mb-4">Try adjusting your search filters.</p>
                <button
                  onClick={handleGoogleFallback}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-5 rounded-lg transition duration-300"
                >
                  Search Similar Listings on Google
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {!isShowingResults && (
        <section className="py-14 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Featured Properties</h2>
              <p className="text-xl text-slate-600">Discover handpicked properties across Kenya</p>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-6 py-4 rounded-xl text-center">
                {error}
              </div>
            )}

            {featuredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onImageError={(_id, event) => {
                      if (event?.target) {
                        event.target.src = '/images/property-placeholder.jpg';
                      }
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-700"></div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {!isShowingResults && (
        <section className="py-14 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Ready to Buy Now</h2>
              <p className="text-xl text-slate-600">Available properties with instant M-Pesa checkout</p>
            </div>

            {readyError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-6 py-4 rounded-xl text-center mb-6">
                {readyError}
              </div>
            )}

            {readyLoading && (
              <div className="text-center py-12">
                <div className="inline-block">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-700"></div>
                </div>
              </div>
            )}

            {!readyLoading && readyToBuy.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {readyToBuy.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onImageError={(_id, event) => {
                      if (event?.target) {
                        event.target.src = '/images/property-placeholder.jpg';
                      }
                    }}
                  />
                ))}
              </div>
            ) : (
              !readyLoading && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-6 py-8 rounded-xl text-center">
                  <p className="text-lg font-semibold mb-2">No properties ready for instant purchase</p>
                  <p>Check back soon for new listings.</p>
                </div>
              )
            )}

            {!readyLoading && (readyHasPrev || readyHasNext) && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  onClick={() => setReadyPage((p) => Math.max(1, p - 1))}
                  disabled={!readyHasPrev}
                  className="bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-800 font-semibold py-2 px-4 rounded-lg"
                >
                  Previous
                </button>
                <span className="text-slate-600 font-semibold">Page {readyPage}</span>
                <button
                  onClick={() => setReadyPage((p) => p + 1)}
                  disabled={!readyHasNext}
                  className="bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-800 font-semibold py-2 px-4 rounded-lg"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-r from-teal-800 to-cyan-800 text-white py-12 px-8 md:px-14">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Ready to list your property?</h2>
              <p className="text-cyan-100 text-lg">
                Reach qualified buyers and renters with an easy listing workflow.
              </p>
            </div>
            <div className="md:text-right">
              <button
                onClick={() => navigate('/list-property')}
                className="bg-white text-slate-900 hover:bg-slate-100 font-bold py-3 px-8 rounded-xl"
              >
                List Property
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-teal-700 mb-1">25K+</p>
            <p className="text-slate-600 font-semibold text-sm">Active Properties</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-teal-700 mb-1">47</p>
            <p className="text-slate-600 font-semibold text-sm">Counties Covered</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-teal-700 mb-1">10K+</p>
            <p className="text-slate-600 font-semibold text-sm">Verified Agents</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl font-bold text-teal-700 mb-1">100K+</p>
            <p className="text-slate-600 font-semibold text-sm">Happy Clients</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
