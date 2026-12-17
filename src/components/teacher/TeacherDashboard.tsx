import { useState } from 'react';
import { User, Resource, PersonaJourney, ResourceType, ResourceComment } from '../../types';
import { MediaModal } from '../MediaModal';
import { 
  BookOpen, Compass, Plus, Bookmark, CheckCircle2, Coins, Shield, 
  Download, Trash2, Clock, ExternalLink, Play, Sparkles, MessageSquare 
} from 'lucide-react';
import { logAudit } from '../../utils/storage';

interface TeacherDashboardProps {
  currentUser: User;
  resources: Resource[];
  journeys: PersonaJourney[];
  comments: ResourceComment[];
  onUpdateUser: (updated: User) => void;
  onAddResource: (newRes: Resource) => void;
  onAddComment: (newComment: ResourceComment) => void;
  onDeleteAccount: () => void;
}

export function TeacherDashboard({
  currentUser,
  resources,
  journeys,
  comments,
  onUpdateUser,
  onAddResource,
  onAddComment,
  onDeleteAccount
}: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<'journey' | 'pool' | 'analytics'>('journey');
  const [activeMediaResource, setActiveMediaResource] = useState<Resource | null>(null);

  // Add Resource Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<ResourceType>('link');
  const [newPayload, setNewPayload] = useState('');
  const [newDuration, setNewDuration] = useState(15);

  const personaTitles: Record<string, { title: string; desc: string }> = {
    curious_explorer: { title: 'Curious Explorer', desc: 'Focused on bite-sized learning explainers, visual scaffolds, and low-stakes classroom micro-tries.' },
    guided_builder: { title: 'Guided Builder', desc: 'Focused on empathy vignettes, quick-win confidence builders, and 1-on-1 coordinator reflection prompts.' },
    steady_practitioner: { title: 'Steady Practitioner', desc: 'Focused on workload-triage templates, time-saving assistive tools, and boundary-setting strategies.' },
    peer_anchor: { title: 'Peer Anchor', desc: 'Focused on advanced complex differentiation, peer-observation hosting guides, and team huddle facilitation.' }
  };

  const currentPersona = currentUser.personaId || 'curious_explorer';
  const personaInfo = personaTitles[currentPersona] || { title: currentPersona, desc: 'Personalized professional journey.' };

  const assignedJourney = journeys.find(j => j.personaId === currentPersona && !j.schoolId) || journeys[0];
  const journeyModules = assignedJourney ? assignedJourney.modules : [];

  const allJourneyResourceIds = Array.from(new Set([
    ...journeyModules.flatMap(m => m.resourceIds),
    ...currentUser.customJourneyAdditions
  ]));
  const journeyResources = resources.filter(r => allJourneyResourceIds.includes(r.id));

  const completedCount = currentUser.completedResourceIds.length;
  const totalDurationMinutes = journeyResources
    .filter(r => currentUser.completedResourceIds.includes(r.id))
    .reduce((acc, r) => acc + r.durationMinutes, 0);

  const commonPoolResources = resources.filter(r => r.inCommonPool);

  const handleCompleteResource = (resourceId: string, coinsEarned: number, commentText: string) => {
    if (currentUser.completedResourceIds.includes(resourceId)) return;
    
    const updatedUser: User = {
      ...currentUser,
      coins: currentUser.coins + coinsEarned,
      completedResourceIds: [...currentUser.completedResourceIds, resourceId]
    };
    onUpdateUser(updatedUser);

    const newComment: ResourceComment = {
      id: 'com_' + Date.now(),
      resourceId,
      userId: currentUser.id,
      userName: currentUser.name,
      comment: commentText,
      createdAt: new Date().toISOString().split('T')[0]
    };
    onAddComment(newComment);

    logAudit(currentUser.id, currentUser.name, 'COMPLETE_RESOURCE', `Completed resource ${resourceId}, added feedback comment, and earned ${coinsEarned} coins.`);
  };

  const handleBookmark = (resourceId: string) => {
    const isSaved = currentUser.savedResourceIds.includes(resourceId);
    const updatedSaved = isSaved 
      ? currentUser.savedResourceIds.filter(id => id !== resourceId)
      : [...currentUser.savedResourceIds, resourceId];
    
    onUpdateUser({ ...currentUser, savedResourceIds: updatedSaved });
  };

  const handleAddToJourney = (resourceId: string) => {
    if (currentUser.customJourneyAdditions.includes(resourceId)) return;
    onUpdateUser({
      ...currentUser,
      customJourneyAdditions: [...currentUser.customJourneyAdditions, resourceId]
    });
  };

  const handleCreateResourceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRes: Resource = {
      id: 'res_' + Date.now(),
      title: newTitle,
      description: newDesc,
      type: newType,
      payload: newPayload || 'https://www.onderwijskennis.nl',
      durationMinutes: Number(newDuration),
      coins: 15,
      tagsTpack: ['LK', 'TPK'],
      tagsSbl: ['3. Didactic (Basic)'],
      tagsSkillWill: [currentPersona],
      createdByUserId: currentUser.id,
      createdByRole: currentUser.role,
      schoolId: currentUser.schoolId,
      inCommonPool: true,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddResource(newRes);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewDesc('');
    setNewPayload('');
    logAudit(currentUser.id, currentUser.name, 'CREATE_RESOURCE', `Submitted new lesson "${newTitle}" to Common Pool.`);
    alert('Lesson successfully shared with the Common Pool and notified to your school coordinator!');
  };

  const handleToggleConsent = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;
    onUpdateUser({ ...currentUser, consentShareProgress: val });
    logAudit(currentUser.id, currentUser.name, 'GDPR_CONSENT_CHANGE', `Changed consentShareProgress to ${val}`);
  };

  // Export data as Excel-compatible CSV format
  const handleExportExcel = () => {
    const csvRows = [
      ['Metric', 'Value'],
      ['User ID', currentUser.id],
      ['Name', currentUser.name],
      ['Email', currentUser.email],
      ['Role', currentUser.role],
      ['School ID', currentUser.schoolId || 'N/A'],
      ['Persona', currentPersona],
      ['Coins Earned', currentUser.coins],
      ['Completed Lessons Count', completedCount],
      ['Total Time Spent (Minutes)', totalDurationMinutes],
      ['GDPR Consent Share Progress', currentUser.consentShareProgress ? 'Yes' : 'No']
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `passendleren_analytics_${currentUser.id}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    logAudit(currentUser.id, currentUser.name, 'GDPR_EXPORT_EXCEL', 'Exported learning analytics as Excel-compatible CSV spreadsheet.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Persona Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-2 backdrop-blur-xs">
            <Compass className="w-3.5 h-3.5" />
            <span>Assigned Persona</span>
          </div>
          <h1 className="text-2xl font-bold">{personaInfo.title}</h1>
          <p className="text-xs text-blue-100 mt-1 max-w-xl leading-relaxed">{personaInfo.desc}</p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-xs px-5 py-3 rounded-2xl border border-white/20">
          <div className="text-center">
            <span className="block text-2xl font-bold">{currentUser.coins}</span>
            <span className="text-[11px] text-blue-200">Coins Wallet</span>
          </div>
          <div className="h-8 w-px bg-white/20"></div>
          <div className="text-center">
            <span className="block text-2xl font-bold">{completedCount}</span>
            <span className="text-[11px] text-blue-200">Modules Done</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab('journey')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'journey' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Zig-Zag Learning Journey Map
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pool')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'pool' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Common Pool &amp; Sharing
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Learning Analytics (Excel) &amp; Privacy
        </button>
      </div>

      {/* TAB 1: ZIG-ZAG JOURNEY MAP */}
      {activeTab === 'journey' && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Your Interactive Zig-Zag Journey Map</h2>
              <p className="text-xs text-gray-500">Complete each module by exploring lessons and leaving classroom feedback.</p>
            </div>
            <span className="text-xs px-3 py-1 bg-blue-50 text-blue-700 font-semibold rounded-full border border-blue-200">
              {completedCount} of {journeyResources.length} Completed
            </span>
          </div>

          <div className="relative py-6 px-4">
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-indigo-500 to-emerald-500 -translate-x-1/2 rounded-full z-0"></div>

            <div className="space-y-12 relative z-10">
              {journeyModules.map((mod, modIdx) => {
                const modResList = resources.filter(r => mod.resourceIds.includes(r.id));
                const isEven = modIdx % 2 === 0;

                return (
                  <div key={mod.id} className={`flex flex-col md:flex-row items-center gap-8 ${isEven ? 'md:flex-row-reverse' : ''}`}>
                    <div className="w-full md:w-[calc(50%-2rem)] bg-white border border-gray-200 rounded-3xl p-6 shadow-sm hover:border-blue-300 transition-all space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                          Module {modIdx + 1} &bull; SBL: {mod.sblCompetency}
                        </span>
                        <span className="text-xs font-semibold text-gray-500">{modResList.length} Lessons</span>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-gray-900 mb-1">{mod.moduleName}</h3>
                        <p className="text-xs text-gray-600 leading-relaxed">{mod.description}</p>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-gray-100">
                        {modResList.map(res => {
                          const isDone = currentUser.completedResourceIds.includes(res.id);

                          return (
                            <div key={res.id} className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className="text-[10px] font-semibold text-blue-700 bg-blue-100/60 px-2 py-0.5 rounded uppercase">
                                    {res.type.replace('_', ' ')}
                                  </span>
                                  <span className="text-[11px] text-amber-600 font-semibold">+{res.coins} Coins</span>
                                </div>
                                <h4 className="text-xs font-bold text-gray-900">{res.title}</h4>
                              </div>

                              <button
                                type="button"
                                onClick={() => setActiveMediaResource(res)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 shadow-xs transition-colors flex items-center gap-1 cursor-pointer ${isDone ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                              >
                                <Play className="w-3 h-3" />
                                <span>{isDone ? 'Review' : 'Start'}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="hidden md:flex w-12 h-12 rounded-2xl bg-blue-600 text-white font-bold items-center justify-center shadow-md z-20 shrink-0">
                      {modIdx + 1}
                    </div>

                    <div className="hidden md:block w-[calc(50%-2rem)]"></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMMON POOL */}
      {activeTab === 'pool' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Common Pool Lessons</h2>
              <p className="text-xs text-gray-600">Discover and share practical examples from across the network.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Lesson</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commonPoolResources.map(res => {
              const isBookmarked = currentUser.savedResourceIds.includes(res.id);

              return (
                <div key={res.id} className="p-5 rounded-2xl border border-gray-200 bg-white shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded">
                        {res.type.replace('_', ' ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleBookmark(res.id)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${isBookmarked ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'}`}
                        title="Bookmark"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-gray-900 mb-1">{res.title}</h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{res.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                    <span className="text-amber-600 font-semibold flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" /> +{res.coins} Coins
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveMediaResource(res)}
                      className="px-3.5 py-1.5 bg-blue-50 text-blue-700 rounded-xl font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      View &rarr;
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LEARNING ANALYTICS (EXCEL) & PRIVACY */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Total Learning Time Spent</span>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalDurationMinutes} Minutes</h3>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Lessons Finished</span>
              <h3 className="text-2xl font-bold text-blue-600 mt-1">{completedCount} / {journeyResources.length}</h3>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Total Coins Earned</span>
              <h3 className="text-2xl font-bold text-amber-600 mt-1">{currentUser.coins} Coins</h3>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">GDPR (AVG) Privacy &amp; Excel Analytics Export</h3>
                  <p className="text-xs text-gray-500">Export your learning metrics to Excel (.csv) or manage your consent settings.</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 flex items-start justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-blue-900 mb-1">Share Learning Analytics with School (Coordinator / Principal)</h4>
                <p className="text-xs text-blue-700 leading-relaxed">
                  When enabled, your school dashboard includes your time spent, lessons finished, and coins in school analytics. When disabled, you remain strictly private ($k \ge 5$).
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={currentUser.consentShareProgress}
                  onChange={handleToggleConsent}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={handleExportExcel}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Analytics to Excel (.CSV Format — Art. 15)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to delete your account and erase all data?')) {
                    onDeleteAccount();
                  }
                }}
                className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2 border border-red-200 transition-colors shadow-xs cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
                <span>Delete Account &amp; Erase Data (Art. 17)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lesson Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-4">+ Share New Lesson with Common Pool</h3>
            <form onSubmit={handleCreateResourceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dyslexia Cheat Sheet in Grade 5"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Brief description of practical classroom application..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Format</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as ResourceType)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="link">Link / Website</option>
                    <option value="podcast">Podcast</option>
                    <option value="youtube">YouTube Video</option>
                    <option value="html_game">HTML5 Mini-Game</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={e => setNewDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">URL or HTML Snippet</label>
                <input
                  type="text"
                  required
                  placeholder="https://... or HTML code"
                  value={newPayload}
                  onChange={e => setNewPayload(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 shadow-sm cursor-pointer"
                >
                  Share with Network
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Modal */}
      {activeMediaResource && (
        <MediaModal
          resource={activeMediaResource}
          isCompleted={currentUser.completedResourceIds.includes(activeMediaResource.id)}
          currentUser={currentUser}
          comments={comments}
          onClose={() => setActiveMediaResource(null)}
          onCompleteResource={(resId, coins, commentText) => {
            handleCompleteResource(resId, coins, commentText);
            setActiveMediaResource(null);
          }}
        />
      )}
    </div>
  );
}
