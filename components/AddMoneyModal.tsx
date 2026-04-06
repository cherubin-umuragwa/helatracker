'use client';

import { useState, useEffect } from 'react';
import { X, DollarSign, FileText, Calendar, ShoppingCart } from 'lucide-react';
import { getCurrentMonth } from '@/lib/utils';

interface AddMoneyModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface BudgetItem {
  id: string;
  name: string;
  category: string;
  plannedAmount: number;
  actualSpent: number;
}

export default function AddMoneyModal({ onClose, onSuccess }: AddMoneyModalProps) {
  const [formData, setFormData] = useState({
    amount: '',
    provenance: '',
    type: 'income',
    date: new Date().toISOString().split('T')[0],
    budgetItemId: '',
  });
  const [loading, setLoading] = useState(false);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    if (formData.type === 'expense') {
      fetchBudgetItems();
    }
  }, [formData.type]);

  const fetchBudgetItems = async () => {
    setLoadingItems(true);
    try {
      const currentMonth = getCurrentMonth();
      const res = await fetch(`/api/budget-items?month=${currentMonth.toISOString()}`);
      const data = await res.json();
      setBudgetItems(data);
    } catch (error) {
      console.error('Failed to fetch budget items:', error);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (formData.type === 'expense') {
        // For expenses, update the budget item's actual spent
        const selectedItem = budgetItems.find(item => item.id === formData.budgetItemId);
        if (!selectedItem) {
          alert('Please select a budget item');
          setLoading(false);
          return;
        }

        const newActualSpent = selectedItem.actualSpent + parseFloat(formData.amount);
        const isPurchased = newActualSpent >= selectedItem.plannedAmount;

        await fetch('/api/budget-items', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: formData.budgetItemId,
            actualSpent: newActualSpent,
            isPurchased: isPurchased,
          }),
        });

        // Also create a money entry for tracking
        await fetch('/api/money', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: parseFloat(formData.amount),
            provenance: selectedItem.name,
            type: 'expense',
            date: formData.date,
          }),
        });
      } else {
        // For income, just create a money entry
        await fetch('/api/money', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: parseFloat(formData.amount),
            provenance: formData.provenance,
            type: 'income',
            date: formData.date,
          }),
        });
      }

      onSuccess();
    } catch (error) {
      console.error('Failed to add money entry:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" onClick={onClose} />
      <div className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 pointer-events-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Add Money Entry</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'income' })}
                className={`px-4 py-3 rounded-lg font-medium transition ${
                  formData.type === 'income'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'expense' })}
                className={`px-4 py-3 rounded-lg font-medium transition ${
                  formData.type === 'expense'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Expense
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 bg-white dark:bg-gray-700"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          {formData.type === 'income' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Income Source
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  value={formData.provenance}
                  onChange={(e) => setFormData({ ...formData, provenance: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 bg-white dark:bg-gray-700"
                  placeholder="e.g., Salary, Freelance, Gift"
                  required
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Budget Item
              </label>
              <div className="relative">
                <ShoppingCart className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <select
                  value={formData.budgetItemId}
                  onChange={(e) => setFormData({ ...formData, budgetItemId: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition appearance-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                  disabled={loadingItems}
                >
                  <option value="">
                    {loadingItems ? 'Loading items...' : 'Select a planned item'}
                  </option>
                  {budgetItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} - {item.category} (Planned: ${item.plannedAmount.toFixed(2)}, Spent: ${item.actualSpent.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>
              {budgetItems.length === 0 && !loadingItems && (
                <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
                  No budget items found. Please add budget items first before recording expenses.
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add Entry'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </>
  );
}
