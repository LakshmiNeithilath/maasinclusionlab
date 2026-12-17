import { useState } from 'react';
import { User, Role } from '../types';
import { ShieldCheck, BookOpen, Building2, Landmark, ShieldAlert, Sparkles, Clock } from 'lucide-react';
import { logAudit } from '../utils/storage';

interface RoleGatewayProps {
  users: User[];
  onSelectUser: (user: User) => void;
  onCreateUser: (newUser: User) => void;
  onQuickDemoSwitch: (userId: string) => void;
}

export function RoleGateway({ users, onSelectUser, onCreateUser, onQuickDemoSwitch }: RoleGatewayProps) {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  
  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regSchoolId, setRegSchoolId] = useState('school_butterfly');
  const [regGdprConsent, setRegGdprConsent] = useState(false);
  const [regProgressConsent, setRegProgressConsent] = useState(false); // Off by default
  const [pendingApprovalUser, setPendingApprovalUser] = useState<User | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());
    if (found) {
      if (!found.approved) {
        setPendingApprovalUser(found);
        return;
      }
      logAudit(found.id, found.name, 'USER_LOGIN', `Logged in as ${found.role}`);
      onSelectUser(found);
    } else {
      alert('No account found with this email address. Please select a demo account below or register a new account.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regGdprConsent) {
      alert('You must consent to GDPR data processing to create an account.');
      return;
    }
    if (!selectedRole) return;

    const newUser: User = {
      id: 'user_' + Date.now(),
      name: regName || 'New User',
      email: regEmail || 'user@school.nl',
      role: selectedRole,
      municipalityId: 'muni_amsterdam',
      schoolId: selectedRole === 'teacher' ? regSchoolId : undefined,
      approved: false, // Requires Master Admin approval
      gdprAccountConsent: regGdprConsent,
      consentShareProgress: selectedRole === 'teacher' ? regProgressConsent : true,
      baselineCompleted: selectedRole !== 'teacher',
      coins: 20,
      completedResourceIds: [],
      savedResourceIds: [],
      customJourneyAdditions: []
    };

    onCreateUser(newUser);
    logAudit(newUser.id, newUser.name, 'USER_REGISTER', `Created new ${selectedRole} account. Pending Master Admin approval.`);
    setPendingApprovalUser(newUser);
  };

  const rolesConfig = [
    {
      id: 'teacher' as Role,
      title: 'Teacher',
      desc: 'Follow your personalized zig-zag learning path, explore practical tools & earn coins.',
      icon: BookOpen,
      color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
    },
    {
      id: 'school' as Role,
      title: 'School (Coordinator / Principal)',
      desc: 'Calibrate team journeys, view learning analytics & manage school profiles.',
      icon: Building2,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
    },
    {
      id: 'municipality' as Role,
      title: 'Municipality / SWV',
      desc: 'Curate resources, build module journeys & monitor regional analytics.',
      icon: Landmark,
      color: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
    },
    {
      id: 'admin' as Role,
      title: 'Master Admin',
      desc: 'Approve new members, manage user access, global taxonomies & GDPR audit logs.',
      icon: ShieldAlert,
      color: 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
    }
  ];

  if (pendingApprovalUser) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-3xl p-8 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Pending Master Admin Approval</h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Hello <span className="font-semibold text-gray-900">{pendingApprovalUser.name}</span>! Your account has been successfully registered and is currently pending review by the Master Admin. You will gain full system access once approved.
          </p>
          <button
            onClick={() => setPendingApprovalUser(null)}
            className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm"
          >
            Back to Login / Demo Switcher
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-between p-6">
      {/* Top Demo Switcher Pill Bar */}
      <div className="max-w-4xl mx-auto w-full bg-white border border-gray-200 rounded-full px-4 py-2.5 shadow-sm flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <span>Quick Demo Switcher (Instant Access):</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {users.map(u => (
            <button
              key={u.id}
              onClick={() => onQuickDemoSwitch(u.id)}
              className="text-xs px-3 py-1 rounded-full bg-gray-100 hover:bg-blue-600 hover:text-white transition-colors border border-gray-200 font-medium"
              title={`Switch to ${u.name} (${u.role})`}
            >
              {u.name.split(' ')[0]} ({u.role})
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-2xl mx-auto w-full my-auto py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-2xl shadow-md mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#111827]">PassendLeren</h1>
          <p className="text-sm text-[#6B7280] mt-2 max-w-md mx-auto">
            Minimalist adaptive teacher learning and facilitation app for inclusive education — Master Admin approval enforced.
          </p>
        </div>

        {!selectedRole ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rolesConfig.map(rc => {
              const Icon = rc.icon;
              return (
                <button
                  key={rc.id}
                  onClick={() => setSelectedRole(rc.id)}
                  className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${rc.color} shadow-sm group`}
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center mb-3 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base mb-1">{rc.title}</h3>
                    <p className="text-xs opacity-80 leading-relaxed">{rc.desc}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-semibold underline opacity-90 group-hover:translate-x-1 transition-transform">
                    <span>Select role</span> &rarr;
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Selected Role</span>
                <h2 className="text-xl font-bold text-gray-900 capitalize">{selectedRole}</h2>
              </div>
              <button
                onClick={() => setSelectedRole(null)}
                className="text-xs text-gray-500 hover:text-gray-900 underline"
              >
                &larr; Back to roles
              </button>
            </div>

            <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${mode === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${mode === 'register' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
              >
                Create Account (Needs Approval)
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Work Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. anna.young@butterflprimary.nl"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">Tip: Use demo emails or the top demo pill switcher for instant access.</p>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Log In as {selectedRole}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="First and last name"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Work Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@school.nl"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {selectedRole === 'teacher' && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">School Affiliation</label>
                    <select
                      value={regSchoolId}
                      onChange={e => setRegSchoolId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                    >
                      <option value="school_butterfly">Butterfly Primary School (Amsterdam)</option>
                      <option value="school_rainbow">Rainbow Community School (Amsterdam)</option>
                    </select>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={regGdprConsent}
                      onChange={e => setRegGdprConsent(e.target.checked)}
                      className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs text-gray-700">
                      <strong>Required (GDPR Art. 6(1)(a)):</strong> I consent to processing my account and learning preferences to personalize my experience.
                    </span>
                  </label>

                  {selectedRole === 'teacher' && (
                    <label className="flex items-start gap-2.5 cursor-pointer bg-blue-50/50 p-2.5 rounded-xl border border-blue-100">
                      <input
                        type="checkbox"
                        checked={regProgressConsent}
                        onChange={e => setRegProgressConsent(e.target.checked)}
                        className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs text-gray-700">
                        <strong>Optional (Default Off):</strong> Share my individual progress and persona status with my school coordinator/principal.
                      </span>
                    </label>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Register (Requires Master Admin Approval)
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      <div className="text-center text-xs text-gray-500 py-4 border-t border-gray-200">
        PassendLeren &bull; EU GDPR (AVG) Compliant &bull; Master Admin Member Governance
      </div>
    </div>
  );
}
