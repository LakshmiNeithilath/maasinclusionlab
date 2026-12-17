import { useState } from 'react';
import { Resource, User } from '../types';
import { localSemanticSearch } from '../utils/search';
import { Search, X, Bookmark, Plus, Sparkles, Clock, Coins } from 'lucide-react';

interface SemanticSearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  resources: Resource[];
  currentUser: User;
  onBookmark: (resourceId: string) => void;
  onAddToJourney: (resourceId: string) => void;
  onSelectResource: (res: Resource) => void;
}

export function SemanticSearchDrawer({
  isOpen,
  onClose,
  resources,
  currentUser,
  onBookmark,
  onAddToJourney,
  onSelectResource
}: SemanticSearchDrawerProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const results = localSemanticSearch(query, resources);

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/70">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">Local Semantic Assistant</h3>
            <p className="text-[11px] text-gray-500">BM25 + Inclusive Education Synonyms (100% local)</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-gray-200/60 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Input */}
      <div className="p-4 border-b border-gray-100 bg-white">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by stimuli, autism, math, differentiation..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {['stimuli', 'autism', 'behavior', 'math', 'differentiation'].map(tag => (
            <button
              key={tag}
              onClick={() => setQuery(tag)}
              className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 hover:bg-blue-50 hover:text-blue-700 text-gray-600 border border-gray-200 transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {results.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <p className="text-xs text-gray-600 font-medium">No contextual match found. Add your own resource to the library!</p>
          </div>
        ) : (
          results.map(res => {
            const isBookmarked = currentUser.savedResourceIds.includes(res.id);
            const inJourney = currentUser.customJourneyAdditions.includes(res.id);

            return (
              <div
                key={res.id}
                className="p-3.5 rounded-2xl border border-gray-200 hover:border-blue-300 transition-all bg-white shadow-xs group space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4
                    onClick={() => onSelectResource(res)}
                    className="text-xs font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors leading-snug"
                  >
                    {res.title}
                  </h4>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded shrink-0">
                    {res.type.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">{res.description}</p>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[11px] text-gray-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      {res.durationMinutes}m
                    </span>
                    <span className="flex items-center gap-1 text-amber-600 font-semibold">
                      <Coins className="w-3 h-3 text-amber-500" />
                      +{res.coins}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onBookmark(res.id)}
                      className={`p-1.5 rounded-lg border transition-colors ${isBookmarked ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}
                      title={isBookmarked ? 'Saved in bookmarks' : 'Save in bookmarks'}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onAddToJourney(res.id)}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold flex items-center gap-1 transition-colors ${inJourney ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{inJourney ? 'In journey' : 'Add to journey'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-gray-200 bg-gray-50 text-center text-[10px] text-gray-500">
        100% Local processing &bull; No external AI API calls &bull; Full privacy
      </div>
    </div>
  );
}
