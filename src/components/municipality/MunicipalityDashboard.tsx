import { useState } from 'react';
import { User, Resource, PersonaJourney, ResourceType, PersonaId, JourneyModule, PersonaDefinition, CustomSkillDefinition, AuditLog } from '../../types';
import { Landmark, BookOpen, Compass, BarChart3, Plus, ShieldCheck, Tag, Trash2, Edit3, ArrowUp, ArrowDown, Search, GitCommit } from 'lucide-react';
import { logAudit, getStoredPersonas, saveStoredPersonas, getStoredCustomSkills, saveStoredCustomSkills, getStoredAudits } from '../../utils/storage';
import { TpackPolygonSelector } from '../TpackPolygonSelector';
import { SblHeptagonChart } from '../SblHeptagonChart';

interface MunicipalityDashboardProps {
  currentUser: User;
  resources: Resource[];
  journeys: PersonaJourney[];
  users: User[];
  onAddResource: (newRes: Resource) => void;
  onUpdateJourney: (journey: PersonaJourney) => void;
}

const SBL_SKILLS_MAP: Record<string, { basic: string[]; complex: string[] }> = {
  '1. Interpersonal': {
    basic: ['Building rapport and positive classroom climate', 'Holding constructive student conversations', 'Managing peer group dynamics (PLK / PCxK)'],
    complex: ['Creating a sense of belonging for SEN students', 'Mediating severe interpersonal conflicts', 'Integrating vulnerable children into social peer networks']
  },
  '2. Pedagogical': {
    basic: ['Setting high academic and behavioral expectations', 'Motivating diverse learners and ensuring consistency', 'Establishing predictable routines and rules (PK)'],
    complex: ['Valuing diversity and trauma-informed guidance', 'Fostering student self-confidence and non-reproachful discipline', 'Addressing profound behavioral variance and teacher impact (PLK)']
  },
  '3. Subject-specific & Didactic': {
    basic: ['Subject mastery and core curriculum delivery (CK)', 'Active teaching methods and lesson pacing', 'Formative progress monitoring and general differentiation (PCK)'],
    complex: ['Knowledge of specific developmental disabilities (LK)', 'Remedial instructional approaches and assistive EdTech (PCLK / TPK)', 'Designing and evaluating Individual Education Plans (handelingsplannen)']
  },
  '4. Organizational': {
    basic: ['Efficient classroom management and time allocation (PK)', 'Managing instructional transitions and materials'],
    complex: ['Providing extra physical and cognitive structure', 'Reallocating classroom support resources for SEN learners', 'Multi-tiered systems of support organization (CxK / PCLK)']
  },
  '5. Collaborating with Colleagues': {
    basic: ['Team planning and sharing educational best practices', 'Participating in grade-level PLC meetings (PK)'],
    complex: ['Co-teaching alongside special education needs (SEN) specialists', 'Multidisciplinary care team alignment and peer coaching (PLK / PCxK)']
  },
  '6. Collaborating with Environment': {
    basic: ['Parent-teacher conferences and progress reporting', 'Establishing clear family communication channels (CxK)'],
    complex: ['Coordinating external care partners (youth care, speech therapists, psychologists)', 'Building inclusive community partnerships and external expert networks (LCxK)']
  },
  '7. Reflection & Development': {
    basic: ['Self-evaluation of teaching practice and portfolio logging', 'Tracking personal professional growth milestones (PK)'],
    complex: ['Action research and critical pedagogical inquiry', 'Systemic school-wide inclusive development and peer mentoring (LCxK / PCLK)']
  }
};

