import { useState } from 'react';
import { User, PersonaId } from '../types';
import { VIGNETTE_QUESTIONS } from '../data/seedData';
import { Sparkles, ArrowRight, Award, Compass, ShieldCheck } from 'lucide-react';
import { logAudit } from '../utils/storage';

interface BaselineWizardProps {
  user: User;
  onComplete: (updatedUser: User) => void;
}

export function BaselineWizard({ user, onComplete }: BaselineWizardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [calculatedPersona, setCalculatedPersona] = useState<PersonaId>('curious_explorer');
  const [finalSkill, setFinalSkill] = useState(3.5);
  const [finalWill, setFinalWill] = useState(3.5);

  const currentQ = VIGNETTE_QUESTIONS[currentIndex];

  const handleSliderChange = (val: number) => {
    setAnswers({ ...answers, [currentQ.id]: val });
  };

  const currentVal = answers[currentQ.id] || 3;

  const handleNext = () => {
    if (currentIndex < VIGNETTE_QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Calculate Skill and Will
      let skillSum = 0;
      let skillCount = 0;
      let willSum = 0;
      let willCount = 0;

      VIGNETTE_QUESTIONS.forEach(q => {
        const score = answers[q.id] || 3;
        if (q.category === 'skill') {
          skillSum += score;
          skillCount++;
        } else {
          willSum += score;
          willCount++;
        }
      });

      const avgSkill = Number((skillSum / skillCount).toFixed(1));
      const avgWill = Number((willSum / willCount).toFixed(1));

      setFinalSkill(avgSkill);
      setFinalWill(avgWill);

      // Threshold >= 3.2 = High, < 3.2 = Low
      const isHighSkill = avgSkill >= 3.2;
      const isHighWill = avgWill >= 3.2;

      let persona: PersonaId = 'curious_explorer';
      if (!isHighSkill && isHighWill) persona = 'curious_explorer';
      else if (!isHighSkill && !isHighWill) persona = 'guided_builder';
      else if (isHighSkill && !isHighWill) persona = 'steady_practitioner';
      else if (isHighSkill && isHighWill) persona = 'peer_anchor';

      setCalculatedPersona(persona);
      setIsCompleted(true);
    }
  };

  const handleFinish = () => {
    const updated: User = {
      ...user,
      baselineCompleted: true,
      teacherScore: { skill: finalSkill, will: finalWill },
      personaId: calculatedPersona,
      coins: user.coins + 50 // bonus coins for completing baseline
    };
    logAudit(user.id, user.name, 'BASELINE_COMPLETED', `Completed baseline test. Assigned persona: ${calculatedPersona}`);
    onComplete(updated);
  };

  const personaMeta: Record<PersonaId, { title: string; desc: string; focus: string; color: string }> = {
    curious_explorer: {
      title: 'Curious Explorer',
      desc: 'You are enthusiastic and driven to support diverse learners, open to innovative practical insights.',
      focus: 'Focused on bite-sized learning explainers (LK), visual scaffolding tools (TK), and low-stakes classroom micro-tries.',
      color: 'bg-blue-50 border-blue-200 text-blue-900'
    },
    guided_builder: {
      title: 'Guided Builder',
      desc: 'You seek psychological safety and concrete tools to reduce overwhelm regarding complex student needs.',
      focus: 'Focused on empathy vignettes, quick-win confidence builders, and 1-on-1 coordinator reflection prompts.',
      color: 'bg-emerald-50 border-emerald-200 text-emerald-900'
    },
    steady_practitioner: {
      title: 'Steady Practitioner',
      desc: 'You possess strong classroom management skills, but experience workload fatigue or perfectionism strain.',
      focus: 'Focused on workload-triage templates, time-saving assistive tools (TPK), and boundary-setting strategies.',
      color: 'bg-amber-50 border-amber-200 text-amber-900'
    },
    peer_anchor: {
      title: 'Peer Anchor',
      desc: 'You exhibit high confidence and verified experience across complex needs; you thrive on mastery and peer leadership.',
      focus: 'Focused on advanced complex differentiation (PCLK), peer-observation hosting guides, and team huddle facilitation.',
      color: 'bg-purple-50 border-purple-200 text-purple-900'
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
        {!isCompleted ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                Baseline Diagnostics ({currentIndex + 1} / {VIGNETTE_QUESTIONS.length})
              </span>
              <span className="text-xs text-gray-500 font-medium">Step {currentIndex + 1} of 8</span>
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-2">{currentQ.title}</h2>
            <p className="text-sm text-gray-600 mb-8 leading-relaxed">{currentQ.question}</p>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span className="max-w-[45%] text-left">{currentQ.optionLow}</span>
                <span className="font-bold text-blue-600 text-sm px-3 py-1 bg-blue-50 rounded-lg">Score: {currentVal} / 5</span>
                <span className="max-w-[45%] text-right">{currentQ.optionHigh}</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={currentVal}
                onChange={e => handleSliderChange(Number(e.target.value))}
                className="w-full accent-blue-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-gray-400 font-medium">
                <span>1 (Limited)</span>
                <span>2</span>
                <span>3 (Moderate)</span>
                <span>4</span>
                <span>5 (Optimal)</span>
              </div>
            </div>

            <button
              onClick={handleNext}
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <span>{currentIndex === VIGNETTE_QUESTIONS.length - 1 ? 'Calculate My Persona' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl mb-4 shadow-sm">
              <Award className="w-8 h-8" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
              Persona Reveal
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mt-3 mb-2">
              You are a <span className="text-blue-600">{personaMeta[calculatedPersona].title}</span>!
            </h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto mb-6 leading-relaxed">
              {personaMeta[calculatedPersona].desc}
            </p>

            <div className={`p-4 rounded-2xl border mb-6 text-left ${personaMeta[calculatedPersona].color}`}>
              <div className="flex items-center gap-2 font-semibold text-xs mb-1">
                <Compass className="w-4 h-4" />
                <span>Your Personalized Learning Journey Focus:</span>
              </div>
              <p className="text-xs leading-relaxed opacity-90">{personaMeta[calculatedPersona].focus}</p>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-6 flex items-center justify-around text-xs text-gray-700">
              <div>
                <span className="block text-gray-400">Skill Score</span>
                <span className="font-bold text-sm text-gray-900">{finalSkill} / 5.0</span>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
              <div>
                <span className="block text-gray-400">Will Score</span>
                <span className="font-bold text-sm text-gray-900">{finalWill} / 5.0</span>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
              <div>
                <span className="block text-gray-400">Bonus Coins</span>
                <span className="font-bold text-sm text-amber-600">+50 Coins</span>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Go to My Personal Dashboard</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
