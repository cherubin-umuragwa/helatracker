'use client';

import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface BudgetItem {
  id: string;
  name: string;
  category: string;
  plannedAmount: number;
  actualSpent: number;
  isPurchased: boolean;
}

interface BudgetItemsListProps {
  items: BudgetItem[];
  onUpdate: () => void;
}

export default function BudgetItemsList({ items, onUpdate }: BudgetItemsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');

  const handleUpdateSpent = async (id: string, actualSpent: number, plannedAmount: number) => {
    try {
      const isPurchased = actualSpent >= plannedAmount;
      await fetch('/api/budget-items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, actualSpent, isPurchased }),
      });
      setEditingId(null);
      onUpdate();
    } catch (error) {
      console.error('Failed to update item:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      await fetch(`/api/budget-items?id=${id}`, {
        method: 'DELETE',
      });
      onUpdate();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-black">
        <p>No budget items yet. Add your first item to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const difference = item.actualSpent - item.plannedAmount;
        const isOverBudget = difference > 0;

        return (
          <div
            key={item.id}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h4 className="font-semibold text-gray-900">{item.name}</h4>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  {item.category}
                </span>
                {item.actualSpent >= item.plannedAmount && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                    Purchased
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600">
                  Planned: <span className="font-medium text-gray-900">{formatCurrency(item.plannedAmount)}</span>
                </span>
                {editingId === item.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 placeholder:text-gray-400"
                      placeholder="0.00"
                    />
                    <button
                      onClick={() => handleUpdateSpent(item.id, parseFloat(editAmount), item.plannedAmount)}
                      className="p-1 bg-green-600 text-white rounded hover:bg-green-700 transition"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-gray-600">
                    Spent: <span className={`font-medium ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                      {formatCurrency(item.actualSpent)}
                    </span>
                  </span>
                )}
                {difference !== 0 && !editingId && (
                  <span className={`text-xs font-medium ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                    {isOverBudget ? '+' : ''}{formatCurrency(Math.abs(difference))}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingId(item.id);
                  setEditAmount(item.actualSpent.toString());
                }}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
