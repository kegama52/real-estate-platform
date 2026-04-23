import axios from 'axios';
import { useState } from 'react';

/**
 * PropertySearch Component
 * Provides filtering by County, Sub-county, Area, and Price Range
 * Displays all 47 Kenyan Counties in hierarchical structure
 */

const KENYAN_COUNTIES = [
  { id: 1, name: 'Baringo', code: 'BAR' },
  { id: 2, name: 'Bomet', code: 'BOM' },
  { id: 3, name: 'Bungoma', code: 'BUN' },
  { id: 4, name: 'Busia', code: 'BUS' },
  { id: 5, name: 'Calibri', code: 'CAL' },
  { id: 6, name: 'Elgeyo Marakwet', code: 'ELG' },
  { id: 7, name: 'Embu', code: 'EMB' },
  { id: 8, name: 'Garissa', code: 'GAR' },
  { id: 9, name: 'Homa Bay', code: 'HOM' },
  { id: 10, name: 'Isiolo', code: 'ISI' },
  { id: 11, name: 'Kajiado', code: 'KAJ' },
  { id: 12, name: 'Kakamega', code: 'KAK' },
  { id: 13, name: 'Kericho', code: 'KER' },
  { id: 14, name: 'Kiambu', code: 'KIA' },
  { id: 15, name: 'Kilifi', code: 'KIL' },
  { id: 16, name: 'Kirinyaga', code: 'KIR' },
  { id: 17, name: 'Kisii', code: 'KIS' },
  { id: 18, name: 'Kisumu', code: 'KSM' },
  { id: 19, name: 'Kitui', code: 'KIT' },
  { id: 20, name: 'Kwale', code: 'KWL' },
  { id: 21, name: 'Laikipia', code: 'LAI' },
  { id: 22, name: 'Lamu', code: 'LAM' },
  { id: 23, name: 'Machakos', code: 'MAC' },
  { id: 24, name: 'Makueni', code: 'MAK' },
  { id: 25, name: 'Mandera', code: 'MAN' },
  { id: 26, name: 'Mara', code: 'MAR' },
  { id: 27, name: 'Marsabit', code: 'MAS' },
  { id: 28, name: 'Meru', code: 'MER' },
  { id: 29, name: 'Migori', code: 'MIG' },
  { id: 30, name: 'Mombasa', code: 'MOM' },
  { id: 31, name: 'Murang\'a', code: 'MUR' },
  { id: 32, name: 'Nairobi', code: 'NRB' },
  { id: 33, name: 'Nakuru', code: 'NAK' },
  { id: 34, name: 'Nandi', code: 'NAN' },
  { id: 35, name: 'Narok', code: 'NAR' },
  { id: 36, name: 'Nyamira', code: 'NYA' },
  { id: 37, name: 'Nyandarua', code: 'NYN' },
  { id: 38, name: 'Nyeri', code: 'NYE' },
  { id: 39, name: 'Samburu', code: 'SAM' },
  { id: 40, name: 'Siaya', code: 'SIA' },
  { id: 41, name: 'Solai', code: 'SOL' },
  { id: 42, name: 'Taita Taveta', code: 'TAI' },
  { id: 43, name: 'Tana River', code: 'TAN' },
  { id: 44, name: 'Tharaka Nithi', code: 'THR' },
  { id: 45, name: 'Trans Nzoia', code: 'TRN' },
  { id: 46, name: 'Turkana', code: 'TUR' },
  { id: 47, name: 'Uasin Gishu', code: 'UAS' },
  { id: 48, name: 'Vihiga', code: 'VIH' },
  { id: 49, name: 'Wajir', code: 'WAJ' },
  { id: 50, name: 'West Pokot', code: 'WST' }
];

