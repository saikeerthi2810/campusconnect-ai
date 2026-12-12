import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function NotificationBell({ audience = 'student' }) {
  const navigate = useNavigate();
  const {
    studentNotifications,
    coordinatorNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const [open, setOpen] = useState(false);

  const list =
    audience === 'coordinator' ? coordinatorNotifications : studentNotifications;
  const unread = list.filter((n) => !n.read).length;

  const handleItemClick = (item) => {
    markNotificationRead(item.id);
    setOpen(false);
    if (audience === 'coordinator') {
      navigate(
        item.requestId
          ? `/app/staff/requests?highlight=${item.requestId}`
          : '/app/staff/requests'
      );
    } else {
      navigate('/app/student/requests');
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unread} unread)`}
        className="relative p-2 rounded-[10px] border border-[#243B55] bg-[#122033] hover:bg-[#172940] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4 text-[#2DD4BF]" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D98A1C] text-white text-[10px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-[16px] bg-[#122033] border border-[#2C4666] shadow-2xl overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-[#243B55] flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F1F5F9]">
                  In-App Notifications ({unread} unread)
                </span>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsRead(audience)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5EEAD4] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#243B55]">
                {list.length === 0 ? (
                  <p className="p-4 text-xs text-[#94A3B8] text-center">
                    No notifications yet.
                  </p>
                ) : (
                  list.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`w-full text-left p-3.5 hover:bg-[#172940] transition-colors cursor-pointer flex items-start gap-2.5 ${
                        item.read ? 'opacity-70' : 'bg-[#133840]/25'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          item.read ? 'bg-[#36567A]' : 'bg-[#2DD4BF]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#F1F5F9]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-relaxed">
                          {item.message}
                        </p>
                        <span className="text-[10px] text-[#64748B] mt-1 block">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
