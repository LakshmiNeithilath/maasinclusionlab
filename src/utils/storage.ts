import { User, Resource, PersonaJourney, AuditLog, SchoolNotification, ResourceComment, SchoolEntity, PersonaDefinition, CustomSkillDefinition } from '../types';
import { SEED_USERS, SEED_RESOURCES, SEED_JOURNEYS, SEED_COMMENTS, SEED_SCHOOLS, SEED_PERSONAS } from '../data/seedData';

const USERS_KEY = 'passendleren_users_v4';
const RESOURCES_KEY = 'passendleren_resources_v4';
const JOURNEYS_KEY = 'passendleren_journeys_v4';
const AUDITS_KEY = 'passendleren_audits_v4';
const NOTIFICATIONS_KEY = 'passendleren_notifications_v4';
const COMMENTS_KEY = 'passendleren_comments_v4';
const SCHOOLS_KEY = 'passendleren_schools_v4';
const PERSONAS_KEY = 'passendleren_personas_v4';
const SKILLS_KEY = 'passendleren_custom_skills_v4';
const CURRENT_USER_ID_KEY = 'passendleren_current_user_id_v4';

export function getStoredCustomSkills(): CustomSkillDefinition[] {
  const data = localStorage.getItem(SKILLS_KEY);
  if (!data) {
    const initial: CustomSkillDefinition[] = [
      { id: 'skill_1', name: 'Building rapport and positive classroom climate', sblCategory: '1. Interpersonal', skillLevel: 'Basic', description: 'Establishing safety and connection.', createdAt: '2026-12-01' },
      { id: 'skill_2', name: 'Creating a sense of belonging for SEN students', sblCategory: '1. Interpersonal', skillLevel: 'Complex', description: 'Inclusive integration.', createdAt: '2026-12-01' }
    ];
    localStorage.setItem(SKILLS_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveStoredCustomSkills(skills: CustomSkillDefinition[]): void {
  localStorage.setItem(SKILLS_KEY, JSON.stringify(skills));
}

export function getStoredUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) {
    localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
    return SEED_USERS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_USERS;
  }
}

export function saveStoredUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getStoredSchools(): SchoolEntity[] {
  const data = localStorage.getItem(SCHOOLS_KEY);
  if (!data) {
    localStorage.setItem(SCHOOLS_KEY, JSON.stringify(SEED_SCHOOLS));
    return SEED_SCHOOLS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_SCHOOLS;
  }
}

export function saveStoredSchools(schools: SchoolEntity[]): void {
  localStorage.setItem(SCHOOLS_KEY, JSON.stringify(schools));
}

export function getStoredPersonas(): PersonaDefinition[] {
  const data = localStorage.getItem(PERSONAS_KEY);
  if (!data) {
    localStorage.setItem(PERSONAS_KEY, JSON.stringify(SEED_PERSONAS));
    return SEED_PERSONAS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_PERSONAS;
  }
}

export function saveStoredPersonas(personas: PersonaDefinition[]): void {
  localStorage.setItem(PERSONAS_KEY, JSON.stringify(personas));
}

export function getStoredResources(): Resource[] {
  const data = localStorage.getItem(RESOURCES_KEY);
  if (!data) {
    localStorage.setItem(RESOURCES_KEY, JSON.stringify(SEED_RESOURCES));
    return SEED_RESOURCES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_RESOURCES;
  }
}

export function saveStoredResources(resources: Resource[]): void {
  localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources));
}

export function getStoredJourneys(): PersonaJourney[] {
  const data = localStorage.getItem(JOURNEYS_KEY);
  if (!data) {
    localStorage.setItem(JOURNEYS_KEY, JSON.stringify(SEED_JOURNEYS));
    return SEED_JOURNEYS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_JOURNEYS;
  }
}

export function saveStoredJourneys(journeys: PersonaJourney[]): void {
  localStorage.setItem(JOURNEYS_KEY, JSON.stringify(journeys));
}

export function getStoredComments(): ResourceComment[] {
  const data = localStorage.getItem(COMMENTS_KEY);
  if (!data) {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(SEED_COMMENTS));
    return SEED_COMMENTS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_COMMENTS;
  }
}

export function saveStoredComments(comments: ResourceComment[]): void {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
}

export function getStoredAudits(): AuditLog[] {
  const data = localStorage.getItem(AUDITS_KEY);
  if (!data) {
    const initial: AuditLog[] = [
      {
        id: 'audit_1',
        timestamp: new Date().toISOString(),
        userId: 'user_admin_1',
        userName: 'Sanne Mulder',
        action: 'SYSTEM_INIT',
        details: 'PassendLeren GDPR & Persona Engine initialized successfully.'
      }
    ];
    localStorage.setItem(AUDITS_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function logAudit(userId: string, userName: string, action: string, details: string): void {
  const audits = getStoredAudits();
  const newAudit: AuditLog = {
    id: 'audit_' + Date.now(),
    timestamp: new Date().toISOString(),
    userId,
    userName,
    action,
    details
  };
  localStorage.setItem(AUDITS_KEY, JSON.stringify([newAudit, ...audits]));
}

export function getStoredNotifications(): SchoolNotification[] {
  const data = localStorage.getItem(NOTIFICATIONS_KEY);
  if (!data) {
    const initial: SchoolNotification[] = [
      {
        id: 'notif_1',
        schoolId: 'school_butterfly',
        title: 'New Resource in Common Pool',
        message: 'Anna Young shared "Internal Differentiation Toolkit".',
        createdAt: new Date().toISOString(),
        read: false
      }
    ];
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveStoredNotifications(notifs: SchoolNotification[]): void {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
}

export function getCurrentUserId(): string {
  return localStorage.getItem(CURRENT_USER_ID_KEY) || 'user_teacher_1';
}

export function setCurrentUserId(userId: string): void {
  localStorage.setItem(CURRENT_USER_ID_KEY, userId);
}

export function resetAllDataToDemo(): void {
  localStorage.removeItem(USERS_KEY);
  localStorage.removeItem(RESOURCES_KEY);
  localStorage.removeItem(JOURNEYS_KEY);
  localStorage.removeItem(AUDITS_KEY);
  localStorage.removeItem(NOTIFICATIONS_KEY);
  localStorage.removeItem(COMMENTS_KEY);
  localStorage.removeItem(SCHOOLS_KEY);
  localStorage.removeItem(PERSONAS_KEY);
  localStorage.removeItem(CURRENT_USER_ID_KEY);
  window.location.reload();
}
