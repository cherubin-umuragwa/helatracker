'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { TrendingUp, TrendingDown, DollarSign, Plus, Calendar } from 'lucide-react';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import CreditCard from '@/components/CreditCard';

interface DashboardStats {
  currentBalance: number;
  totalIncome: number;
  budget: number;
  totalPlanned: number;
  totalSpent: number;
  categoryBreakdown: Record<string, { planned: number; spent: number }>;
  budgetItems: any[];
}

interface RecentEntry {
  id: string;
  amount: number;
  provenance: string;
  type: string;
  date: string;
}

interface RecentData {
  expenses: RecentEntry[];
  income: RecentEntry[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentData, setRecentData] = useState<RecentData | null>(null);
  const [loading, setLoading] = useState(true);
  const now = getCurrentMonth();
  const [dateRange] = useState({
    start: now,
    end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  });

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [statsRes, recentRes] = await Promise.all([
        fetch(`/api/dashboard/stats?startDate=${dateRange.start.toISOString()}&endDate=${dateRange.end.toISOString()}`),
        fetch('/api/dashboard/recent')
      ]);
      const statsData = await statsRes.json();
      const recentDataRes = await recentRes.json();
      setStats(statsData);
      setRecentData(recentDataRes);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats || !recentData) return null;

  const remaining = stats.currentBalance;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
            <Calendar className="w-4 h-4" />
            <span>{dateRange.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {dateRange.end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/dashboard/money" className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg border border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors text-sm font-medium">
              <Plus className="w-4 h-4" />
              Income 💰
            </Link>
            <Link href="/dashboard/money" className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors text-sm font-medium">
              <Plus className="w-4 h-4" />
              Expense 🔥
            </Link>
            <Link href="/dashboard/budget" className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-sm font-medium">
              <Plus className="w-4 h-4" />
              Budget 💵
            </Link>
          </div>
        </div>

        {/* Credit Card + Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="min-h-[11rem]">
            <CreditCard name={session?.user?.name || 'User'} balance={remaining} />
          </div>
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-green-600 dark:text-green-400">Income</span>
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">{formatCurrency(stats.totalIncome)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">All time</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-red-600 dark:text-red-400">Expenses</span>
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400 mb-1">{formatCurrency(stats.totalSpent)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">All time</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Transactions</h2>
              <button className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">Monthly Money Meters</button>
            </div>
            {recentData.income.length === 0 && recentData.expenses.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-sm">No transactions yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[...recentData.income, ...recentData.expenses]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${entry.type === 'income' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                          {entry.type === 'income'
                            ? <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                            : <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{entry.provenance}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                        </div>
                      </div>
                      <span className={`font-bold ${entry.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {entry.type === 'income' ? '+' : '-'}{formatCurrency(entry.amount)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Expenses</h2>
              <button className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">Category Crustview</button>
            </div>
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Expense Distribution</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{recentData.expenses.length === 0 ? 'No expenses to display' : 'View your expense breakdown'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
