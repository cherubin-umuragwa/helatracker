'use client';

import { useEffect, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, Calendar, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import AddMoneyModal from '@/components/AddMoneyModal';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import DateRangeSelector from '@/components/DateRangeSelector';

interface MoneyEntry {
  id: string;
  amount: number;
  provenance: string;
  type: string;
  date: string;
  createdAt: string;
}

export default function MoneyEntriesPage() {
  const [entries, setEntries] = useState<MoneyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const now = getCurrentMonth();
  const [dateRange, setDateRange] = useState({
    start: now,
    end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  });

  const fetchEntries = async () => {
    try {
      const res = await fetch('/api/money');
      const data = await res.json();
      setEntries(data);
    } catch (error) {
      console.error('Failed to fetch entries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleRangeChange = (start: Date, end: Date) => {
    setDateRange({ start, end });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading money entries...</p>
        </div>
      </div>
    );
  }

  // Filter entries by date range
  const filteredEntries = entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate >= dateRange.start && entryDate <= dateRange.end;
  });

  const totalIncome = filteredEntries
    .filter((e) => e.type === 'income')
    .reduce((acc, e) => acc + e.amount, 0);

  const totalExpenses = filteredEntries
    .filter((e) => e.type === 'expense')
    .reduce((acc, e) => acc + e.amount, 0);

  const currentBalance = entries.reduce((acc, e) => {
    return e.type === 'income' ? acc + e.amount : acc - e.amount;
  }, 0);
  
  const netChange = totalIncome - totalExpenses;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Track your income and expenses</p>
          </div>
          <div className="flex items-center gap-2">
            <DateRangeSelector 
              onRangeChange={handleRangeChange}
              currentRange={dateRange}
            />
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Entry</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-blue-500/10 dark:bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Current Balance</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(currentBalance)}</p>
          <div className="flex items-center gap-1 text-xs mt-1">
            {netChange >= 0 ? (
              <>
                <ArrowUpRight className="w-3 h-3 text-green-600 dark:text-green-400" />
                <span className="text-green-600 dark:text-green-400 font-medium">Positive</span>
              </>
            ) : (
              <>
                <ArrowDownRight className="w-3 h-3 text-red-600 dark:text-red-400" />
                <span className="text-red-600 dark:text-red-400 font-medium">Negative</span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-green-500/10 dark:bg-green-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Income</p>
          <p className="text-2xl font-display font-bold text-green-600 dark:text-green-400">{formatCurrency(totalIncome)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {filteredEntries.filter(e => e.type === 'income').length} transactions
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-red-500/10 dark:bg-red-500/20 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Expenses</p>
          <p className="text-2xl font-display font-bold text-red-600 dark:text-red-400">{formatCurrency(totalExpenses)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {filteredEntries.filter(e => e.type === 'expense').length} transactions
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-purple-500/10 dark:bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Entries</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{filteredEntries.length}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">In selected period</p>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="p-5 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">Transaction History</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">All your income and expense entries</p>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
              <Wallet className="w-8 h-8 text-gray-400 dark:text-gray-600" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No entries yet</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Add your first transaction to get started</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add First Entry
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        entry.type === 'income' ? 'bg-green-500/10 dark:bg-green-500/20' : 'bg-red-500/10 dark:bg-red-500/20'
                      }`}
                    >
                      {entry.type === 'income' ? (
                        <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
                        {entry.provenance}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-xl font-bold mb-1 ${
                        entry.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {entry.type === 'income' ? '+' : '-'}
                      {formatCurrency(entry.amount)}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wide ${
                        entry.type === 'income'
                          ? 'bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400'
                          : 'bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400'
                      }`}
                    >
                      {entry.type}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <AddMoneyModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            fetchEntries();
          }}
        />
      )}
    </div>
  );
}
