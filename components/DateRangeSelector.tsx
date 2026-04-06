'use client';

import { useState } from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';

interface DateRangeSelectorProps {
  onRangeChange: (startDate: Date, endDate: Date) => void;
  currentRange: { start: Date; end: Date };
}

type RangeType = 'today' | 'week' | 'month' | 'year' | 'custom';

export default function DateRangeSelector({ onRangeChange, currentRange }: DateRangeSelectorProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [rangeType, setRangeType] = useState<RangeType>('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const formatDateRange = () => {
    const start = currentRange.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const end = currentRange.end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${start} - ${end}`;
  };

  const handleQuickRange = (type: RangeType) => {
    const now = new Date();
    let start: Date;
    let end: Date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    switch (type) {
      case 'today':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
        break;
      case 'week':
        start = new Date(now);
        start.setDate(now.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
        end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
        break;
      default:
        return;
    }

    setRangeType(type);
    onRangeChange(start, end);
    setShowDropdown(false);
  };

  const handleCustomRange = () => {
    if (!customStart || !customEnd) return;

    const start = new Date(customStart);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(customEnd);
    end.setHours(23, 59, 59, 999);

    if (start > end) {
      alert('Start date must be before end date');
      return;
    }

    setRangeType('custom');
    onRangeChange(start, end);
    setShowDropdown(false);
  };

  const getRangeLabel = () => {
    switch (rangeType) {
      case 'today':
        return 'Today';
      case 'week':
        return 'Last 7 Days';
      case 'month':
        return 'This Month';
      case 'year':
        return 'This Year';
      case 'custom':
        return 'Custom Range';
      default:
        return 'Select Range';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition w-full sm:w-auto"
      >
        <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-400 flex-shrink-0" />
        <div className="text-left flex-1 min-w-0">
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{getRangeLabel()}</p>
          <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">{formatDateRange()}</p>
        </div>
        <ChevronDown className="w-4 h-4 text-gray-600 dark:text-gray-400 flex-shrink-0" />
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute left-0 right-0 mt-2 w-full sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">Select Date Range</h3>
                <button
                  onClick={() => setShowDropdown(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition"
                >
                  <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleQuickRange('today')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    rangeType === 'today'
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  Today
                </button>
                <button
                  onClick={() => handleQuickRange('week')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    rangeType === 'week'
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  Last 7 Days
                </button>
                <button
                  onClick={() => handleQuickRange('month')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    rangeType === 'month'
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  This Month
                </button>
                <button
                  onClick={() => handleQuickRange('year')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                    rangeType === 'year'
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  This Year
                </button>
              </div>
            </div>

            <div className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Custom Range</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">End Date</label>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                  />
                </div>
                <button
                  onClick={handleCustomRange}
                  disabled={!customStart || !customEnd}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply Custom Range
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
