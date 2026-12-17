import { useState } from 'react';
import { User, SchoolNotification } from '../types';
import { ShieldCheck, LogOut, Coins, Bell, Check } from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  notifications: SchoolNotification[];
  onLogout: () => void;
  onMarkNotificationsRead: () => void;
}

export function Navbar({ currentUser, notifications, onLogout, onMarkNotificationsRead }: NavbarProps) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const roleLabels: Record<string, string> = {
    teacher: 'Teacher',
    school: 'School (Coordinator)',
    municipality: 'Municipality / SWV',
    admin: 'Master Admin'
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleOpenNotif = () => {
    setIsNotifOpen(!isNotifOpen);
    if (!isNotifOpen && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200 px-6 py-3.5 flex items-center justify-between gap-8">
      {/* Zone 1: Brand title */}
      <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <span className="text-base font-bold tracking-tight text-gray-900">PassendLeren</span>
      </div>

      {/* Zone 2: Navigation / User info */}
      <div className="hidden md:flex items-center gap-4 text-xs font-medium text-gray-600">
        <span className="px-3 py-1 bg-gray-100 rounded-full text-gray-800 font-semibold border border-gray-200">
          Role: {roleLabels[currentUser.role]}
        </span>
        <span className="text-gray-400">&bull;</span>
        <span className="truncate max-w-[200px]">{currentUser.name}</span>
        {currentUser.schoolId && (
          <span className="text-gray-400 text-[11px]">({currentUser.schoolId.replace('school_', '').replace('_', ' ')})</span>
        )}
      </div>

      {/* Zone 3: Actions (Coins, Notification bell, Logout) */}
      <div className="flex items-center gap-3 shrink-0 relative">
        {currentUser.role === 'teacher' && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-semibold shadow-xs">
            <Coins className="w-3.5 h-3.5 text-amber-600" />
            <span>{currentUser.coins} Coins</span>
          </div>
        )}

        {/* Interactive Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={handleOpenNotif}
            className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors relative cursor-pointer"
            title="Notifications & Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl p-4 z-50 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="text-xs font-bold text-gray-900">Notifications &amp; Alerts</h4>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen(false)}
                  className="text-[11px] text-blue-600 hover:underline"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-gray-400 italic py-4 text-center">No notifications yet.</p>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold text-gray-900">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-gray-400">{n.createdAt}</span>
                      </div>
                      <p className="text-gray-600 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-semibold transition-colors border border-red-200 cursor-pointer"
          title="Log out or switch role"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Switch Role</span>
        </button>
      </div>
    </header>
  );
}
