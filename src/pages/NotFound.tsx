import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Ody } from '../components/common/Ody';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center max-w-md mx-auto">
        <Ody expression="concerned" size={140} className="mb-6" />
        <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-slate-100 mb-2">
          Page Not Found
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          We couldn't find that page. Check the link, or head back to the dashboard.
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
