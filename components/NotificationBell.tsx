'use client';

import { useState, useEffect } from 'react';
import { Bell, X, AlertTriangle, Clock, CheckCircle, Trash2 } from 'lucide-react';

interface Notification {
  id: string;
  budgetItemId: string;
  budgetItemName: string;
  category: string;
  type: 'low-budget' | 'budget-depleted' | 'over-budget';
  message: string;
  plannedAmount: number;
  actualSpent: number;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncTime, setSyncTime] = useState(5000);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    fetchUserSettings();
  }, []);

  useEffect(() => {
    if (!notificationsEnabled) return;

    fetchNotifications();
    generateNotifications();
    
    const interval = setInterval(() => {
      fetchNotifications();
      generateNotifications();
    }, syncTime);
    
    return () => clearInterval(interval);
  }, [syncTime, notificationsEnabled]);

  const fetchUserSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSyncTime(data.notificationSyncTime || 5000);
        setNotificationsEnabled(data.notificationsEnabled ?? true);
      }
    } catch (error) {
      console.error('Error fetching user settings:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications');
      if (response.ok) {
        const data: Notification[] = await response.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNotifications = async () => {
    try {
      await fetch('/api/notifications/generate', { method: 'POST' });
    } catch (error) {
      console.error('Error generating notifications:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      });

      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      });

      if (response.ok) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        if (selectedNotification?.id === notificationId) {
          setSelectedNotification(null);
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const deleteAllNotifications = async () => {
    if (!confirm('Are you sure you want to delete all notifications?')) return;
    
    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deleteAll: true }),
      });

      if (response.ok) {
        setNotifications([]);
        setSelectedNotification(null);
      }
    } catch (error) {
      console.error('Error deleting all notifications:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    setSelectedNotification(notification);
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const getOverBudgetAmount = (notification: Notification) => {
    return (notification.actualSpent - notification.plannedAmount).toFixed(2);
  };

  const getPercentageRemaining = (notification: Notification) => {
    const remaining = notification.plannedAmount - notification.actualSpent;
    return ((remaining / notification.plannedAmount) * 100).toFixed(1);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <>
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
      >
        <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-950"></span>
        )}
      </button>

      {/* Notifications List */}
      {showNotifications && !selectedNotification && (
        <>
          <div 
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            onClick={() => setShowNotifications(false)}
          />
          
          <div className="fixed top-20 lg:top-24 right-4 lg:right-6 z-50 w-80 lg:w-96 max-h-[32rem] bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-600/20 rounded-xl flex items-center justify-center">
                  <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-display font-bold text-gray-900 dark:text-white text-lg">Budget Alerts</h3>
              </div>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button
                    onClick={deleteAllNotifications}
                    className="w-9 h-9 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Clear all notifications"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setShowNotifications(false)}
                  className="w-9 h-9 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[28rem]">
              {loading ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm">Loading...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Bell className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                  </div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">No budget alerts</p>
                  <p className="text-xs text-gray-500 mt-1">
                    You'll be notified when items have 10% or less budget remaining
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="group relative w-full text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <button
                        onClick={() => handleNotificationClick(notification)}
                        className="w-full px-5 py-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                            notification.type === 'over-budget' 
                              ? 'bg-orange-100 dark:bg-orange-900/40' 
                              : notification.type === 'budget-depleted'
                              ? 'bg-yellow-100 dark:bg-yellow-900/40'
                              : 'bg-red-100 dark:bg-red-900/40'
                          }`}>
                            <AlertTriangle className={`w-6 h-6 ${
                              notification.type === 'over-budget'
                                ? 'text-orange-600 dark:text-orange-400'
                                : notification.type === 'budget-depleted'
                                ? 'text-yellow-600 dark:text-yellow-400'
                                : 'text-red-600 dark:text-red-400'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-bold text-gray-900 dark:text-white text-base">
                                {notification.budgetItemName}
                              </p>
                              {notification.type === 'over-budget' ? (
                                <p className="text-sm text-orange-600 dark:text-orange-400 font-semibold">
                                  Over budget by ${getOverBudgetAmount(notification)}
                                </p>
                              ) : notification.type === 'budget-depleted' ? (
                                <p className="text-sm text-yellow-600 dark:text-yellow-400 font-semibold">
                                  Budget fully spent
                                </p>
                              ) : (
                                <p className="text-sm text-red-600 dark:text-red-400 font-semibold">
                                  {getPercentageRemaining(notification)}% remaining
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-500">
                              <Clock className="w-3.5 h-3.5" />
                              {getTimeAgo(notification.createdAt)}
                            </div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                        className="absolute top-4 right-5 opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-all"
                        title="Delete notification"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Notification Detail Modal */}
      {selectedNotification && (
        <>
          <div 
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md"
            onClick={() => setSelectedNotification(null)}
          />
          
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-md">
            <div className="bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700/50 overflow-hidden">
              {/* Header with gradient */}
              <div className={`relative px-6 py-6 ${
                selectedNotification.type === 'over-budget'
                  ? 'bg-orange-50 dark:bg-gradient-to-br dark:from-orange-600/20 dark:to-orange-900/20'
                  : selectedNotification.type === 'budget-depleted'
                  ? 'bg-yellow-50 dark:bg-gradient-to-br dark:from-yellow-600/20 dark:to-yellow-900/20'
                  : 'bg-red-50 dark:bg-gradient-to-br dark:from-red-600/20 dark:to-red-900/20'
              }`}>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/50 dark:to-gray-900/50"></div>
                
                <div className="relative flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center backdrop-blur-xl ${
                      selectedNotification.type === 'over-budget' 
                        ? 'bg-orange-200 dark:bg-orange-500/20 border border-orange-300 dark:border-orange-500/30' 
                        : selectedNotification.type === 'budget-depleted'
                        ? 'bg-yellow-200 dark:bg-yellow-500/20 border border-yellow-300 dark:border-yellow-500/30'
                        : 'bg-red-200 dark:bg-red-500/20 border border-red-300 dark:border-red-500/30'
                    }`}>
                      <AlertTriangle className={`w-7 h-7 ${
                        selectedNotification.type === 'over-budget'
                          ? 'text-orange-700 dark:text-orange-400'
                          : selectedNotification.type === 'budget-depleted'
                          ? 'text-yellow-700 dark:text-yellow-400'
                          : 'text-red-700 dark:text-red-400'
                      }`} />
                    </div>
                    <div>
                      <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-1">
                        {selectedNotification.budgetItemName}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedNotification.category}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedNotification(null)}
                    className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-5">
                {/* Alert Message */}
                <div className="bg-gray-50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-4 border border-gray-200 dark:border-gray-700/50">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {selectedNotification.message}
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-green-50 dark:bg-gradient-to-br dark:from-green-600/10 dark:to-green-900/10 backdrop-blur-sm rounded-2xl p-4 border border-green-200 dark:border-green-700/30">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full"></div>
                      <p className="text-xs text-green-700 dark:text-green-400 font-medium uppercase tracking-wide">Planned</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${selectedNotification.plannedAmount.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-red-50 dark:bg-gradient-to-br dark:from-red-600/10 dark:to-red-900/10 backdrop-blur-sm rounded-2xl p-4 border border-red-200 dark:border-red-700/30">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-red-500 dark:bg-red-400 rounded-full"></div>
                      <p className="text-xs text-red-700 dark:text-red-400 font-medium uppercase tracking-wide">Spent</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${selectedNotification.actualSpent.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Budget Usage</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      {((selectedNotification.actualSpent / selectedNotification.plannedAmount) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="relative w-full bg-gray-200 dark:bg-gray-700/50 rounded-full h-3 overflow-hidden">
                    <div
                      className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${
                        selectedNotification.type === 'over-budget'
                          ? 'bg-gradient-to-r from-orange-500 to-red-500'
                          : selectedNotification.type === 'budget-depleted'
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                          : 'bg-gradient-to-r from-red-500 to-pink-500'
                      }`}
                      style={{ 
                        width: `${Math.min((selectedNotification.actualSpent / selectedNotification.plannedAmount) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700/50">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>Sent {getTimeAgo(selectedNotification.createdAt)}</span>
                  </div>
                  {selectedNotification.isRead && (
                    <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      <span>Read</span>
                    </div>
                  )}
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => {
                    deleteNotification(selectedNotification.id);
                  }}
                  className="w-full mt-2 px-4 py-3 bg-red-100 dark:bg-red-600/20 hover:bg-red-200 dark:hover:bg-red-600/30 text-red-700 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border border-red-200 dark:border-red-600/30"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Notification
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
