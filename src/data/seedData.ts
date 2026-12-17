import { User, Resource, PersonaJourney, VignetteQuestion, ResourceComment, SchoolEntity, PersonaDefinition } from '../types';

export const SEED_SCHOOLS: SchoolEntity[] = [
  {
    id: 'school_butterfly',
    name: 'Butterfly Primary School (Amsterdam)',
    municipalityId: 'muni_amsterdam',
    createdAt: '2026-01-15'
  },
  {
    id: 'school_rainbow',
    name: 'Rainbow Community School (Amsterdam)',
    municipalityId: 'muni_amsterdam',
    createdAt: '2026-01-20'
  }
];

export const SEED_PERSONAS: PersonaDefinition[] = [
  {
    id: 'curious_explorer',
    name: 'Curious Explorer',
    description: 'Eager to support diverse learners with a positive attitude; explores practical lower-school explainers and visual tools.',
    focus: 'Bite-sized learner explainers (LK), visual scaffolding tools (TK), and classroom micro-tries.'
  },
  {
    id: 'guided_builder',
    name: 'Guided Builder',
    description: 'Seeks psychological safety and structured scaffolding to explore foundational inclusive practices.',
    focus: 'Empathy vignettes, quick-win confidence builders, and coordinator reflection prompts.'
  },
  {
    id: 'steady_practitioner',
    name: 'Steady Practitioner',
    description: 'Strong classroom management and structured pedagogy; focuses on workload triage and time-saving assistive tools.',
    focus: 'Workload-triage templates, time-saving assistive tools (TPK), and boundary-setting strategies.'
  },
  {
    id: 'peer_anchor',
    name: 'Peer Anchor',
    description: 'High confidence and verified experience across complex needs; thrives on mastery, advanced differentiation, and peer leadership.',
    focus: 'Advanced complex differentiation (PCLK), peer-observation hosting guides, and team huddle facilitation.'
  }
];

export const SEED_USERS: User[] = [
  {
    id: 'user_teacher_1',
    name: 'Anna Young',
    email: 'anna.young@butterflprimary.nl',
    role: 'teacher',
    municipalityId: 'muni_amsterdam',
    schoolId: 'school_butterfly',
    approved: true,
    gdprAccountConsent: true,
    consentShareProgress: true, // Opted in
    baselineCompleted: true,
    teacherScore: { skill: 3.8, will: 4.2 },
    schoolScore: { skill: 3.5, will: 4.0 },
    personaId: 'curious_explorer',
    coins: 140,
    completedResourceIds: ['res_1', 'res_2'],
    savedResourceIds: ['res_3'],
    customJourneyAdditions: []
  },
  {
    id: 'user_teacher_2',
    name: 'Brian Davis',
    email: 'brian.davis@butterflprimary.nl',
    role: 'teacher',
    municipalityId: 'muni_amsterdam',
    schoolId: 'school_butterfly',
    approved: true,
    gdprAccountConsent: true,
    consentShareProgress: false, // Private by default
    baselineCompleted: true,
    teacherScore: { skill: 2.2, will: 2.5 },
    schoolScore: { skill: 2.4, will: 2.8 },
    personaId: 'guided_builder',
    coins: 60,
    completedResourceIds: ['res_1'],
    savedResourceIds: ['res_4'],
    customJourneyAdditions: []
  },
  {
    id: 'user_school_1',
    name: 'Margaret Wilson (Special Needs Coordinator)',
    email: 'm.wilson@butterflprimary.nl',
    role: 'school',
    municipalityId: 'muni_amsterdam',
    schoolId: 'school_butterfly',
    approved: true,
    gdprAccountConsent: true,
    consentShareProgress: true,
    baselineCompleted: true,
    coins: 300,
    completedResourceIds: [],
    savedResourceIds: [],
    customJourneyAdditions: []
  },
  {
    id: 'user_muni_1',
    name: 'Tariq Benali (Regional Policy Officer)',
    email: 't.benali@swv-amsterdam23.nl',
    role: 'municipality',
    municipalityId: 'muni_amsterdam',
    approved: true,
    gdprAccountConsent: true,
    consentShareProgress: true,
    baselineCompleted: true,
    coins: 500,
    completedResourceIds: [],
    savedResourceIds: [],
    customJourneyAdditions: []
  },
  {
    id: 'user_admin_1',
    name: 'Sanne Mulder (System Master Admin)',
    email: 'admin@passendleren-admin.nl',
    role: 'admin',
    municipalityId: 'muni_amsterdam',
    approved: true,
    gdprAccountConsent: true,
    consentShareProgress: true,
    baselineCompleted: true,
    coins: 1000,
    completedResourceIds: [],
    savedResourceIds: [],
    customJourneyAdditions: []
  }
];

