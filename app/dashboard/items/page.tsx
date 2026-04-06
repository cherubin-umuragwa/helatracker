'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import AddBudgetItemModal from '@/components/AddBudgetItemModal';
import BudgetItemsList from '@/components/BudgetItemsList';
import { getCurrentMonth } from '@/lib/utils';

export default function BudgetItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentMonth] = useState(getCurrentMonth());

  const fetchItems = async () => {
    try {
      const res = await fetch(`/api/budget-items?month=${currentMonth.toISOString()}`);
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
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading budget items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your planned purchases for {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
          >
            <Plus className="w-5 h-5" />
            Add Item
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <BudgetItemsList items={items} onUpdate={fetchItems} />
      </div>

      {showModal && (
        <AddBudgetItemModal
          month={currentMonth}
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
