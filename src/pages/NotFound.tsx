import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center max-w-md mx-auto">
        <AlertCircle className="w-16 h-16 text-blue-600 mb-6 animate-bounce" />
        <h2 className="font-display font-black text-2xl text-slate-800 dark:text-slate-100 mb-2">
          Page Not Found
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          The requested page URL does not exist. Check your path configurations or navigate back to the main portal dashboard.
        </p>
        <Button variant="primary" onClick={() => navigate('/')}>
          <Home className="w-4 h-4 mr-1.5" />
          Back to Dashboard
        </Button>
      </div>
    </PageWrapper>
  );
};
export default NotFound;
