import { useState } from 'react';
import { Resource, JourneyModule } from '../types';
import { Sparkles, ChevronRight, BarChart2 } from 'lucide-react';

interface SblHeptagonChartProps {
  completedModules: JourneyModule[];
  allModules: JourneyModule[];
  resources: Resource[];
  baselineScores?: Record<string, number>; // SBL area -> score (1-5)
  endlineScores?: Record<string, number>;  // SBL area -> score (1-5)
}

const SBL_AREAS = [
  { id: '1. Interpersonal', label: '1. Interpersonal', tpack: ['PLK', 'PCxK'] },
  { id: '2. Pedagogical', label: '2. Pedagogical', tpack: ['PK', 'PLK'] },
  { id: '3. Subject-specific & Didactic', label: '3. Subject & Didactic', tpack: ['CK', 'PCK', 'PCLK', 'TPK'] },
  { id: '4. Organizational', label: '4. Organizational', tpack: ['PK', 'PCxK', 'PLK'] },
  { id: '5. Collaborating with Colleagues', label: '5. Colleagues', tpack: ['CxK'] },
  { id: '6. Collaborating with Environment', label: '6. Environment', tpack: ['CxK', 'LCxK'] },
  { id: '7. Reflection & Development', label: '7. Reflection', tpack: ['Meta-TPACK', 'PLK', 'CxK'] }
];

