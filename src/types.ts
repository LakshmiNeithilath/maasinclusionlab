export type Role = 'teacher' | 'school' | 'municipality' | 'admin';
export type PersonaId = string; // Customizable persona IDs
export type ResourceType = 'podcast' | 'youtube' | 'link' | 'html_game';

export interface SchoolEntity {
  id: string;
  name: string;
  municipalityId: string;
  createdAt: string;
}

export interface PersonaDefinition {
  id: string;
  name: string;
  description: string;
  focus: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  municipalityId: string;
  schoolId?: string;
  approved: boolean; // Master Admin approval required for access
  gdprAccountConsent: boolean;
  consentShareProgress: boolean; // Default: false (Opt-in)
  baselineCompleted: boolean;
  endlineCompleted?: boolean;
  endlineReflection?: string;
  teacherScore?: { skill: number; will: number }; // 1-5
  endlineScore?: { skill: number; will: number };
  schoolScore?: { skill: number; will: number };  // 1-5
  personaId?: PersonaId;
  coins: number;
  completedResourceIds: string[];
  savedResourceIds: string[];
  customJourneyAdditions: string[];
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  payload: string; // URL for podcast/youtube/link OR raw HTML string for html_game
  durationMinutes: number;
  coins: number;
  tagsTpack: string[];     // e.g., ['LK', 'PLK', 'TPK']
  tagsSbl: string[];       // e.g., ['2. Pedagogical (Complex)', '3. Didactic (Basic)']
  tagsSkillWill: PersonaId[];
  createdByUserId: string;
  createdByRole: Role;
  schoolId?: string;
  inCommonPool: boolean;
  createdAt: string;
}

export interface JourneyModule {
  id: string;
  moduleName: string;
  description: string;
  personaId?: PersonaId; // Independent behavioral persona
  sblCompetency: string; // e.g. '1. Interpersonal', '2. Pedagogical', etc.
  skillLevel?: 'Basic' | 'Complex';
  selectedSkill?: string; // Mapped skill under SBL
  tpackXlTags: string[]; // e.g. ['PLK', 'PCxK']
  resourceIds: string[];
}

export interface PersonaJourney {
  personaId: PersonaId;
  municipalityId: string;
  schoolId?: string; // Undefined = Municipality default; Defined = School override
  modules: JourneyModule[];
}

export interface ResourceComment {
  id: string;
  resourceId: string;
  userId: string;
  userName: string;
  comment: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
}

export interface SchoolNotification {
  id: string;
  schoolId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface VignetteQuestion {
  id: number;
  category: 'skill' | 'will';
  title: string;
  question: string;
  optionLow: string;
  optionHigh: string;
}

export interface CustomSkillDefinition {
  id: string;
  name: string;
  sblCategory: string; // e.g. '1. Interpersonal'
  skillLevel: 'Basic' | 'Complex';
  description: string;
  createdAt: string;
}
