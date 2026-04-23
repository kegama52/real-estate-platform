import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Hero = ({ onSearchClick }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white min-h-[88vh] flex items-center">
      <div className="absolute inset-0">
        <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-teal-400/30 blur-3xl" />
        <div className="absolute top-20 right-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-300/15 blur-3xl" />
        <div className="absolute inset-0 opacity-30 grid-dots" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="animate-fade-up">
            <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase section-kicker mb-6">
              Verified listings + M-Pesa ready
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
              Move with confidence in a <span className="text-gradient">transparent</span> property market.
            </h1>
            <p className="text-lg text-slate-200 mt-6 max-w-2xl">
              Discover homes, offices, and investment opportunities with real pricing, neighborhood context, and
              direct access to trusted agents.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <button
                onClick={onSearchClick}
                className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-3.5 px-8 rounded-xl shadow-lg"
              >
                Start Searching
              </button>
              <button
                onClick={() => navigate(isAuthenticated ? '/list-property' : '/register')}
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold py-3.5 px-8 rounded-xl"
              >
                List Your Property
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-10">
              <div>
                <p className="text-2xl font-bold text-amber-300">25K+</p>
                <p className="text-sm text-slate-300">Active listings</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-300">47</p>
                <p className="text-sm text-slate-300">Counties covered</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-300">10K+</p>
                <p className="text-sm text-slate-300">Verified agents</p>
              </div>
            </div>
          </div>

          <div className="relative animate-float hidden lg:block">
            <div className="rounded-3xl border border-white/15 bg-white/10 backdrop-blur-xl p-6">
              <p className="text-sm uppercase tracking-wide text-cyan-200 mb-3">Market Pulse</p>
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-slate-100">Nairobi Apartments</span>
                  <span className="font-bold text-amber-300">KES 9.8M Avg</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-slate-100">Mombasa Villas</span>
                  <span className="font-bold text-amber-300">KES 16.2M Avg</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-slate-100">Kisumu Land</span>
                  <span className="font-bold text-amber-300">KES 2.4M Avg</span>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 rounded-2xl border border-white/20 bg-slate-900/80 px-5 py-4">
              <p className="text-xs text-slate-300">Fast response guarantee</p>
              <p className="text-xl font-bold text-white">Under 15 min</p>
            </div>
            <div className="absolute -top-8 right-6 rounded-2xl border border-white/20 bg-slate-900/80 px-5 py-4">
              <p className="text-xs text-slate-300">Verified agents online</p>
              <p className="text-xl font-bold text-white">1,240+</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
