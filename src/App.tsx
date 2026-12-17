import { useState, useEffect } from 'react';
import { User, Resource, PersonaJourney, AuditLog, SchoolNotification, ResourceComment } from './types';
import { 
  getStoredUsers, saveStoredUsers,
  getStoredResources, saveStoredResources,
  getStoredJourneys, saveStoredJourneys,
  getStoredAudits, logAudit,
  getStoredNotifications, saveStoredNotifications,
  getStoredComments, saveStoredComments,
  getCurrentUserId, setCurrentUserId
} from './utils/storage';
import { RoleGateway } from './components/RoleGateway';
import { BaselineWizard } from './components/BaselineWizard';
import { Navbar } from './components/Navbar';
import { SemanticSearchDrawer } from './components/SemanticSearchDrawer';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { SchoolDashboard } from './components/school/SchoolDashboard';
import { MunicipalityDashboard } from './components/municipality/MunicipalityDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { MediaModal } from './components/MediaModal';
import { Search } from 'lucide-react';

export default function App() {
  const [users, setUsers] = useState<User[]>(getStoredUsers());
  const [resources, setResources] = useState<Resource[]>(getStoredResources());
  const [journeys, setJourneys] = useState<PersonaJourney[]>(getStoredJourneys());
  const [audits, setAudits] = useState<AuditLog[]>(getStoredAudits());
  const [notifications, setNotifications] = useState<SchoolNotification[]>(getStoredNotifications());
  const [comments, setComments] = useState<ResourceComment[]>(getStoredComments());
  
  const [currentUserId, setCurrentUserIdState] = useState<string | null>(() => {
    const id = getCurrentUserId();
    return id;
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedMediaRes, setSelectedMediaRes] = useState<Resource | null>(null);

  const currentUser = users.find(u => u.id === currentUserId) || null;

  useEffect(() => {
    saveStoredUsers(users);
  }, [users]);

  useEffect(() => {
    saveStoredResources(resources);
  }, [resources]);

  useEffect(() => {
    saveStoredJourneys(journeys);
  }, [journeys]);

  useEffect(() => {
    saveStoredNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveStoredComments(comments);
  }, [comments]);

  const handleSelectUser = (user: User) => {
    setCurrentUserId(user.id);
    setCurrentUserIdState(user.id);
  };

  const handleCreateUser = (newUser: User) => {
    const updated = [...users, newUser];
    setUsers(updated);
  };

  const handleQuickDemoSwitch = (userId: string) => {
    setCurrentUserId(userId);
    setCurrentUserIdState(userId);
    const u = users.find(item => item.id === userId);
    if (u) {
      logAudit(u.id, u.name, 'QUICK_SWITCH', `Switched to demo user ${u.name} (${u.role})`);
      setAudits(getStoredAudits());
    }
  };

  const handleUpdateUser = (updatedUser: User) => {
    const updated = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updated);
  };

  const handleAddResource = (newRes: Resource) => {
    const updated = [newRes, ...resources];
    setResources(updated);

    if (newRes.schoolId) {
      const newNotif: SchoolNotification = {
        id: 'notif_' + Date.now(),
        schoolId: newRes.schoolId,
        title: 'New Lesson Shared',
        message: `${currentUser?.name || 'Teacher'} shared "${newRes.title}" with the Common Pool.`,
        createdAt: new Date().toISOString(),
        read: false
      };
      setNotifications([newNotif, ...notifications]);
    }
  };

  const handleUpdateJourney = (updatedJourney: PersonaJourney) => {
    const updated = journeys.map(j => (j.personaId === updatedJourney.personaId && j.schoolId === updatedJourney.schoolId) ? updatedJourney : j);
    if (!updated.some(j => j.personaId === updatedJourney.personaId && j.schoolId === updatedJourney.schoolId)) {
      updated.push(updatedJourney);
    }
    setJourneys(updated);
  };

  const handleAddComment = (newComment: ResourceComment) => {
    setComments([newComment, ...comments]);
  };

  const handleDeleteAccount = () => {
    if (!currentUser) return;
    const filtered = users.filter(u => u.id !== currentUser.id);
    setUsers(filtered);
    logAudit(currentUser.id, currentUser.name, 'DELETE_ACCOUNT', 'Permanently erased account and data under GDPR Art. 17.');
    setCurrentUserId('');
    setCurrentUserIdState(null);
    alert('Account successfully deleted and all data erased under GDPR Art. 17.');
  };

  const handleMarkNotificationsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    saveStoredNotifications(updated);
  };

  const handleBookmark = (resourceId: string) => {
    if (!currentUser) return;
    const isSaved = currentUser.savedResourceIds.includes(resourceId);
    const updatedSaved = isSaved 
      ? currentUser.savedResourceIds.filter(id => id !== resourceId)
      : [...currentUser.savedResourceIds, resourceId];
    
    handleUpdateUser({ ...currentUser, savedResourceIds: updatedSaved });
  };

  const handleAddToJourney = (resourceId: string) => {
    if (!currentUser) return;
    if (currentUser.customJourneyAdditions.includes(resourceId)) return;
    handleUpdateUser({
      ...currentUser,
      customJourneyAdditions: [...currentUser.customJourneyAdditions, resourceId]
    });
  };

  if (!currentUser) {
    return (
      <RoleGateway
        users={users}
        onSelectUser={handleSelectUser}
        onCreateUser={handleCreateUser}
        onQuickDemoSwitch={handleQuickDemoSwitch}
      />
    );
  }

  if (currentUser.role === 'teacher' && !currentUser.baselineCompleted) {
    return (
      <BaselineWizard
        user={currentUser}
        onComplete={updated => {
          handleUpdateUser(updated);
          setAudits(getStoredAudits());
        }}
      />
    );
  }

  const userNotifications = currentUser.schoolId 
    ? notifications.filter(n => n.schoolId === currentUser.schoolId)
    : notifications;

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-['Plus_Jakarta_Sans',sans-serif] relative">
      <Navbar
        currentUser={currentUser}
        notifications={userNotifications}
        onLogout={() => {
          setCurrentUserId('');
          setCurrentUserIdState(null);
        }}
        onMarkNotificationsRead={handleMarkNotificationsRead}
      />

      <main className="flex-1 pb-24">
        {currentUser.role === 'teacher' && (
          <TeacherDashboard
            currentUser={currentUser}
            resources={resources}
            journeys={journeys}
            comments={comments}
            onUpdateUser={handleUpdateUser}
            onAddResource={handleAddResource}
            onAddComment={handleAddComment}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        {currentUser.role === 'school' && (
          <SchoolDashboard
            currentUser={currentUser}
            users={users}
            resources={resources}
            journeys={journeys}
            notifications={notifications}
            onUpdateUser={handleUpdateUser}
            onUpdateJourney={handleUpdateJourney}
          />
        )}

        {currentUser.role === 'municipality' && (
          <MunicipalityDashboard
            currentUser={currentUser}
            resources={resources}
            journeys={journeys}
            users={users}
            onAddResource={handleAddResource}
            onUpdateJourney={handleUpdateJourney}
          />
        )}

        {currentUser.role === 'admin' && (
          <AdminDashboard
            currentUser={currentUser}
            users={users}
            audits={audits}
            resources={resources}
            onUpdateUser={handleUpdateUser}
          />
        )}
      </main>

      {/* Floating Chatbot-Style Search Circle Button at Bottom-Right */}
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-blue-600 text-white shadow-2xl flex items-center justify-center hover:bg-blue-700 transition-all hover:scale-105 z-40 group cursor-pointer"
        title="Open Local Semantic Search Assistant"
      >
        <Search className="w-6 h-6" />
        <span className="absolute right-16 bg-gray-900 text-white text-[11px] px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md pointer-events-none">
          Search Assistant
        </span>
      </button>

      <SemanticSearchDrawer
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        resources={resources}
        currentUser={currentUser}
        onBookmark={handleBookmark}
        onAddToJourney={handleAddToJourney}
        onSelectResource={res => {
          setIsSearchOpen(false);
          setSelectedMediaRes(res);
        }}
      />

      {selectedMediaRes && (
        <MediaModal
          resource={selectedMediaRes}
          isCompleted={currentUser.completedResourceIds.includes(selectedMediaRes.id)}
          currentUser={currentUser}
          comments={comments}
          onClose={() => setSelectedMediaRes(null)}
          onCompleteResource={(resId, coins, commentText) => {
            if (!currentUser.completedResourceIds.includes(resId)) {
              handleUpdateUser({
                ...currentUser,
                coins: currentUser.coins + coins,
                completedResourceIds: [...currentUser.completedResourceIds, resId]
              });
              handleAddComment({
                id: 'com_' + Date.now(),
                resourceId: resId,
                userId: currentUser.id,
                userName: currentUser.name,
                comment: commentText,
                createdAt: new Date().toISOString().split('T')[0]
              });
            }
            setSelectedMediaRes(null);
          }}
        />
      )}
    </div>
  );
}