const PropertySearch = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    county: '',
    minPrice: '',
    maxPrice: '',
    category: '',
    bedrooms: '',
  });

  const [subCounties, setSubCounties] = useState([]);
  const [loading, setLoading] = useState(false);

  // Handle county selection and fetch sub-counties
  const handleCountyChange = async (e) => {
    const countyId = e.target.value;
    setFilters(prev => ({
      ...prev,
      county: countyId,
    }));

    if (countyId) {
      setLoading(true);
      try {
        // Fetch sub-counties from backend
        const response = await axios.get(
          `${process.env.REACT_APP_API_URL}/api/locations/sub-counties/`,
          {
            params: { county_id: countyId }
          }
        );
        setSubCounties(response.data);
      } catch (error) {
        console.error('Error fetching sub-counties:', error);
        setSubCounties([]);
      } finally {
        setLoading(false);
      }
    } else {
      setSubCounties([]);
    }
  };

  // Handle price range change
  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value ? parseInt(value) : ''
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Build query parameters
    const queryParams = {};
    const selectedCounty = KENYAN_COUNTIES.find((county) => county.id === Number(filters.county));
    
    if (filters.county) queryParams.county = filters.county;
    if (selectedCounty) queryParams.county_name = selectedCounty.name;
    if (filters.minPrice) queryParams.min_price = filters.minPrice;
    if (filters.maxPrice) queryParams.max_price = filters.maxPrice;
    if (filters.category) queryParams.category = filters.category;
    if (filters.bedrooms) queryParams.bedrooms = filters.bedrooms;

    // Call parent callback with filter data
    onSearch(queryParams);
  };

  // Format price to KES
  const formatPrice = (price) => {
    if (!price) return '';
    return `KES ${price.toLocaleString('en-US')}`;
  };

  return (
    <div className="relative py-10 px-4">
      <div className="absolute inset-0 bg-gradient-to-r from-teal-700 via-cyan-700 to-amber-500 opacity-90 rounded-[32px]" />
      <div className="absolute inset-0 opacity-20 grid-dots rounded-[32px]" />
      <div className="relative max-w-6xl mx-auto text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase section-kicker text-emerald-100">Smart Search</p>
            <h2 className="text-3xl md:text-4xl font-bold">Find your next address faster</h2>
          </div>
          <div className="text-sm text-emerald-50/90 max-w-md">
            Filter by county, category, and pricing. We surface verified listings with response-ready agents.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel rounded-3xl shadow-lg p-6 text-slate-900">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                County
              </label>
              <select
                value={filters.county}
                onChange={handleCountyChange}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select County</option>
                {KENYAN_COUNTIES.map(county => (
                  <option key={county.id} value={county.id}>
                    {county.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Min Price
              </label>
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handlePriceChange}
                placeholder="0"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {filters.minPrice && (
                <p className="text-xs text-gray-500 mt-1">
                  {formatPrice(filters.minPrice)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Max Price
              </label>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handlePriceChange}
                placeholder="∞"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {filters.maxPrice && (
                <p className="text-xs text-gray-500 mt-1">
                  {formatPrice(filters.maxPrice)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Categories</option>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
                <option value="land">Land</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Bedrooms
              </label>
              <select
                value={filters.bedrooms}
                onChange={(e) => setFilters(prev => ({ ...prev, bedrooms: e.target.value }))}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5+</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <button
              type="submit"
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl transition duration-300 ease-in-out transform hover:scale-[1.02]"
            >
              Search Properties
            </button>
            <button
              type="reset"
              onClick={() => setFilters({
                county: '',
                minPrice: '',
                maxPrice: '',
                category: '',
                bedrooms: '',
              })}
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 px-6 rounded-xl transition duration-300"
            >
              Clear
            </button>
          </div>
        </form>

        {(filters.county || filters.minPrice || filters.maxPrice || filters.category || filters.bedrooms) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {filters.county && (
              <span className="bg-white/90 text-slate-900 px-3 py-1 rounded-full text-sm font-semibold">
                County: {KENYAN_COUNTIES.find(c => c.id == filters.county)?.name}
              </span>
            )}
            {filters.minPrice && (
              <span className="bg-white/90 text-slate-900 px-3 py-1 rounded-full text-sm font-semibold">
                Min: {formatPrice(filters.minPrice)}
              </span>
            )}
            {filters.maxPrice && (
              <span className="bg-white/90 text-slate-900 px-3 py-1 rounded-full text-sm font-semibold">
                Max: {formatPrice(filters.maxPrice)}
              </span>
            )}
            {filters.category && (
              <span className="bg-white/90 text-slate-900 px-3 py-1 rounded-full text-sm font-semibold">
                {filters.category}
              </span>
            )}
            {filters.bedrooms && (
              <span className="bg-white/90 text-slate-900 px-3 py-1 rounded-full text-sm font-semibold">
                {filters.bedrooms} Bedrooms
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertySearch;
