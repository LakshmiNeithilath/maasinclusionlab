import { useState } from 'react';
import { User } from '../types';
import { VIGNETTE_QUESTIONS } from '../data/seedData';
import { Award, ArrowRight, ShieldCheck, Sparkles, X } from 'lucide-react';
import { logAudit } from '../utils/storage';

interface EndlineModalProps {
  user: User;
  onClose: () => void;
  onSubmitEndline: (updatedUser: User, endlineScores: { skill: number; will: number }) => void;
}

export function EndlineModal({ user, onClose, onSubmitEndline }: EndlineModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [reflectionText, setReflectionText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const currentQ = VIGNETTE_QUESTIONS[currentIndex];
  const currentVal = answers[currentQ.id] || 4;

  const handleSliderChange = (val: number) => {
    setAnswers({ ...answers, [currentQ.id]: val });
  };

  const handleNext = () => {
    if (currentIndex < VIGNETTE_QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsSubmitted(true);
    }
  };

  const handleFinalSubmit = () => {
    let skillSum = 0;
    let skillCount = 0;
    let willSum = 0;
    let willCount = 0;

    VIGNETTE_QUESTIONS.forEach(q => {
      const score = answers[q.id] || 4;
      if (q.category === 'skill') {
        skillSum += score;
        skillCount++;
      } else {
        willSum += score;
        willCount++;
      }
    });

    const finalSkill = Number((skillSum / skillCount).toFixed(1));
    const finalWill = Number((willSum / willCount).toFixed(1));

    const updatedUser: User = {
      ...user,
      endlineCompleted: true,
      endlineScore: { skill: finalSkill, will: finalWill },
      endlineReflection: reflectionText,
      coins: user.coins + 50
    };

    logAudit(user.id, user.name, 'ENDLINE_COMPLETED', `Completed journey endline assessment. Awarded +50 bonus coins and Journey Certified badge.`);
    onSubmitEndline(updatedUser, { skill: finalSkill, will: finalWill });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-xl border border-gray-100 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!isSubmitted ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                Journey Endline Assessment ({currentIndex + 1} / {VIGNETTE_QUESTIONS.length})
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
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{currentIndex === VIGNETTE_QUESTIONS.length - 1 ? 'Proceed to Final Reflection' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-center py-4 space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl mb-2 shadow-sm">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                Journey Certified Milestone
              </span>
              <h2 className="text-2xl font-bold text-gray-900 mt-3 mb-1">Almost Done! Classroom Impact Reflection</h2>
              <p className="text-xs text-gray-600 max-w-md mx-auto">
                Please provide your final classroom impact reflection to certify your journey completion.
              </p>
            </div>

            <div>
              <textarea
                required
                rows={3}
                placeholder="Describe how completing this learning path impacted your daily teaching and student support..."
                value={reflectionText}
                onChange={e => setReflectionText(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              ></textarea>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 font-semibold flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Reward upon submission: +50 Bonus Coins &amp; "Journey Certified" Badge</span>
            </div>

            <button
              type="button"
              onClick={handleFinalSubmit}
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Submit Endline &amp; Claim Certification</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
