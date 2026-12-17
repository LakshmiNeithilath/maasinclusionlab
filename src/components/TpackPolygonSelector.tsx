import React from 'react';
import { Check } from 'lucide-react';

interface TpackPolygonSelectorProps {
  selectedTpack: string[];
  onChange: (tpack: string[]) => void;
}

const TPACK_DOMAINS = [
  { id: 'PK', name: 'PK (Pedagogical Knowledge)', desc: 'General pedagogy, motivation & classroom management' },
  { id: 'CK', name: 'CK (Content Knowledge)', desc: 'Subject mastery & curriculum standards' },
  { id: 'TK', name: 'TK (Technological Knowledge)', desc: 'EdTech tools & digital literacy' },
  { id: 'LK', name: 'LK (Learner Knowledge)', desc: 'Disabilities, developmental stages & special educational needs' },
  { id: 'CxK', name: 'CxK (Context Knowledge)', desc: 'Socio-cultural background & school environment' },
  { id: 'PLK', name: 'PLK (Pedagogical-Learner)', desc: 'Inclusive teaching & differentiated learner support' },
  { id: 'PCxK', name: 'PCxK (Pedagogical-Context)', desc: 'Classroom climate & peer group dynamics' },
  { id: 'PCLK', name: 'PCLK (Pedagogical-Content-Learner)', desc: 'Remedial approaches & individualized education plans (handelingsplannen)' },
  { id: 'TPK', name: 'TPK (Tech-Pedagogical)', desc: 'Assistive tech & digital learning trajectories' },
  { id: 'LCxK', name: 'LCxK (Learner-Context)', desc: 'Bridging home environment & school interventions' },
];

export function TpackPolygonSelector({ selectedTpack, onChange }: TpackPolygonSelectorProps) {
  const toggleDomain = (id: string) => {
    if (selectedTpack.includes(id)) {
      onChange(selectedTpack.filter(t => t !== id));
    } else {
      onChange([...selectedTpack, id]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-gray-900">TPACK-XL Interactive Polygon Selector</label>
        <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
          {selectedTpack.length} Selected
        </span>
      </div>
      <p className="text-[11px] text-gray-500">
        Click the domain nodes below to include them in this lesson's TPACK-XL intersecting framework.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {TPACK_DOMAINS.map(domain => {
          const isSelected = selectedTpack.includes(domain.id);
          return (
            <div
              key={domain.id}
              onClick={() => toggleDomain(domain.id)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? 'bg-amber-50/70 border-amber-500 shadow-xs'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-lg flex items-center justify-center mt-0.5 shrink-0 transition-colors ${
                  isSelected ? 'bg-amber-600 text-white' : 'border border-gray-300 bg-gray-50'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5" />}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900 font-mono">{domain.id}</span>
                  <span className="text-xs font-semibold text-gray-800">{domain.name.split('(')[1]?.replace(')', '') || domain.name}</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-snug">{domain.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
