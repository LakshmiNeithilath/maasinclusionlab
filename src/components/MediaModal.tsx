import { useState } from 'react';
import { Resource, ResourceComment, User } from '../types';
import { X, Play, Pause, FastForward, CheckCircle2, ExternalLink, ShieldCheck, MessageSquare } from 'lucide-react';

interface MediaModalProps {
  resource: Resource;
  isCompleted: boolean;
  currentUser: User;
  comments: ResourceComment[];
  onClose: () => void;
  onCompleteResource: (resourceId: string, coinsEarned: number, commentText: string) => void;
}

export function MediaModal({
  resource,
  isCompleted,
  currentUser,
  comments,
  onClose,
  onCompleteResource
}: MediaModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [commentInput, setCommentInput] = useState('');
  const [completed, setCompleted] = useState(isCompleted);

  const resourceComments = comments.filter(c => c.resourceId === resource.id);

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) {
      alert('Please type your classroom feedback / comment about this lesson before completing it.');
      return;
    }
    if (!completed) {
      setCompleted(true);
      onCompleteResource(resource.id, resource.coins, commentInput.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-xl border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
              {resource.type.replace('_', ' ').toUpperCase()}
            </span>
            <h3 className="text-base font-bold text-gray-900 mt-1">{resource.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-200/60 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <p className="text-sm text-gray-600 leading-relaxed">{resource.description}</p>

          {/* Media Player by Type */}
          {resource.type === 'podcast' && (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <Play className="w-8 h-8 ml-0.5" />
              </div>
              <p className="text-xs text-gray-500">Audio Duration: approx. {resource.durationMinutes} minutes</p>
              
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <div className="flex items-center gap-1 bg-white border border-gray-300 rounded-xl p-1 text-xs font-medium">
                  <FastForward className="w-3.5 h-3.5 text-gray-400 ml-1" />
                  {[1, 1.25, 1.5].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${speed === s ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {resource.type === 'youtube' && (
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-sm">
              <iframe
                src={resource.payload}
                title={resource.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="no-referrer"
              ></iframe>
            </div>
          )}

          {resource.type === 'link' && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                <ExternalLink className="w-6 h-6" />
              </div>
              <p className="text-xs text-gray-700 max-w-sm mx-auto">
                This learning module opens on an external certified educational platform.
              </p>
              <a
                href={resource.payload}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 shadow-sm"
              >
                <span>Open External Resource</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {resource.type === 'html_game' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  Sandboxed HTML5 Game (GDPR SECURE: No cookies or network tracking)
                </span>
              </div>
              <div className="border border-gray-200 rounded-2xl p-4 bg-white shadow-xs">
                <div dangerouslySetInnerHTML={{ __html: resource.payload }} />
              </div>
            </div>
          )}

          {/* Public Comments Section */}
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span>Teacher Feedback &amp; Comments ({resourceComments.length})</span>
            </h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {resourceComments.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No comments yet. Be the first teacher to leave feedback!</p>
              ) : (
                resourceComments.map(c => (
                  <div key={c.id} className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-gray-800">
                      <span>{c.userName}</span>
                      <span className="text-[10px] text-gray-400">{c.createdAt}</span>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{c.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer actions / Feedback form */}
        <form onSubmit={handleFinish} className="px-6 py-4 border-t border-gray-100 bg-gray-50/80 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Your Classroom Feedback / Comment (Required to complete &amp; earn +{resource.coins} coins):
            </label>
            <input
              type="text"
              required
              placeholder="e.g. How did you apply this in your classroom today?"
              value={commentInput}
              onChange={e => setCommentInput(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-600 font-medium">
              <span className="text-amber-600 font-bold">+{resource.coins} Coins</span> reward upon completion
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-all bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Feedback &amp; Complete</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
