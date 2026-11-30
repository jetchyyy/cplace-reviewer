import React from 'react';
import { APP_NAME } from '../../lib/brand';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full py-6 px-4 md:px-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors duration-200">
      <div className="flex items-center justify-center gap-4 max-w-7xl mx-auto">
        <p>
          &copy; {new Date().getFullYear()} {APP_NAME} by ODC. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
export default Footer;
