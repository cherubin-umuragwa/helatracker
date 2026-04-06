'use client';

import { CreditCard as CreditCardIcon, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface CreditCardProps {
  name: string;
  balance: number;
}

export default function CreditCard({ name, balance }: CreditCardProps) {
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  useEffect(() => {
    fetchProfilePicture();
  }, []);

  const fetchProfilePicture = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setProfilePicture(data.profilePicture);
      }
    } catch (error) {
      console.error('Failed to fetch profile picture:', error);
    }
  };
  return (
    <div className="relative w-full h-full min-h-[11rem] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 rounded-2xl p-6 shadow-lg border border-blue-500/20 dark:border-slate-700/50 overflow-hidden">
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white dark:bg-blue-500 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white dark:bg-purple-500 rounded-full blur-3xl" />
      </div>
      
      <div className="relative z-10 h-full flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-blue-100 dark:text-slate-400" />
            <span className="text-blue-100 dark:text-slate-400 text-sm font-medium">Balance</span>
          </div>
        </div>

        {/* Balance */}
        <div className="my-6">
          <p className="text-white text-3xl font-display font-bold tracking-tight">
            {formatCurrency(balance)}
          </p>
          <p className="text-blue-100 dark:text-slate-400 text-sm mt-1">Available funds</p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-blue-400/20 dark:border-slate-700/50">
          <div className="flex items-center gap-3">
            {profilePicture ? (
              <img 
                src={profilePicture} 
                alt="Profile" 
                className="w-10 h-10 rounded-full object-cover border-2 border-blue-400/30 dark:border-slate-600/50"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-500/30 dark:bg-slate-700/50 border-2 border-blue-400/30 dark:border-slate-600/50 flex items-center justify-center text-white font-bold text-sm">
                {name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <p className="text-blue-200 dark:text-slate-500 text-xs font-medium mb-0.5">Account Holder</p>
              <p className="text-white font-semibold text-sm">{name || 'User'}</p>
            </div>
          </div>
          <CreditCardIcon className="w-8 h-8 text-blue-200/50 dark:text-slate-600" />
        </div>
      </div>
    </div>
  );
}
