import { useState } from 'react';
import { User, Resource, PersonaJourney, SchoolNotification, PersonaId, JourneyModule } from '../../types';
import { Building2, Users, Sliders, Bell, ShieldCheck, CheckCircle2, AlertCircle, Plus, Eye, Lock, BarChart3, Star, Trash2 } from 'lucide-react';
import { logAudit, getStoredPersonas } from '../../utils/storage';
import { SblHeptagonChart } from '../SblHeptagonChart';

interface SchoolDashboardProps {
  currentUser: User;
  users: User[];
  resources: Resource[];
  journeys: PersonaJourney[];
  notifications: SchoolNotification[];
  onUpdateUser: (updated: User) => void;
  onUpdateJourney: (journey: PersonaJourney) => void;
}

export function SchoolDashboard({
  currentUser,
  users,
  resources,
  journeys,
  notifications,
  onUpdateUser,
  onUpdateJourney
}: SchoolDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'teachers' | 'customize' | 'overview'>('analytics');
  const [calibratingTeacher, setCalibratingTeacher] = useState<User | null>(null);
  const [personas] = useState(getStoredPersonas());
  const [selectedPersonaTab, setSelectedPersonaTab] = useState<PersonaId>(personas[0]?.id || 'curious_explorer');

  // School custom module builder state
  const [newModuleName, setNewModuleName] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [selectedSblCompetency, setSelectedSblCompetency] = useState('2. Pedagogical');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState<'Basic' | 'Complex'>('Basic');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedLessonToAdd, setSelectedLessonToAdd] = useState<string>('');
  const [moduleLessonIds, setModuleLessonIds] = useState<string[]>([]);

  // Calibration 4 sliders (1-5)
  const [slider1, setSlider1] = useState(3.5);
  const [slider2, setSlider2] = useState(3.5);
  const [slider3, setSlider3] = useState(3.5);
  const [slider4, setSlider4] = useState(3.5);

  const schoolTeachers = users.filter(u => u.role === 'teacher' && u.schoolId === currentUser.schoolId);
  const schoolNotifs = notifications.filter(n => n.schoolId === currentUser.schoolId);

  const consentedTeachers = schoolTeachers.filter(t => t.consentShareProgress);
  const totalSchoolCompleted = consentedTeachers.reduce((acc, t) => acc + t.completedResourceIds.length, 0);
  const totalSchoolTimeMinutes = totalSchoolCompleted * 15;
  const totalSchoolCoins = consentedTeachers.reduce((acc, t) => acc + t.coins, 0);
  const schoolTeacherRating = 4.7; // School-level aggregated KPI rating (1.0 - 5.0)

  const handleOpenCalibrate = (t: User) => {
    setCalibratingTeacher(t);
    if (t.schoolScore) {
      setSlider1(t.schoolScore.skill);
      setSlider2(t.schoolScore.will);
    }
  };

  const handleSaveCalibration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calibratingTeacher) return;

    const schoolSkill = Number(((slider1 + slider2) / 2).toFixed(1));
    const schoolWill = Number(((slider3 + slider4) / 2).toFixed(1));

    const tSkill = calibratingTeacher.teacherScore?.skill || 3.0;
    const tWill = calibratingTeacher.teacherScore?.will || 3.0;

    const finalSkill = Number((0.5 * tSkill + 0.5 * schoolSkill).toFixed(1));
    const finalWill = Number((0.5 * tWill + 0.5 * schoolWill).toFixed(1));

    const isHighSkill = finalSkill >= 3.2;
    const isHighWill = finalWill >= 3.2;

    let persona: PersonaId = personas[0]?.id || 'curious_explorer';
    if (!isHighSkill && isHighWill) persona = personas[0]?.id || 'curious_explorer';
    else if (!isHighSkill && !isHighWill) persona = personas[1]?.id || 'guided_builder';
    else if (isHighSkill && !isHighWill) persona = personas[2]?.id || 'steady_practitioner';
    else if (isHighSkill && isHighWill) persona = personas[3]?.id || 'peer_anchor';

    const updatedTeacher: User = {
      ...calibratingTeacher,
      schoolScore: { skill: schoolSkill, will: schoolWill },
      personaId: persona
    };

    onUpdateUser(updatedTeacher);
    logAudit(currentUser.id, currentUser.name, 'CALIBRATE_TEACHER', `Calibrated teacher ${calibratingTeacher.name}. Assigned persona: ${persona}`);
    setCalibratingTeacher(null);
    alert(`Calibration saved! The persona for ${calibratingTeacher.name} has been updated to ${persona}.`);
  };

  const muniJourney = journeys.find(j => j.personaId === selectedPersonaTab && !j.schoolId) || {
    personaId: selectedPersonaTab,
    municipalityId: currentUser.municipalityId,
    modules: []
  };

  const schoolJourney = journeys.find(j => j.personaId === selectedPersonaTab && j.schoolId === currentUser.schoolId) || {
    personaId: selectedPersonaTab,
    municipalityId: currentUser.municipalityId,
    schoolId: currentUser.schoolId,
    modules: []
  };

  const handleAddSchoolModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModuleName.trim() || moduleLessonIds.length === 0) {
      alert('Please enter a module name and add at least one lesson.');
      return;
    }

    const attachedLessons = resources.filter(r => moduleLessonIds.includes(r.id));
    const inheritedTpack = Array.from(new Set(attachedLessons.flatMap(l => l.tagsTpack)));

    const newModule: JourneyModule = {
      id: 'sch_mod_' + Date.now(),
      moduleName: newModuleName.trim(),
      description: newModuleDesc.trim(),
      sblCompetency: selectedSblCompetency,
      skillLevel: selectedSkillLevel,
      tpackXlTags: inheritedTpack,
      resourceIds: moduleLessonIds
    };

    const updatedModules = [...schoolJourney.modules, newModule];
    const updatedJourney: PersonaJourney = {
      ...schoolJourney,
      modules: updatedModules
    };

    onUpdateJourney(updatedJourney);
    logAudit(currentUser.id, currentUser.name, 'SCHOOL_ADD_MODULE', `Added school-specific module "${newModuleName}" for ${selectedPersonaTab}.`);
    setNewModuleName('');
    setNewModuleDesc('');
    setModuleLessonIds([]);
    alert('School-specific custom module successfully added!');
  };

  const filteredLessons = resources.filter(r => {
    if (filterType === 'all') return true;
    return r.type === filterType;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">School Dashboard (Coordinator / Principal)</h1>
            <p className="text-xs text-gray-500">Butterfly Primary School &bull; {schoolTeachers.length} Registered Teachers</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3.5 py-1.5 rounded-xl border border-emerald-200 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>School Teacher Rating &amp; SBL Analytics</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-4 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          School Heptagon Analytics &amp; Rating
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('teachers')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'teachers' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          My Teachers &amp; Calibration
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('customize')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'customize' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          SOP Journey Customizer
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'overview' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Overview &amp; Notifications ({schoolNotifs.length})
        </button>
      </div>

      {/* TAB 1: SCHOOL ANALYTICS & HEPTAGON */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">School Teacher Rating</span>
              <div className="flex items-center gap-2 mt-1">
                <h3 className="text-2xl font-bold text-emerald-600">{schoolTeacherRating}</h3>
                <div className="flex text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Total Learning Time</span>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalSchoolTimeMinutes}m</h3>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Lessons Finished</span>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">{totalSchoolCompleted}</h3>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Coins Earned</span>
              <h3 className="text-2xl font-bold text-amber-600 mt-1">{totalSchoolCoins}</h3>
            </div>
          </div>

          {/* Interactive 7-Sided SBL Heptagon Chart */}
          <SblHeptagonChart
            completedModules={muniJourney.modules}
            allModules={[...muniJourney.modules, ...schoolJourney.modules]}
            resources={resources}
          />
        </div>
      )}

      {/* TAB 2: TEACHERS & CALIBRATION */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Teachers and Equal-Weight Calibration</h2>
            <span className="text-xs text-gray-500">50% Teacher Baseline + 50% School Calibration</span>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                  <th className="p-4">Teacher</th>
                  <th className="p-4">Consent Status</th>
                  <th className="p-4">Active Persona</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {schoolTeachers.map(t => {
                  const hasConsented = t.consentShareProgress;
                  const percent = Math.round((t.completedResourceIds.length / 3) * 100);

                  return (
                    <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-bold text-gray-900">
                        {t.name}
                        <span className="block font-normal text-[11px] text-gray-500">{t.email}</span>
                      </td>
                      <td className="p-4">
                        {hasConsented ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" /> Consented (Shared)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold text-[10px]">
                            <Lock className="w-3 h-3" /> Private (No consent)
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        {hasConsented ? (
                          <span className="font-semibold text-blue-700 capitalize">{t.personaId?.replace('_', ' ')}</span>
                        ) : (
                          <span className="text-gray-400 italic">Hidden (Private)</span>
                        )}
                      </td>
                      <td className="p-4">
                        {hasConsented ? (
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 h-2 rounded-full overflow-hidden">
                              <div className="bg-emerald-600 h-full" style={{ width: `${Math.min(percent, 100)}%` }}></div>
                            </div>
                            <span className="text-gray-600 font-medium">{t.completedResourceIds.length} lessons</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Hidden (Private)</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenCalibrate(t)}
                          className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl font-semibold transition-colors border border-emerald-200 cursor-pointer"
                        >
                          Calibrate &rarr;
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SOP JOURNEY CUSTOMIZER */}
      {activeTab === 'customize' && (
        <div className="space-y-6">
          <div className="flex gap-2 bg-white p-2 rounded-2xl border border-gray-200 flex-wrap">
            {personas.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPersonaTab(p.id)}
                className={`flex-1 min-w-[120px] py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${selectedPersonaTab === p.id ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-950">+ Add School Custom Module (SOP Customization)</h3>
            <form onSubmit={handleAddSchoolModule} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Module Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Butterfly School Protocol"
                    value={newModuleName}
                    onChange={e => setNewModuleName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">SBL Competency</label>
                  <select
                    value={selectedSblCompetency}
                    onChange={e => setSelectedSblCompetency(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="1. Interpersonal">1. Interpersonal</option>
                    <option value="2. Pedagogical">2. Pedagogical</option>
                    <option value="3. Subject-specific & Didactic">3. Subject-specific & Didactic</option>
                    <option value="4. Organizational">4. Organizational</option>
                    <option value="5. Collaborating with Colleagues">5. Collaborating with Colleagues</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Skill Level</label>
                  <select
                    value={selectedSkillLevel}
                    onChange={e => setSelectedSkillLevel(e.target.value as 'Basic' | 'Complex')}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="Basic">Basic</option>
                    <option value="Complex">Complex</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Brief description..."
                  value={newModuleDesc}
                  onChange={e => setNewModuleDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
                <span className="text-xs font-bold text-gray-900">Select &amp; Add Lessons to Module</span>
                <div className="flex gap-3 items-center flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <select
                      value={filterType}
                      onChange={e => setFilterType(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                    >
                      <option value="all">All Formats</option>
                      <option value="podcast">Podcast</option>
                      <option value="youtube">YouTube Video</option>
                      <option value="link">Link</option>
                      <option value="html_game">HTML5 Mini-Game</option>
                    </select>
                  </div>
                  <div className="flex-[2] min-w-[260px]">
                    <select
                      value={selectedLessonToAdd}
                      onChange={e => setSelectedLessonToAdd(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                    >
                      <option value="">-- Select a lesson --</option>
                      {filteredLessons.filter(l => !moduleLessonIds.includes(l.id)).map(l => (
                        <option key={l.id} value={l.id}>{l.title} ({l.type})</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLessonToAdd && !moduleLessonIds.includes(selectedLessonToAdd)) {
                        setModuleLessonIds([...moduleLessonIds, selectedLessonToAdd]);
                        setSelectedLessonToAdd('');
                      }
                    }}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                  >
                    + Add Lesson
                  </button>
                </div>

                {moduleLessonIds.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {moduleLessonIds.map((id, idx) => {
                      const lesson = resources.find(r => r.id === id);
                      if (!lesson) return null;
                      return (
                        <div key={id} className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 text-xs">
                          <span>{idx + 1}. {lesson.title}</span>
                          <button
                            type="button"
                            onClick={() => setModuleLessonIds(moduleLessonIds.filter(i => i !== id))}
                            className="text-red-600 text-[11px] font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 shadow-sm cursor-pointer"
              >
                Add School Module
              </button>
            </form>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-950">Municipality Base Modules (Protected / View-Only)</h3>
            <div className="space-y-3">
              {muniJourney.modules.map((mod, idx) => (
                <div key={mod.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-amber-700">Municipality Module {idx + 1}: {mod.moduleName}</span>
                    <p className="text-gray-600 mt-0.5">{mod.description}</p>
                  </div>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-semibold">Protected</span>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-bold text-gray-950 pt-4 border-t border-gray-100">School Custom Modules</h3>
            {schoolJourney.modules.length === 0 ? (
              <p className="text-xs text-gray-500">No school-specific custom modules added yet.</p>
            ) : (
              <div className="space-y-3">
                {schoolJourney.modules.map((mod, idx) => (
                  <div key={mod.id} className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/30 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold text-emerald-700">School Module {idx + 1}: {mod.moduleName}</span>
                      <p className="text-gray-600 mt-0.5">{mod.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = schoolJourney.modules.filter(m => m.id !== mod.id);
                        onUpdateJourney({ ...schoolJourney, modules: updated });
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-600" />
              <span>Teacher Notifications</span>
            </h3>
            {schoolNotifs.length === 0 ? (
              <p className="text-xs text-gray-500">No new notifications.</p>
            ) : (
              <div className="space-y-3">
                {schoolNotifs.map(n => (
                  <div key={n.id} className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100 flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">{n.title}</h4>
                      <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
                    </div>
                    <span className="text-[10px] text-gray-400">{n.createdAt}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Calibrate Teacher Modal */}
      {calibratingTeacher && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-1">
              Calibration for {calibratingTeacher.name}
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              Rate observations on a scale of 1 to 5. The system automatically computes the 50/50 weighted final score.
            </p>

            <form onSubmit={handleSaveCalibration} className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                  <span>1. Pedagogical Clarity &amp; Instruction</span>
                  <span className="font-bold text-emerald-600">{slider1} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="0.5"
                  value={slider1}
                  onChange={e => setSlider1(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                  <span>2. Learner Adaptation &amp; Differentiation</span>
                  <span className="font-bold text-emerald-600">{slider2} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="0.5"
                  value={slider2}
                  onChange={e => setSlider2(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                  <span>3. Support Collaboration &amp; Consultation</span>
                  <span className="font-bold text-emerald-600">{slider3} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="0.5"
                  value={slider3}
                  onChange={e => setSlider3(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-gray-700 mb-1">
                  <span>4. Classroom Structure &amp; Stimulus Regulation</span>
                  <span className="font-bold text-emerald-600">{slider4} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="0.5"
                  value={slider4}
                  onChange={e => setSlider4(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCalibratingTeacher(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 shadow-sm cursor-pointer"
                >
                  Save &amp; Calculate Persona
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
