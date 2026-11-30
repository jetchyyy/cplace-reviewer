import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/common/Button';
import { AuthShell } from '../components/auth/AuthShell';
import { EMAIL_RE, inputClass } from '../components/auth/styles';
import { useSession, LAST_ACCOUNT_KEY } from '../lib/auth';
import { SITE_STATS } from '../data/siteStats';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { session, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (session) return <Navigate to="/" replace />;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const addr = email.trim();
    if (!EMAIL_RE.test(addr)) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    // TODO(db): verify credentials against the database and load the user's real name.
    let name = addr.split('@')[0];
    try {
      const last = JSON.parse(localStorage.getItem(LAST_ACCOUNT_KEY) ?? 'null');
      if (last?.email === addr) name = last.name;
    } catch {
      /* no saved account */
    }
    signIn({ name, email: addr });
    navigate('/', { replace: true });
  };

  return (
    <AuthShell panelTitle={<>{SITE_STATS.questions.toLocaleString('en-PH')} questions are waiting for you.</>}>
      <div className="flex-1 flex items-center justify-center py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-slate-50 tracking-tight">Log in</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 mb-8">Welcome back, future CPA.</p>

          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <label className="block">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Email</span>
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Password</span>
              <div className="relative">
                <input
                  className={`${inputClass} pr-12`}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </label>

            {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}

            <Button type="submit" variant="accent" size="lg" fullWidth>Log in</Button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
            New here?{' '}
            <Link to="/signup" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </AuthShell>
  );
};

export default Login;