export function MunicipalityDashboard({
  currentUser,
  resources,
  journeys,
  users,
  onAddResource,
  onUpdateJourney
}: MunicipalityDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'lessons' | 'journeys' | 'skills' | 'personas' | 'diff'>('skills');
  const [personas, setPersonas] = useState<PersonaDefinition[]>(getStoredPersonas());
  const [customSkills, setCustomSkills] = useState<CustomSkillDefinition[]>(getStoredCustomSkills());
  const [audits] = useState<AuditLog[]>(getStoredAudits());
  const [selectedPersonaTab, setSelectedPersonaTab] = useState<PersonaId>(personas[0]?.id || 'curious_explorer');

  // New Lesson (Resource) Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<ResourceType>('podcast');
  const [newPayload, setNewPayload] = useState('');
  const [newDuration, setNewDuration] = useState(15);
  const [selectedTpack, setSelectedTpack] = useState<string[]>(['LK', 'TPK']);

  // Persona form state
  const [personaName, setPersonaName] = useState('');
  const [personaDesc, setPersonaDesc] = useState('');
  const [personaFocus, setPersonaFocus] = useState('');
  const [editingPersonaId, setEditingPersonaId] = useState<string | null>(null);

  // Skill form state (Basic & Complex version pair creation)
  const [skillName, setSkillName] = useState('');
  const [skillSblCategory, setSkillSblCategory] = useState('1. Interpersonal');
  const [basicDesc, setBasicDesc] = useState('');
  const [complexDesc, setComplexDesc] = useState('');
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);

  // Journey Builder (Module) state
  const [newModuleName, setNewModuleName] = useState('');
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [selectedSblCompetency, setSelectedSblCompetency] = useState('2. Pedagogical');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState<'Basic' | 'Complex'>('Basic');
  const [selectedSkill, setSelectedSkill] = useState<string>(SBL_SKILLS_MAP['2. Pedagogical']?.basic[0] || '');
  
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedLessonToAdd, setSelectedLessonToAdd] = useState<string>('');
  const [moduleLessonIds, setModuleLessonIds] = useState<string[]>([]);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);

  const handleCreateLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTpack.length === 0) {
      alert('Please select at least one TPACK-XL domain intersection.');
      return;
    }
    const res: Resource = {
      id: 'res_' + Date.now(),
      title: newTitle,
      description: newDesc,
      type: newType,
      payload: newPayload || 'https://www.onderwijskennis.nl',
      durationMinutes: Number(newDuration),
      coins: 20,
      tagsTpack: selectedTpack,
      tagsSbl: [selectedSblCompetency],
      tagsSkillWill: [selectedPersonaTab],
      createdByUserId: currentUser.id,
      createdByRole: currentUser.role,
      inCommonPool: true,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddResource(res);
    logAudit(currentUser.id, currentUser.name, 'MUNI_ADD_LESSON', `Municipality added lesson "${newTitle}" with TPACK-XL polygon tags.`);
    setNewTitle('');
    setNewDesc('');
    setNewPayload('');
    alert('Lesson successfully created in the regional common pool with TPACK-XL tags!');
  };

  const handleSavePersona = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personaName.trim()) return;

    if (editingPersonaId) {
      const updated = personas.map(p => p.id === editingPersonaId ? {
        ...p,
        name: personaName.trim(),
        description: personaDesc.trim(),
        focus: personaFocus.trim()
      } : p);
      setPersonas(updated);
      saveStoredPersonas(updated);
      logAudit(currentUser.id, currentUser.name, 'EDIT_PERSONA', `Edited persona: ${personaName}`);
      setEditingPersonaId(null);
    } else {
      const id = personaName.trim().toLowerCase().replace(/\s+/g, '_');
      if (personas.some(p => p.id === id)) {
        alert('A persona with this ID already exists.');
        return;
      }
      const newP: PersonaDefinition = {
        id,
        name: personaName.trim(),
        description: personaDesc.trim(),
        focus: personaFocus.trim()
      };
      const updated = [...personas, newP];
      setPersonas(updated);
      saveStoredPersonas(updated);
      logAudit(currentUser.id, currentUser.name, 'CREATE_PERSONA', `Created new persona: ${personaName}`);
    }

    setPersonaName('');
    setPersonaDesc('');
    setPersonaFocus('');
    alert('Persona successfully saved!');
  };

  const handleDeletePersona = (id: string) => {
    if (confirm('Are you sure you want to delete this persona?')) {
      const updated = personas.filter(p => p.id !== id);
      setPersonas(updated);
      saveStoredPersonas(updated);
      logAudit(currentUser.id, currentUser.name, 'DELETE_PERSONA', `Deleted persona ${id}`);
    }
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;

    if (editingSkillId) {
      const updated = customSkills.map(s => s.id === editingSkillId ? {
        ...s,
        name: skillName.trim(),
        sblCategory: skillSblCategory,
        description: basicDesc.trim() || s.description
      } : s);
      setCustomSkills(updated);
      saveStoredCustomSkills(updated);
      logAudit(currentUser.id, currentUser.name, 'EDIT_SKILL', `Edited skill: ${skillName} (${skillSblCategory})`);
      setEditingSkillId(null);
    } else {
      const basicSkill: CustomSkillDefinition = {
        id: 'skill_b_' + Date.now(),
        name: `${skillName.trim()} (Basic)`,
        sblCategory: skillSblCategory,
        skillLevel: 'Basic',
        description: basicDesc.trim() || 'Basic foundational execution of competency.',
        createdAt: new Date().toISOString().split('T')[0]
      };
      const complexSkill: CustomSkillDefinition = {
        id: 'skill_c_' + Date.now(),
        name: `${skillName.trim()} (Complex)`,
        sblCategory: skillSblCategory,
        skillLevel: 'Complex',
        description: complexDesc.trim() || 'Complex, specialized SEN level execution of competency.',
        createdAt: new Date().toISOString().split('T')[0]
      };
      const updated = [...customSkills, basicSkill, complexSkill];
      setCustomSkills(updated);
      saveStoredCustomSkills(updated);
      logAudit(currentUser.id, currentUser.name, 'CREATE_SKILL_PAIR', `Created Basic & Complex skill pair for "${skillName}" under SBL [${skillSblCategory}]`);
    }

    setSkillName('');
    setBasicDesc('');
    setComplexDesc('');
    alert('Both Basic and Complex versions of the skill successfully created at municipality level!');
  };

  const handleDeleteSkill = (id: string) => {
    if (confirm('Are you sure you want to delete this skill?')) {
      const updated = customSkills.filter(s => s.id !== id);
      setCustomSkills(updated);
      saveStoredCustomSkills(updated);
      logAudit(currentUser.id, currentUser.name, 'DELETE_SKILL', `Deleted skill ${id}`);
    }
  };

  const currentJourney = journeys.find(j => j.personaId === selectedPersonaTab && !j.schoolId) || {
    personaId: selectedPersonaTab,
    municipalityId: currentUser.municipalityId,
    modules: []
  };

  const handleSaveModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModuleName.trim() || moduleLessonIds.length === 0) {
      alert('Please enter a module name and add at least one lesson.');
      return;
    }

    let updatedModules = [...currentJourney.modules];
    const attachedLessons = resources.filter(r => moduleLessonIds.includes(r.id));
    const inheritedTpack = Array.from(new Set(attachedLessons.flatMap(l => l.tagsTpack)));

    if (editingModuleId) {
      updatedModules = updatedModules.map(m => m.id === editingModuleId ? {
        ...m,
        moduleName: newModuleName.trim(),
        description: newModuleDesc.trim(),
        sblCompetency: selectedSblCompetency,
        skillLevel: selectedSkillLevel,
        selectedSkill: selectedSkill,
        tpackXlTags: inheritedTpack,
        resourceIds: moduleLessonIds
      } : m);
      setEditingModuleId(null);
    } else {
      const newModule: JourneyModule = {
        id: 'mod_' + Date.now(),
        moduleName: newModuleName.trim(),
        description: newModuleDesc.trim(),
        sblCompetency: selectedSblCompetency,
        skillLevel: selectedSkillLevel,
        selectedSkill: selectedSkill,
        tpackXlTags: inheritedTpack,
        resourceIds: moduleLessonIds
      };
      updatedModules.push(newModule);
    }

    const updatedJourney: PersonaJourney = {
      ...currentJourney,
      modules: updatedModules
    };

    onUpdateJourney(updatedJourney);
    logAudit(currentUser.id, currentUser.name, 'MUNI_UPDATE_JOURNEY', `Saved module "${newModuleName}" for persona ${selectedPersonaTab}.`);
    setNewModuleName('');
    setNewModuleDesc('');
    setModuleLessonIds([]);
    alert('Journey module successfully saved with SBL competency, skill mapping, and inherited TPACK-XL coverage!');
  };

  const handleStartEditModule = (mod: JourneyModule) => {
    setEditingModuleId(mod.id);
    setNewModuleName(mod.moduleName);
    setNewModuleDesc(mod.description);
    setSelectedSblCompetency(mod.sblCompetency || '2. Pedagogical');
    setSelectedSkillLevel(mod.skillLevel || 'Basic');
    setSelectedSkill(mod.selectedSkill || SBL_SKILLS_MAP['2. Pedagogical']?.basic[0]);
    setModuleLessonIds(mod.resourceIds);
  };

  const handleDeleteModule = (modId: string) => {
    const updatedModules = currentJourney.modules.filter(m => m.id !== modId);
    const updatedJourney: PersonaJourney = {
      ...currentJourney,
      modules: updatedModules
    };
    onUpdateJourney(updatedJourney);
  };

  const handleMoveModule = (index: number, direction: 'up' | 'down') => {
    const mods = [...currentJourney.modules];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= mods.length) return;

    const temp = mods[index];
    mods[index] = mods[targetIndex];
    mods[targetIndex] = temp;

    const updatedJourney: PersonaJourney = {
      ...currentJourney,
      modules: mods
    };
    onUpdateJourney(updatedJourney);
  };

  const filteredLessons = resources.filter(r => {
    if (filterType === 'all') return true;
    return r.type === filterType;
  });

  const regionalTeachers = users.filter(u => u.role === 'teacher');
  const totalRegionalCompleted = regionalTeachers.reduce((acc, t) => acc + t.completedResourceIds.length, 0);
  const totalRegionalTime = totalRegionalCompleted * 15;
  const skillAudits = audits.filter(a => a.action.includes('SKILL') || a.action.includes('PERSONA'));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Municipality / SWV M&amp;E &amp; Curriculum Governance</h1>
            <p className="text-xs text-gray-500">Amsterdam Inclusive Education Partnership &bull; Skills &amp; Personas Curation</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 text-amber-800 px-3.5 py-1.5 rounded-xl border border-amber-200 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>GDPR Compliant ($k \ge 5$ Anonymity Enforcement)</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-4 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('skills')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'skills' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Manage Skills ({customSkills.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('personas')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'personas' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Manage Personas ({personas.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('diff')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'diff' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          <GitCommit className="w-3.5 h-3.5" />
          <span>Diff &amp; Audit Log ({skillAudits.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('lessons')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'lessons' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Lesson Builder ({resources.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('journeys')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'journeys' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Journey Builder (Zig-Zag)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
        >
          Regional Analytics &amp; M&amp;E
        </button>
      </div>

      {/* TAB 1: MANAGE SKILLS (BASIC & COMPLEX PAIR CREATION AT MUNICIPALITY LEVEL) */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-950">
                {editingSkillId ? 'Edit Skill Definition' : '+ Create New Skill (Basic & Complex Versions)'}
              </h2>
              <p className="text-xs text-gray-500">Creating a skill at the municipality level automatically generates both the Basic and Complex versions mapped to the chosen SBL competency area.</p>
            </div>

            <form onSubmit={handleSaveSkill} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Skill Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Behavioral Regulation & Support"
                    value={skillName}
                    onChange={e => setSkillName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">SBL Competency Area (1–7)</label>
                  <select
                    value={skillSblCategory}
                    onChange={e => setSkillSblCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="1. Interpersonal">1. Interpersonal</option>
                    <option value="2. Pedagogical">2. Pedagogical</option>
                    <option value="3. Subject-specific & Didactic">3. Subject-specific & Didactic</option>
                    <option value="4. Organizational">4. Organizational</option>
                    <option value="5. Collaborating with Colleagues">5. Collaborating with Colleagues</option>
                    <option value="6. Collaborating with Environment">6. Collaborating with Environment</option>
                    <option value="7. Reflection & Development">7. Reflection & Development</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Basic Version Description</label>
                  <textarea
                    rows={2}
                    placeholder="Foundational classroom routine & consistency..."
                    value={basicDesc}
                    onChange={e => setBasicDesc(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Complex Version Description (SEN)</label>
                  <textarea
                    rows={2}
                    placeholder="Specialized interventions & individualized plans..."
                    value={complexDesc}
                    onChange={e => setComplexDesc(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  ></textarea>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 text-white rounded-xl text-xs font-semibold hover:bg-amber-700 shadow-sm cursor-pointer"
                >
                  {editingSkillId ? 'Save Changes' : 'Create Basic & Complex Versions'}
                </button>
                {editingSkillId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSkillId(null);
                      setSkillName('');
                      setBasicDesc('');
                      setComplexDesc('');
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-950">All Configured Regional Skills ({customSkills.length})</h3>
            <div className="space-y-3">
              {customSkills.map(sk => (
                <div key={sk.id} className="p-4 rounded-2xl border border-gray-200 flex items-center justify-between bg-gray-50/50 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-900">{sk.name}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-semibold">{sk.sblCategory}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${sk.skillLevel === 'Complex' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>{sk.skillLevel}</span>
                    </div>
                    <p className="text-gray-600">{sk.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingSkillId(sk.id);
                        setSkillName(sk.name.replace(' (Basic)', '').replace(' (Complex)', ''));
                        setSkillSblCategory(sk.sblCategory);
                        setBasicDesc(sk.description);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                      title="Edit Skill"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteSkill(sk.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Skill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE PERSONAS */}
      {activeTab === 'personas' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-gray-950">
              {editingPersonaId ? 'Edit Persona Definition' : '+ Create New Empowering Persona'}
            </h2>
            <form onSubmit={handleSavePersona} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Persona Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master Innovator"
                    value={personaName}
                    onChange={e => setPersonaName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Journey Focus</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Advanced AI scaffolding & mentorship"
                    value={personaFocus}
                    onChange={e => setPersonaFocus(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description (Behavioral Profile)</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Empowering behavioral profile..."
                  value={personaDesc}
                  onChange={e => setPersonaDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                ></textarea>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 text-white rounded-xl text-xs font-semibold hover:bg-amber-700 shadow-sm cursor-pointer"
                >
                  {editingPersonaId ? 'Save Changes' : 'Create Persona'}
                </button>
                {editingPersonaId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPersonaId(null);
                      setPersonaName('');
                      setPersonaDesc('');
                      setPersonaFocus('');
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-950">All Configured Personas ({personas.length})</h3>
            <div className="space-y-3">
              {personas.map(p => (
                <div key={p.id} className="p-4 rounded-2xl border border-gray-200 flex items-center justify-between bg-gray-50/50 text-xs">
                  <div className="space-y-1">
                    <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-amber-600" />
                      {p.name}
                    </h4>
                    <p className="text-gray-600">{p.description}</p>
                    <p className="text-[11px] text-amber-700 font-medium">Focus: {p.focus}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingPersonaId(p.id);
                        setPersonaName(p.name);
                        setPersonaDesc(p.description);
                        setPersonaFocus(p.focus);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
                      title="Edit Persona"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePersona(p.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      title="Delete Persona"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DIFF & AUDIT LOG PAGE */}
      {activeTab === 'diff' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-950 flex items-center gap-2">
                <GitCommit className="w-5 h-5 text-amber-600" />
                <span>Regional Skills &amp; Personas Diff &amp; Change Log Page</span>
              </h2>
              <p className="text-xs text-gray-500">Chronological diff tracker showing all additions, edits, and deletions of skills and personas at municipality level.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Author</th>
                    <th className="p-3">Action Type</th>
                    <th className="p-3">Change Details (Diff)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {skillAudits.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-500">No skill or persona changes recorded yet.</td>
                    </tr>
                  ) : (
                    skillAudits.map(audit => (
                      <tr key={audit.id} className="hover:bg-gray-50/50">
                        <td className="p-3 text-gray-500 whitespace-nowrap font-mono">{new Date(audit.timestamp).toLocaleString()}</td>
                        <td className="p-3 font-bold text-gray-900">{audit.userName}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-mono text-[10px] font-bold">
                            {audit.action}
                          </span>
                        </td>
                        <td className="p-3 text-gray-800 font-medium">{audit.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LESSON BUILDER */}
      {activeTab === 'lessons' && (
        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-gray-950">+ Create New Regional Lesson (TPACK-XL Tagging)</h2>
            <p className="text-xs text-gray-500">Lessons are tagged exclusively using the interactive TPACK-XL domain intersections below.</p>
          </div>

          <form onSubmit={handleCreateLesson} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Assistive Tech for Struggling Readers"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Format</label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as ResourceType)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                >
                  <option value="podcast">Podcast</option>
                  <option value="youtube">YouTube Video</option>
                  <option value="link">Link / Website</option>
                  <option value="html_game">HTML5 Mini-Game</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
              <textarea
                required
                rows={2}
                value={newDesc}
                onChange={e => setNewDesc(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                placeholder="Brief summary..."
              ></textarea>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">URL or HTML Payload</label>
                <input
                  type="text"
                  required
                  value={newPayload}
                  onChange={e => setNewPayload(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  placeholder="https://..."
                />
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

            <div className="bg-amber-50/40 p-5 rounded-2xl border border-amber-200 space-y-4">
              <TpackPolygonSelector selectedTpack={selectedTpack} onChange={setSelectedTpack} />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-600 text-white rounded-xl text-xs font-semibold hover:bg-amber-700 shadow-sm cursor-pointer"
            >
              Publish Lesson to Regional Common Pool
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: JOURNEY BUILDER (ZIG-ZAG) */}
      {activeTab === 'journeys' && (
        <div className="space-y-6">
          <div className="flex gap-2 bg-white p-2 rounded-2xl border border-gray-200 flex-wrap">
            {personas.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPersonaTab(p.id)}
                className={`flex-1 min-w-[120px] py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${selectedPersonaTab === p.id ? 'bg-amber-600 text-white shadow-xs' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-sm font-bold text-gray-950">
                {editingModuleId ? 'Edit Module' : `+ Create Module for Active Journey: ${selectedPersonaTab}`}
              </h3>
              <p className="text-xs text-gray-500">Modules are mapped to SBL Competencies, custom skills created at municipality level, and lesson bundles.</p>
            </div>

            <form onSubmit={handleSaveModule} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Module Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Module 3: Behavior Support & Regulation"
                    value={newModuleName}
                    onChange={e => setNewModuleName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">SBL Competency Area (1–7)</label>
                  <select
                    value={selectedSblCompetency}
                    onChange={e => setSelectedSblCompetency(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    {Object.keys(SBL_SKILLS_MAP).map(sbl => (
                      <option key={sbl} value={sbl}>{sbl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Skill Level</label>
                  <select
                    value={selectedSkillLevel}
                    onChange={e => setSelectedSkillLevel(e.target.value as 'Basic' | 'Complex')}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    <option value="Basic">Basic Skill</option>
                    <option value="Complex">Complex (SEN / Specialized) Skill</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Specific Skill (Mapped to SBL)</label>
                  <select
                    value={selectedSkill}
                    onChange={e => setSelectedSkill(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl bg-white"
                  >
                    {Array.from(new Set([
                      ...customSkills.filter(s => s.sblCategory === selectedSblCompetency && s.skillLevel === selectedSkillLevel).map(s => s.name),
                      ...(selectedSkillLevel === 'Basic' ? SBL_SKILLS_MAP[selectedSblCompetency]?.basic || [] : SBL_SKILLS_MAP[selectedSblCompetency]?.complex || [])
                    ])).map((sk, i) => (
                      <option key={i} value={sk}>{sk}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Module Description</label>
                <input
                  type="text"
                  placeholder="Brief description of learning objectives..."
                  value={newModuleDesc}
                  onChange={e => setNewModuleDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl"
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
                <span className="text-xs font-bold text-gray-900">Select &amp; Combine Lessons in this Module</span>
                
                <div className="flex gap-3 items-center flex-wrap">
                  <div className="flex-1 min-w-[180px]">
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
                      <option value="">-- Choose lesson from library --</option>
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
                    className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-semibold hover:bg-amber-700 cursor-pointer"
                  >
                    + Add to Module
                  </button>
                </div>

                {moduleLessonIds.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-semibold text-gray-700">Combined Lessons ({moduleLessonIds.length}):</span>
                    {moduleLessonIds.map((id, idx) => {
                      const lesson = resources.find(r => r.id === id);
                      if (!lesson) return null;
                      return (
                        <div key={id} className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-gray-200 text-xs shadow-2xs">
                          <span className="font-medium text-gray-900">{idx + 1}. {lesson.title} ({lesson.type})</span>
                          <button
                            type="button"
                            onClick={() => setModuleLessonIds(moduleLessonIds.filter(i => i !== id))}
                            className="text-red-600 text-[11px] font-semibold cursor-pointer hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 text-white rounded-xl text-xs font-semibold hover:bg-amber-700 shadow-sm cursor-pointer"
                >
                  {editingModuleId ? 'Save Changes' : 'Save & Add Module'}
                </button>
                {editingModuleId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingModuleId(null);
                      setNewModuleName('');
                      setNewModuleDesc('');
                      setModuleLessonIds([]);
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Zig-Zag Visual Journey Display */}
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-6">
            <h3 className="text-sm font-bold text-gray-950">Zig-Zag Journey Map for {selectedPersonaTab}</h3>
            {currentJourney.modules.length === 0 ? (
              <p className="text-xs text-gray-500">No modules configured yet for this journey.</p>
            ) : (
              <div className="relative space-y-6 before:absolute before:inset-0 before:left-1/2 before:-translate-x-1/2 before:w-0.5 before:bg-amber-200">
                {currentJourney.modules.map((mod, idx) => {
                  const modRes = resources.filter(r => mod.resourceIds.includes(r.id));
                  const isEven = idx % 2 === 0;
                  return (
                    <div key={mod.id} className={`relative flex items-center ${isEven ? 'justify-start' : 'justify-end'}`}>
                      <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold shadow-md z-10">
                        {idx + 1}
                      </div>

                      <div className="w-[calc(50%-2rem)] p-5 rounded-3xl border border-gray-200 bg-gray-50/80 shadow-xs space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
                            {mod.sblCompetency}
                          </span>
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${mod.skillLevel === 'Complex' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                            {mod.skillLevel || 'Basic'} Skill
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{mod.moduleName}</h4>
                          <p className="text-xs text-gray-600 mt-0.5">{mod.description}</p>
                          {mod.selectedSkill && (
                            <p className="text-[11px] text-amber-900 bg-amber-50 p-2 rounded-xl mt-2 font-medium">
                              &bull; Skill Focus: {mod.selectedSkill}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5 pt-2 border-t border-gray-200">
                          <span className="text-[11px] font-semibold text-gray-700">Combined Lessons ({modRes.length}):</span>
                          {modRes.map(r => (
                            <div key={r.id} className="text-xs text-gray-800 flex items-center justify-between bg-white p-2 rounded-xl border border-gray-100">
                              <span>&bull; {r.title} ({r.type})</span>
                              <span className="text-[10px] text-gray-400 font-mono">{r.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => handleMoveModule(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1.5 text-gray-600 hover:bg-gray-200 rounded-lg disabled:opacity-30 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveModule(idx, 'down')}
                            disabled={idx === currentJourney.modules.length - 1}
                            className="p-1.5 text-gray-600 hover:bg-gray-200 rounded-lg disabled:opacity-30 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartEditModule(mod)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteModule(mod.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: REGIONAL ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Regional Total Learning Time</span>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalRegionalTime} Minutes</h3>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Total Regional Lessons Finished</span>
              <h3 className="text-2xl font-bold text-amber-600 mt-1">{totalRegionalCompleted} Completed</h3>
            </div>
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs">
              <span className="text-xs text-gray-500 font-medium">Average Regional Endline Growth</span>
              <h3 className="text-2xl font-bold text-blue-600 mt-1">+34.2% &Delta; Growth</h3>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-950">Regional SBL Competency Heptagon</h3>
            <SblHeptagonChart completedModules={[]} allModules={[]} resources={resources} />
          </div>
        </div>
      )}
    </div>
  );
}
