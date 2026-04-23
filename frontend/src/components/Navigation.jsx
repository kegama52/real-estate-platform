import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BackButton from './BackButton';

const Navigation = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navLinkClass = ({ isActive }) =>
    `font-semibold transition-colors ${isActive ? 'text-teal-700' : 'text-slate-700 hover:text-teal-700'}`;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-2xl shadow-[0_12px_30px_rgba(15,23,42,0.08)]">
      <div className="h-1 w-full bg-gradient-to-r from-teal-600 via-amber-400 to-cyan-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <BackButton />

            <Link to="/" className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-cyan-600 text-white shadow-md">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 21v-6h6v6" />
                </svg>
              </span>
              <span className="text-xl font-bold text-slate-900">RealEstateKE</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/" className={navLinkClass}>
              Browse Properties
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-slate-700 font-medium">
                  {user?.first_name} {user?.last_name}
                </span>
                <Link
                  to="/dashboard"
                  className="bg-teal-50 text-teal-700 hover:bg-teal-100 px-4 py-2 rounded-lg font-semibold transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  to="/list-property"
                  className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                >
                  List Property
                </Link>
                <button
                  onClick={logout}
                  className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-4">
                <Link
                  to="/login"
                  className="text-teal-700 hover:text-teal-800 font-semibold transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-slate-700"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2 border-t border-slate-200/70 pt-3">
            <Link to="/" className="block px-4 py-2 text-slate-700 hover:bg-teal-50 rounded-lg">
              Home
            </Link>
            <Link to="/" className="block px-4 py-2 text-slate-700 hover:bg-teal-50 rounded-lg">
              Browse Properties
            </Link>
            <Link to="/about" className="block px-4 py-2 text-slate-700 hover:bg-teal-50 rounded-lg">
              About
            </Link>
            <Link to="/contact" className="block px-4 py-2 text-slate-700 hover:bg-teal-50 rounded-lg">
              Contact
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="block px-4 py-2 text-slate-700 hover:bg-teal-50 rounded-lg">
                  Dashboard
                </Link>
                <Link to="/list-property" className="block px-4 py-2 text-slate-700 hover:bg-teal-50 rounded-lg">
                  List Property
                </Link>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-4 py-2 text-teal-700 hover:bg-teal-50 rounded-lg">
                  Sign In
                </Link>
                <Link to="/register" className="block px-4 py-2 bg-slate-900 text-white rounded-lg">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
