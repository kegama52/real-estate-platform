import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const WelcomeNotification = () => {
  const { user, justLoggedIn, clearLoginFlag } = useAuth();
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (justLoggedIn && user) {
      setShowWelcome(true);
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setShowWelcome(false);
        clearLoginFlag?.();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [justLoggedIn, user, clearLoginFlag]);

  if (!showWelcome) return null;

  const firstName = user?.first_name || 'User';
  const userRole = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Guest';

  return (
    <div className="fixed top-20 right-4 z-50 animate-slide-in">
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-2xl p-6 max-w-sm">
        <div className="flex items-start gap-4">
          <div className="text-4xl">🎉</div>
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-1">Welcome back, {firstName}!</h3>
            <p className="text-green-100 text-sm mb-3">
              You're logged in as a {userRole}. Ready to explore amazing properties?
            </p>
            <p className="text-green-100 text-xs">This message will close automatically</p>
          </div>
          <button
            onClick={() => {
              setShowWelcome(false);
              clearLoginFlag?.();
            }}
            className="text-green-100 hover:text-white transition text-xl font-bold"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeNotification;
