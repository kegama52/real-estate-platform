import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    // Check if there's a history to go back to
    // We use window.history.length to determine if back is available
    // Show back button if not on home page
    setCanGoBack(location.pathname !== '/');
  }, [location.pathname]);

  const handleBack = () => {
    // Try to go back in browser history
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      // If no history, go to home page
      navigate('/');
    }
  };

  if (!canGoBack) {
    return null;
  }

  return (
    <button
      onClick={handleBack}
      className="flex items-center gap-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors font-medium"
      title="Go back to previous page"
      aria-label="Go back"
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 19l-7-7 7-7"
        />
      </svg>
      <span className="hidden sm:inline">Back</span>
    </button>
  );
};

export default BackButton;
