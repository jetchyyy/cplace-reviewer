import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, X } from 'lucide-react';
import { REFERRAL_REWARD_EVENT } from '../../lib/sync';

/** "You unlocked N days of Pro" when this account's referral qualifies (fired by the progress sync). */
const ReferralRewardToast: React.FC = () => {
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const on = (e: Event) => setDays((e as CustomEvent<{ rewardDays: number }>).detail.rewardDays);
    window.addEventListener(REFERRAL_REWARD_EVENT, on);
    return () => window.removeEventListener(REFERRAL_REWARD_EVENT, on);
  }, []);

  return (
    <AnimatePresence>
      {days !== null && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed z-50 left-4 right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:left-auto md:right-6 md:bottom-6 md:w-96 rounded-2xl bg-slate-900 text-white shadow-xl p-4 flex items-start gap-3"
        >
          <Gift className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm">
            <p className="font-bold">You unlocked {days} days of CEEPA Pro!</p>
            <p className="text-slate-300 mt-0.5">Your friend&rsquo;s invite paid off. Invite your own friends to earn more.</p>
            <Link to="/refer" onClick={() => setDays(null)} className="inline-block mt-2 font-semibold text-blue-400 hover:underline">
              Get my invite link
            </Link>
          </div>
          <button type="button" onClick={() => setDays(null)} aria-label="Close" className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReferralRewardToast;
