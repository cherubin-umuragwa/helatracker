'use client';

import { useEffect, useState } from 'react';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import { TrendingUp, TrendingDown, Target, DollarSign, ArrowUpRight, ArrowDownRight, Download } from 'lucide-react';
import DateRangeSelector from '@/components/DateRangeSelector';

interface DashboardStats {
  currentBalance: number;
  budget: number;
  totalPlanned: number;
  totalSpent: number;
  categoryBreakdown: Record<string, { planned: number; spent: number }>;
  budgetItems: any[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const now = getCurrentMonth();
  const [dateRange, setDateRange] = useState({
    start: now,
    end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  });
  const [showReport, setShowReport] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/dashboard/stats?startDate=${dateRange.start.toISOString()}&endDate=${dateRange.end.toISOString()}`
      );
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [dateRange]);

  const handleRangeChange = (start: Date, end: Date) => {
    setDateRange({ start, end });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const categoryData = Object.entries(stats.categoryBreakdown).map(([category, values], index) => ({
    name: category,
    planned: values.planned,
    spent: values.spent,
    color: COLORS[index % COLORS.length],
    percentage: stats.totalSpent > 0 ? (values.spent / stats.totalSpent) * 100 : 0,
  }));

  const remaining = stats.budget - stats.totalSpent;
  const spentPercentage = stats.budget > 0 ? (stats.totalSpent / stats.budget) * 100 : 0;

  const handleExportData = () => {
    const csvContent = [
      ['Category', 'Planned', 'Spent', 'Difference'],
      ...Object.entries(stats.categoryBreakdown).map(([cat, vals]) => [
        cat,
        vals.planned,
        vals.spent,
        vals.spent - vals.planned
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-data-${dateRange.start.toISOString().slice(0, 10)}-to-${dateRange.end.toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Visualize your spending patterns</p>
          </div>
          <div className="flex items-center gap-2">
            <DateRangeSelector 
              onRangeChange={handleRangeChange}
              currentRange={dateRange}
            />
            <button 
              onClick={() => setShowReport(true)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              View Report
            </button>
            <button 
              onClick={handleExportData}
              className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-blue-500/10 dark:bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Budget</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(stats.budget)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">From planned items</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-green-500/10 dark:bg-green-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Planned</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(stats.totalPlanned)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{stats.budgetItems.length} items</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-orange-500/10 dark:bg-orange-500/20 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Spent</p>
          <p className="text-2xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(stats.totalSpent)}</p>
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
          <div className="flex items-center gap-1 text-xs mt-1">
            {remaining >= 0 ? (
              <>
                <ArrowUpRight className="w-3 h-3 text-green-600 dark:text-green-400" />
                <span className="text-green-600 dark:text-green-400 font-medium">Under budget</span>
              </>
            ) : (
              <>
                <ArrowDownRight className="w-3 h-3 text-red-600 dark:text-red-400" />
                <span className="text-red-600 dark:text-red-400 font-medium">Over budget</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modern Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Budget Overview - Radial Progress */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="mb-6">
            <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">Budget Overview</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Spending progress</p>
          </div>
          
          <div className="flex items-center justify-center py-8">
            <div className="relative w-64 h-64">
              {/* Radial Progress Circle */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                {/* Background circle */}
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="20"
                  className="text-gray-200 dark:text-gray-800"
                />
                {/* Progress circle */}
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  className={spentPercentage > 100 ? 'text-red-500' : spentPercentage > 80 ? 'text-orange-500' : 'text-blue-500'}
                  strokeDasharray={`${Math.min(spentPercentage, 100) * 5.34} 534`}
                  style={{ transition: 'stroke-dasharray 1s ease-in-out' }}
                />
              </svg>
              
              {/* Center content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-4xl font-display font-bold text-gray-900 dark:text-white">
                  {spentPercentage.toFixed(0)}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Spent</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white mt-2">
                  {formatCurrency(stats.totalSpent)}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  of {formatCurrency(stats.budget)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
              <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-1">Planned</p>
              <p className="text-lg font-bold text-green-900 dark:text-green-300">{formatCurrency(stats.totalPlanned)}</p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-200 dark:border-red-800">
              <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-1">Spent</p>
              <p className="text-lg font-bold text-red-900 dark:text-red-300">{formatCurrency(stats.totalSpent)}</p>
            </div>
          </div>
        </div>

        {/* Category Distribution - Modern Donut */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="mb-6">
            <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">Category Distribution</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Spending by category</p>
          </div>

          {categoryData.length > 0 ? (
            <div className="space-y-4">
              {categoryData.map((category, index) => (
                <div key={category.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {category.name}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        {formatCurrency(category.spent)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {category.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="relative w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
                      style={{ 
                        width: `${category.percentage}%`,
                        backgroundColor: category.color
                      }}
                    />
                  </div>

                  {/* Planned vs Spent comparison */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      Planned: {formatCurrency(category.planned)}
                    </span>
                    <span className={category.spent > category.planned ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}>
                      {category.spent > category.planned ? 'Over' : 'Under'} by {formatCurrency(Math.abs(category.spent - category.planned))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-500">
              <p>No spending data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Category Comparison - Modern Bar Chart */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800 mb-6">
        <div className="mb-6">
          <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">Category Comparison</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Planned vs Actual spending</p>
        </div>

        {categoryData.length > 0 ? (
          <div className="space-y-6">
            {categoryData.map((category) => {
              const maxValue = Math.max(category.planned, category.spent);
              const plannedWidth = (category.planned / maxValue) * 100;
              const spentWidth = (category.spent / maxValue) * 100;
              
              return (
                <div key={category.name} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{category.name}</h4>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded bg-green-500" />
                        <span className="text-gray-600 dark:text-gray-400">Planned</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: category.color }} />
                        <span className="text-gray-600 dark:text-gray-400">Spent</span>
                      </div>
                    </div>
                  </div>

                  {/* Planned bar */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-16">Planned</span>
                      <div className="flex-1 relative h-8 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-green-500 rounded-lg flex items-center justify-end pr-3 transition-all duration-1000 ease-out"
                          style={{ width: `${plannedWidth}%` }}
                        >
                          <span className="text-xs font-semibold text-white">
                            {formatCurrency(category.planned)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Spent bar */}
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-16">Spent</span>
                      <div className="flex-1 relative h-8 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-lg flex items-center justify-end pr-3 transition-all duration-1000 ease-out"
                          style={{ 
                            width: `${spentWidth}%`,
                            backgroundColor: category.color
                          }}
                        >
                          <span className="text-xs font-semibold text-white">
                            {formatCurrency(category.spent)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Difference indicator */}
                  <div className="flex items-center justify-end">
                    <span className={`text-xs font-medium ${
                      category.spent > category.planned 
                        ? 'text-red-600 dark:text-red-400' 
                        : 'text-green-600 dark:text-green-400'
                    }`}>
                      {category.spent > category.planned ? '↑' : '↓'} {formatCurrency(Math.abs(category.spent - category.planned))} difference
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-500">
            <p>No category data yet</p>
          </div>
        )}
      </div>

      {/* Report Modal */}
      {showReport && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={() => setShowReport(false)} />
          <div className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white">Analytics Report</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {dateRange.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {dateRange.end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <button
                onClick={() => setShowReport(false)}
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <span className="text-2xl leading-none">×</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Overview Section */}
                <div>
                  <h4 className="text-base font-display font-bold text-gray-900 dark:text-white mb-4">Overview</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Total Budget</p>
                      <p className="text-xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(stats.budget)}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Total Planned</p>
                      <p className="text-xl font-display font-bold text-gray-900 dark:text-white">{formatCurrency(stats.totalPlanned)}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Total Spent</p>
                      <p className="text-xl font-display font-bold text-orange-600 dark:text-orange-400">{formatCurrency(stats.totalSpent)}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{spentPercentage.toFixed(1)}% of budget</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Remaining</p>
                      <p className={`text-xl font-display font-bold ${remaining >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {formatCurrency(Math.abs(remaining))}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Category Analysis */}
                <div>
                  <h4 className="text-base font-display font-bold text-gray-900 dark:text-white mb-4">Category Analysis</h4>
                  <div className="space-y-3">
                    {Object.entries(stats.categoryBreakdown).map(([category, values]) => {
                      const catPercent = stats.totalSpent > 0 ? (values.spent / stats.totalSpent * 100).toFixed(1) : 0;
                      const difference = values.spent - values.planned;
                      
                      return (
                        <div key={category} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center justify-between mb-3">
                            <h5 className="font-semibold text-gray-900 dark:text-white text-sm">{category}</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{catPercent}% of spending</span>
                          </div>
                          <div className="grid grid-cols-3 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Planned</p>
                              <p className="font-semibold text-gray-900 dark:text-white">{formatCurrency(values.planned)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Spent</p>
                              <p className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(values.spent)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Difference</p>
                              <p className={`font-semibold ${difference > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                {difference > 0 ? '+' : ''}{formatCurrency(difference)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Items Breakdown */}
                <div>
                  <h4 className="text-base font-display font-bold text-gray-900 dark:text-white mb-4">Items Breakdown ({stats.budgetItems.length})</h4>
                  <div className="space-y-2">
                    {stats.budgetItems.map((item) => (
                      <div key={item.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h5 className="font-semibold text-gray-900 dark:text-white text-sm">{item.name}</h5>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{item.category}</span>
                          </div>
                          {item.actualSpent >= item.plannedAmount && (
                            <span className="px-2 py-0.5 bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-xs font-semibold rounded">
                              Purchased
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Planned</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{formatCurrency(item.plannedAmount)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Spent</p>
                            <p className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(item.actualSpent)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</p>
                            <p className="font-semibold text-gray-900 dark:text-white text-xs">{item.actualSpent >= item.plannedAmount ? 'Complete' : 'Pending'}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <button
                onClick={() => setShowReport(false)}
                className="w-full px-4 py-2.5 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-sm"
              >
                Close Report
              </button>
            </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