export const SEED_RESOURCES: Resource[] = [
  {
    id: 'res_1',
    title: 'Sensory-Friendly Lower School Classroom Design',
    description: 'Practical guide on reducing auditory and visual stimulation for students with autism or ADHD in early education.',
    type: 'podcast',
    payload: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_db3472093e.mp3?filename=ambient-study-112187.mp3',
    durationMinutes: 12,
    coins: 10,
    tagsTpack: ['LK', 'TPK'],
    tagsSbl: ['2. Pedagogical (Complex)', '3. Didactic (Basic)'],
    tagsSkillWill: ['curious_explorer', 'guided_builder'],
    createdByUserId: 'user_muni_1',
    createdByRole: 'municipality',
    inCommonPool: true,
    createdAt: '2026-02-01'
  },
  {
    id: 'res_2',
    title: 'Visual Schedules & Pictograms in Practice (YouTube Guide)',
    description: 'How to implement predictable visual routines to support calmness and executive functioning in inclusive classrooms.',
    type: 'youtube',
    payload: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    durationMinutes: 15,
    coins: 15,
    tagsTpack: ['TK', 'PK'],
    tagsSbl: ['1. Interpersonal (Basic)', '4. Organizational (Complex)'],
    tagsSkillWill: ['curious_explorer', 'steady_practitioner'],
    createdByUserId: 'user_muni_1',
    createdByRole: 'municipality',
    inCommonPool: true,
    createdAt: '2026-02-03'
  },
  {
    id: 'res_3',
    title: 'Internal Differentiation Toolkit: Three Tiers Made Easy',
    description: 'Step-by-step frameworks and templates for convergent and divergent instruction in math and literacy.',
    type: 'link',
    payload: 'https://www.onderwijskennis.nl',
    durationMinutes: 20,
    coins: 10,
    tagsTpack: ['PCLK', 'CK'],
    tagsSbl: ['3. Didactic (Complex)', '5. Collaboration (Basic)'],
    tagsSkillWill: ['steady_practitioner', 'peer_anchor'],
    createdByUserId: 'user_school_1',
    createdByRole: 'school',
    schoolId: 'school_butterfly',
    inCommonPool: true,
    createdAt: '2026-02-05'
  },
  {
    id: 'res_4',
    title: 'Mini-Game: Calm Classroom Regulator Simulator',
    description: 'Interactive browser simulation where you make choices to de-escalate sensory overload and regulate classroom stimuli.',
    type: 'html_game',
    payload: `<div style="font-family:sans-serif; padding:20px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px;">
      <h3 style="color:#166534; margin-top:0;">Classroom Stimulus Regulator</h3>
      <p style="font-size:14px; color:#14532d;">Test your interventions! Choose the right measure when noise levels rise in grade 6:</p>
      <div id="game-quiz">
        <p><strong>Scenario:</strong> Three students are talking loudly over each other and tapping pencils.</p>
        <button onclick="document.getElementById('game-result').innerText='Correct! A visual timer and noise-cancelling headphones immediately restore calm.'; document.getElementById('game-result').style.color='#059669';" style="display:block; margin:8px 0; padding:8px 12px; background:#fff; border:1px solid #059669; border-radius:6px; cursor:pointer;">A. Set visual timer + offer noise-cancelling headphones</button>
        <button onclick="document.getElementById('game-result').innerText='Incorrect. Immediate punishment increases frustration and raises stimulus thresholds.'; document.getElementById('game-result').style.color='#dc2626';" style="display:block; margin:8px 0; padding:8px 12px; background:#fff; border:1px solid #dc2626; border-radius:6px; cursor:pointer;">B. Issue detention and write names on the chalkboard</button>
      </div>
      <p id="game-result" style="font-weight:600; margin-top:12px;"></p>
    </div>`,
    durationMinutes: 10,
    coins: 25,
    tagsTpack: ['CxK', 'TPK'],
    tagsSbl: ['1. Interpersonal (Complex)', '6. Reflection (Complex)'],
    tagsSkillWill: ['guided_builder', 'peer_anchor'],
    createdByUserId: 'user_muni_1',
    createdByRole: 'municipality',
    inCommonPool: true,
    createdAt: '2026-02-10'
  }
];

