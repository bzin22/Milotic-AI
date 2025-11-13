import { useAtomValue } from 'jotai';
import { Calendar, MapPin, TrendingUp } from 'lucide-react';
import { locationEventsAtom } from '../store/selectors';
import { selectedLocationAtom } from '../store/atoms';
import type { EventType } from '../types/dashboard';

const eventTypeIcons: Record<EventType, string> = {
  'sports-game': '🏀',
  'concert': '🎵',
  'market-day': '🛍️',
  'festival': '🎉',
  'holiday': '🎊',
  'rush-hour': '🚇',
  'community': '👥',
  'conference': '💼',
  'cultural': '🎭',
};

const eventTypeColors: Record<EventType, string> = {
  'sports-game': 'bg-blue-100 text-blue-700 border-blue-200',
  'concert': 'bg-purple-100 text-purple-700 border-purple-200',
  'market-day': 'bg-green-100 text-green-700 border-green-200',
  'festival': 'bg-pink-100 text-pink-700 border-pink-200',
  'holiday': 'bg-amber-100 text-amber-700 border-amber-200',
  'rush-hour': 'bg-gray-100 text-gray-700 border-gray-200',
  'community': 'bg-teal-100 text-teal-700 border-teal-200',
  'conference': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'cultural': 'bg-rose-100 text-rose-700 border-rose-200',
};

/**
 * Display nearby events affecting the selected location
 * Shows context like Knicks games, concerts, markets, etc.
 */
export function NearbyEvents() {
  const events = useAtomValue(locationEventsAtom);
  const location = useAtomValue(selectedLocationAtom);

  if (!location || events.length === 0) {
    return null;
  }

  const formatEventTime = (date: Date) => {
    const now = new Date();
    const diffHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 1 && diffHours > 0) {
      return 'Starting soon!';
    } else if (diffHours < 24 && diffHours > 0) {
      return `Today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    } else if (diffHours < 0 && diffHours > -24) {
      return 'Happening now';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    }
  };

  return (
    <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-black/40">Nearby Events</p>
          <h3 className="mt-1 font-display text-lg font-semibold text-charcoal">
            What's happening near {location.name}
          </h3>
        </div>
        <TrendingUp className="h-5 w-5 text-amber" />
      </div>

      <div className="space-y-3">
        {events.map((event) => {
          const isHighlighted = event.type === 'sports-game' && (event.distanceMiles ?? 0) < 0.2;
          
          return (
            <div
              key={event.id}
              className={`rounded-2xl border p-4 transition-all ${
                isHighlighted
                  ? 'border-amber bg-gradient-to-br from-amber/10 to-amber/5 shadow-md'
                  : 'border-black/10 bg-white/50 hover:border-amber/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm text-2xl flex-shrink-0">
                  {eventTypeIcons[event.type]}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-charcoal line-clamp-1">
                      {event.title}
                    </h4>
                    {isHighlighted && (
                      <span className="flex-shrink-0 rounded-full bg-amber px-2 py-0.5 text-xs font-medium text-white">
                        Featured
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-black/60">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatEventTime(event.startsAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {(event.distanceMiles ?? 0).toFixed(1)} mi away
                    </span>
                  </div>
                  
                  {event.description && (
                    <p className="mt-2 text-xs text-black/60 line-clamp-2">
                      {event.description}
                    </p>
                  )}
                  
                  <div className="mt-2">
                    <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${eventTypeColors[event.type]}`}>
                      {event.venue}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