export function SblHeptagonChart({
  completedModules,
  allModules,
  resources,
  baselineScores = {
    '1. Interpersonal': 3.0,
    '2. Pedagogical': 3.2,
    '3. Subject-specific & Didactic': 2.8,
    '4. Organizational': 3.5,
    '5. Collaborating with Colleagues': 3.0,
    '6. Collaborating with Environment': 2.5,
    '7. Reflection & Development': 3.0
  },
  endlineScores = {
    '1. Interpersonal': 4.2,
    '2. Pedagogical': 4.5,
    '3. Subject-specific & Didactic': 4.0,
    '4. Organizational': 4.6,
    '5. Collaborating with Colleagues': 4.3,
    '6. Collaborating with Environment': 3.8,
    '7. Reflection & Development': 4.5
  }
}: SblHeptagonChartProps) {
  const [selectedArea, setSelectedArea] = useState<string>(SBL_AREAS[1].id); // Default to Pedagogical

  const centerX = 200;
  const centerY = 200;
  const radius = 140;

  // Calculate polygon coordinates for 7 vertices
  const getCoordinates = (index: number, score: number) => {
    const angle = (Math.PI * 2 / 7) * index - Math.PI / 2;
    const r = (score / 5) * radius;
    return {
      x: centerX + r * Math.cos(angle),
      y: centerY + r * Math.sin(angle)
    };
  };

  const getVertexLabelCoord = (index: number) => {
    const angle = (Math.PI * 2 / 7) * index - Math.PI / 2;
    const r = radius + 35;
    return {
      x: centerX + r * Math.cos(angle),
      y: centerY + r * Math.sin(angle)
    };
  };

  const baselinePoints = SBL_AREAS.map((area, idx) => {
    const score = baselineScores[area.id] || 3.0;
    const pt = getCoordinates(idx, score);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  const endlinePoints = SBL_AREAS.map((area, idx) => {
    const score = endlineScores[area.id] || 4.0;
    const pt = getCoordinates(idx, score);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  const activeAreaData = SBL_AREAS.find(a => a.id === selectedArea) || SBL_AREAS[0];
  const matchingModules = allModules.filter(m => m.sblCompetency === selectedArea);
  const completedCount = completedModules.filter(m => m.sblCompetency === selectedArea).length;
  const basicCount = matchingModules.filter(m => (m as any).skillLevel === 'Basic' || !((m as any).skillLevel === 'Complex')).length;
  const complexCount = matchingModules.filter(m => (m as any).skillLevel === 'Complex').length;

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Smeets et al. (2015) Framework M&amp;E
          </span>
          <h3 className="text-xl font-bold text-gray-900 mt-2">Interactive 7-Sided SBL Competency Heptagon</h3>
          <p className="text-xs text-gray-500 mt-0.5">Click any vertex or sector of the heptagon to inspect TPACK-XL intersections &amp; growth metrics.</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold bg-gray-50 p-2.5 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-400 border-dashed border-t"></span>
            <span className="text-gray-600">Baseline Score</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-[#1D4ED8] rounded-sm"></span>
            <span className="text-blue-700">Endline Growth (&Delta;)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* SVG Heptagon Chart (Left 7 cols) */}
        <div className="lg:col-span-6 flex justify-center bg-gradient-to-br from-gray-50/50 to-blue-50/20 p-6 rounded-3xl border border-gray-200 relative">
          <svg width="400" height="400" className="overflow-visible">
            {/* Background concentric rings */}
            {[1, 2, 3, 4, 5].map(lvl => {
              const ringPoints = SBL_AREAS.map((_, idx) => {
                const pt = getCoordinates(idx, lvl);
                return `${pt.x},${pt.y}`;
              }).join(' ');
              return (
                <polygon
                  key={lvl}
                  points={ringPoints}
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="1"
                  strokeDasharray={lvl < 5 ? "3 3" : undefined}
                />
              );
            })}

            {/* Axis spokes */}
            {SBL_AREAS.map((_, idx) => {
              const outerPt = getCoordinates(idx, 5);
              return (
                <line
                  key={idx}
                  x1={centerX}
                  y1={centerY}
                  x2={outerPt.x}
                  y2={outerPt.y}
                  stroke="#E5E7EB"
                  strokeWidth="1"
                />
              );
            })}

            {/* Baseline Polygon */}
            <polygon
              points={baselinePoints}
              fill="rgba(107, 114, 128, 0.1)"
              stroke="#6B7280"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* Endline Polygon */}
            <polygon
              points={endlinePoints}
              fill="rgba(29, 78, 216, 0.2)"
              stroke="#1D4ED8"
              strokeWidth="2.5"
            />

            {/* Vertex interactive click targets */}
            {SBL_AREAS.map((area, idx) => {
              const labelPt = getVertexLabelCoord(idx);
              const isSelected = selectedArea === area.id;
              const currentScore = endlineScores[area.id] || 3.0;
              const pt = getCoordinates(idx, currentScore);

              return (
                <g key={area.id} onClick={() => setSelectedArea(area.id)} className="cursor-pointer group">
                  {/* Point marker */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 7 : 5}
                    fill={isSelected ? '#1D4ED8' : '#3B82F6'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    className="transition-all group-hover:scale-125"
                  />
                  {/* Clickable vertex zone */}
                  <circle
                    cx={labelPt.x}
                    cy={labelPt.y}
                    r="25"
                    fill="transparent"
                  />
                  {/* Label */}
                  <text
                    x={labelPt.x}
                    y={labelPt.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`text-[11px] font-semibold transition-colors ${isSelected ? 'fill-blue-700 font-bold' : 'fill-gray-700 group-hover:fill-blue-600'}`}
                  >
                    {area.label.split(' ')[0]} {area.label.split(' ')[1]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* TPACK-XL Breakdown Panel (Right 6 cols) */}
        <div className="lg:col-span-6 bg-blue-50/40 border border-blue-100 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-blue-100">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-100/60 px-2.5 py-0.5 rounded-full">
                SBL Domain Drill-Down
              </span>
              <h4 className="text-base font-bold text-gray-900 mt-1">{activeAreaData.label}</h4>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-blue-700">{endlineScores[activeAreaData.id] || 4.0}</span>
              <span className="text-xs text-gray-500 block">/ 5.0 Rating</span>
            </div>
          </div>

          {/* TPACK-XL Intersections */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-gray-800">Mapped TPACK-XL Intersections:</span>
            <div className="flex flex-wrap gap-2">
              {activeAreaData.tpack.map(tag => (
                <span key={tag} className="px-3 py-1 bg-white border border-blue-200 text-blue-800 rounded-xl text-xs font-mono font-semibold shadow-xs">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-xs">
              <span className="text-[11px] text-gray-500 font-medium">Basic vs Complex Modules</span>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm font-bold text-gray-900">{basicCount} Basic</span>
                <span className="text-gray-300">|</span>
                <span className="text-sm font-bold text-blue-700">{complexCount} Complex</span>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-xs">
              <span className="text-[11px] text-gray-500 font-medium">Completion Progress</span>
              <span className="text-sm font-bold text-emerald-600 block mt-1">{completedCount} of {matchingModules.length} Finished</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-100 text-xs space-y-2">
            <span className="font-bold text-gray-900 flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-blue-600" />
              <span>Remaining Domain Gaps &amp; Recommendations</span>
            </span>
            <p className="text-gray-600 leading-relaxed">
              Based on local semantic search queries and SBL growth tracking, focus on deploying adaptive EdTech (TPK) and individualized action plans (PCLK) in this competency area ($k \ge 5$ anonymity).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