export const SEED_JOURNEYS: PersonaJourney[] = [
  {
    personaId: 'curious_explorer',
    municipalityId: 'muni_amsterdam',
    modules: [
      { id: 'mod_1', moduleName: 'Module 1: Sensory Foundations', description: 'Understanding sensory processing & lower school calm.', sblCompetency: '2. Pedagogical', tpackXlTags: ['PLK', 'PCxK'], resourceIds: ['res_1', 'res_2'] },
      { id: 'mod_2', moduleName: 'Module 2: Practical Interventions', description: 'Applying classroom regulation simulations.', sblCompetency: '4. Organizational', tpackXlTags: ['PK', 'PLK'], resourceIds: ['res_4'] }
    ]
  },
  {
    personaId: 'guided_builder',
    municipalityId: 'muni_amsterdam',
    modules: [
      { id: 'mod_3', moduleName: 'Module 1: Empathy & Safety', description: 'Building confidence in inclusive settings.', sblCompetency: '1. Interpersonal', tpackXlTags: ['PLK', 'PCxK'], resourceIds: ['res_1', 'res_4'] }
    ]
  },
  {
    personaId: 'steady_practitioner',
    municipalityId: 'muni_amsterdam',
    modules: [
      { id: 'mod_4', moduleName: 'Module 1: Tiered Differentiation', description: 'Streamlining lesson plans across three levels.', sblCompetency: '3. Subject-specific & Didactic', tpackXlTags: ['CK', 'PCK', 'PCLK'], resourceIds: ['res_3', 'res_2'] }
    ]
  },
  {
    personaId: 'peer_anchor',
    municipalityId: 'muni_amsterdam',
    modules: [
      { id: 'mod_5', moduleName: 'Module 1: Advanced Leadership', description: 'Complex differentiation and team mentoring.', sblCompetency: '5. Collaborating with Colleagues', tpackXlTags: ['CxK', 'PCLK'], resourceIds: ['res_3', 'res_4', 'res_2'] }
    ]
  }
];

export const SEED_COMMENTS: ResourceComment[] = [
  {
    id: 'com_1',
    resourceId: 'res_1',
    userId: 'user_teacher_1',
    userName: 'Anna Young',
    comment: 'Very helpful podcast! We applied the visual timer today and noticed immediate calm.',
    createdAt: '2026-02-02'
  }
];

export const SYNONYM_MAP: Record<string, string[]> = {
  stimuli: ['autism', 'adhd', 'overload', 'sensory', 'noise', 'calm', 'sensory-friendly'],
  autism: ['stimuli', 'structure', 'visual', 'asd', 'spectrum'],
  behavior: ['intervention', 'positive', 'classroom management', 'sbl1', 'sbl2'],
  math: ['differentiation', 'didactics', 'tpack', 'level', 'practice'],
  literacy: ['reading', 'vocabulary', 'dyslexia', 'support'],
  hyperactive: ['adhd', 'overload', 'executive functions', 'concentration']
};

export const VIGNETTE_QUESTIONS: VignetteQuestion[] = [
  {
    id: 1,
    category: 'skill',
    title: 'Scenario 1: Support Needs in the Classroom',
    question: 'How comfortable do you feel designing assignments at three different proficiency levels simultaneously?',
    optionLow: 'I find this quite challenging and need guidance',
    optionHigh: 'I execute this smoothly and routinely'
  },
  {
    id: 2,
    category: 'skill',
    title: 'Scenario 2: Sensory Processing & Behavior',
    question: 'To what extent do you have experience creating a low-stimulus learning environment for neurodiverse students?',
    optionLow: 'Limited practical experience',
    optionHigh: 'Extensive experience and concrete tools'
  },
  {
    id: 3,
    category: 'will',
    title: 'Scenario 3: Workload & Time Investment',
    question: 'How do you experience the current balance between teaching and care structures within your school?',
    optionLow: 'I experience high workload and seek quick efficiency',
    optionHigh: 'I have good oversight and energy for innovation'
  },
  {
    id: 4,
    category: 'will',
    title: 'Scenario 4: Collaboration with Coordinator & Parents',
    question: 'How proactively do you initiate multidisciplinary educational support arrangements?',
    optionLow: 'I prefer waiting until the coordinator initiates it',
    optionHigh: 'I gladly take the lead in collegial consultation'
  },
  {
    id: 5,
    category: 'skill',
    title: 'Scenario 5: Digital Tools & TPACK',
    question: 'How skilled are you in deploying educational technology to support struggling readers?',
    optionLow: 'Limited digital skills',
    optionHigh: 'Highly skilled in adaptive edtech'
  },
  {
    id: 6,
    category: 'will',
    title: 'Scenario 6: Eagerness & New Methodologies',
    question: 'How open are you to trying out innovative active learning methodologies?',
    optionLow: 'I prefer sticking to proven traditional methods',
    optionHigh: 'I am very eager to explore new micro-tries'
  },
  {
    id: 7,
    category: 'skill',
    title: 'Scenario 7: Action-Oriented Working (HGW)',
    question: 'To what extent can you translate student profiles into concrete goals at action level?',
    optionLow: 'This takes significant effort for me',
    optionHigh: 'This takes very little effort for me'
  },
  {
    id: 8,
    category: 'will',
    title: 'Scenario 8: Confidence in Inclusive Education',
    question: 'How strong is your personal confidence in guiding complex special needs students?',
    optionLow: 'I sometimes feel uncertain',
    optionHigh: 'I feel strong and well-equipped'
  }
];
