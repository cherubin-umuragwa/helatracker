'use client';

import { useEffect, useState } from 'react';
import { Plus, Check, ShoppingBag, DollarSign, TrendingDown, Package } from 'lucide-react';
import AddBudgetItemModal from '@/components/AddBudgetItemModal';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import DateRangeSelector from '@/components/DateRangeSelector';

interface BudgetItem {
  id: string;
  name: string;
  category: string;
  plannedAmount: number;
  actualSpent: number;
  isPurchased: boolean;
}

export default function MonthlyBudgetPage() {
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const now = getCurrentMonth();
  const [dateRange, setDateRange] = useState({
    start: now,
    end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/budget-items?startDate=${dateRange.start.toISOString()}&endDate=${dateRange.end.toISOString()}`
      );
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [dateRange]);

  const handleRangeChange = (start: Date, end: Date) => {
    setDateRange({ start, end });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading monthly budget...</p>
        </div>
      </div>
    );
  }

  const totalBudget = items.reduce((acc, item) => acc + item.plannedAmount, 0);
  const totalSpent = items.reduce((acc, item) => acc + item.actualSpent, 0);
  const remaining = totalBudget - totalSpent;
  const purchasedCount = items.filter(item => item.actualSpent >= item.plannedAmount).length;
  const spentPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-end gap-2">
            <DateRangeSelector 
              onRangeChange={handleRangeChange}
              currentRange={dateRange}
            />
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </button>
          </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-blue-500/10 dark:bg-blue-500/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Budget</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(totalBudget)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{items.length} items planned</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-orange-500/10 dark:bg-orange-500/20 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Spent</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(totalSpent)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{spentPercentage.toFixed(1)}% of budget</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              remaining >= 0 
                ? 'bg-green-500/10 dark:bg-green-500/20' 
                : 'bg-red-500/10 dark:bg-red-500/20'
            }`}>
              <DollarSign className={`w-5 h-5 ${
                remaining >= 0 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`} />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Remaining</p>
          <p className={`text-2xl font-display font-bold ${remaining >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
            {formatCurrency(Math.abs(remaining))}
          </p>
          <p className={`text-xs mt-1 ${remaining >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {remaining >= 0 ? 'On track' : 'Over budget'}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-purple-500/10 dark:bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Check className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Purchased</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{purchasedCount} Out Of {items.length}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{items.length - purchasedCount} remaining</p>
        </div>
      </div>

      {/* Items List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="p-5 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">Planned Items</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage your monthly purchases</p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
              <Package className="w-8 h-8 text-gray-400 dark:text-gray-600" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No items planned yet</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Add your first item to start planning your monthly budget</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add First Item
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {items.map((item) => {
              const remainingForItem = item.plannedAmount - item.actualSpent;
              const percentSpent = (item.actualSpent / item.plannedAmount) * 100;

              return (
                <div
                  key={item.id}
                  className="p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          item.actualSpent >= item.plannedAmount 
                            ? 'bg-green-500/10 dark:bg-green-500/20' 
                            : 'bg-blue-500/10 dark:bg-blue-500/20'
                        }`}
                      >
                        {item.actualSpent >= item.plannedAmount ? (
                          <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                        ) : (
                          <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white text-base mb-1">{item.name}</h4>
                        <span className="inline-block px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-medium rounded">
                          {item.category}
                        </span>
                      </div>
                    </div>
                    {item.actualSpent >= item.plannedAmount && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-xs font-semibold rounded-lg">
                        <Check className="w-3 h-3" />
                        Purchased
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Planned</p>
                      <p className="text-base font-bold text-gray-900 dark:text-white">{formatCurrency(item.plannedAmount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Spent</p>
                      <p className={`text-base font-bold ${
                        item.actualSpent > item.plannedAmount ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'
                      }`}>
                        {formatCurrency(item.actualSpent)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Remaining</p>
                      <p className={`text-base font-bold ${
                        remainingForItem < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                      }`}>
                        {formatCurrency(Math.abs(remainingForItem))}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                      <span>Progress</span>
                      <span className="font-semibold">{percentSpent.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percentSpent > 100
                            ? 'bg-red-500'
                            : percentSpent > 80
                            ? 'bg-orange-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(percentSpent, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <AddBudgetItemModal
          month={dateRange.start}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            fetchItems();
          }}
        />
      )}
    </div>
  );
}
