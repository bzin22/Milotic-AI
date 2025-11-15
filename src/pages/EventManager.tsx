import { useState } from 'react';
import { Plus, Calendar, MapPin, Edit2, Trash2, Clock, Search } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EventEditModal } from '../components/EventEditModal';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { useSupabaseEvents } from '../hooks/useSupabaseEvents';
import type { NearbyEvent } from '../types/dashboard';

export function EventManager() {
  useInitializeLocationData();
  
  const { events, addEvent, updateEvent, deleteEvent } = useSupabaseEvents();
  
  const [editingEvent, setEditingEvent] = useState<NearbyEvent | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');
  const [search, setSearch] = useState('');

  const handleAdd = () => {
    setEditingEvent(null);
    setIsAddingNew(true);
  };

  const handleEdit = (event: NearbyEvent) => {
    setEditingEvent(event);
    setIsAddingNew(false);
  };

  const handleDelete = async (event: NearbyEvent) => {
    if (!confirm(`Delete "${event.title}"? This action cannot be undone.`)) {
      return;
    }

    await deleteEvent(event.id);
  };

  const handleSave = async (data: Omit<NearbyEvent, 'id'>) => {
    if (isAddingNew) {
      await addEvent(data);
    } else if (editingEvent) {
      await updateEvent(editingEvent.id, data);
    }
    setEditingEvent(null);
    setIsAddingNew(false);
  };

  const handleClose = () => {
    setEditingEvent(null);
    setIsAddingNew(false);
  };

  const now = new Date();
  const filteredEvents = events.filter((event) => {
    const matchesTime = filter === 'all' ||
      (filter === 'upcoming' && event.startsAt > now) ||
      (filter === 'past' && event.startsAt <= now);
    
    const matchesSearch = search === '' ||
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      (event.description && event.description.toLowerCase().includes(search.toLowerCase())) ||
      event.venue.toLowerCase().includes(search.toLowerCase());
    
    return matchesTime && matchesSearch;
  }).sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getEventTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      'market-day': 'bg-green-100 text-green-700',
      'concert': 'bg-purple-100 text-purple-700',
      'sports': 'bg-blue-100 text-blue-700',
      'conference': 'bg-indigo-100 text-indigo-700',
      'festival': 'bg-pink-100 text-pink-700',
      'food-truck': 'bg-orange-100 text-orange-700',
      'farmers-market': 'bg-lime-100 text-lime-700',
      'art-show': 'bg-rose-100 text-rose-700',
      'parade': 'bg-yellow-100 text-yellow-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  return (
    <DashboardLayout 
      title="Events" 
      subtitle="Manage nearby events and activations"
      showAutoMode={false}
    >
      <div className="p-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full rounded-full border border-black/10 bg-white/80 py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1">
              {['upcoming', 'all', 'past'].map((f) => {
                const isActive = filter === f;
                return (
                  <button
                    key={f}
                    onClick={() => setFilter(f as typeof filter)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-charcoal text-white'
                        : 'text-black/60 hover:text-charcoal'
                    }`}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </button>
        </div>

        <p className="text-sm text-black/60">
          Showing {filteredEvents.length} of {events.length} event{events.length !== 1 ? 's' : ''}
        </p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => {
            const isPast = event.startsAt <= now;
            
            return (
              <div
                key={event.id}
                className={`group relative overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition-all hover:shadow-lg ${
                  isPast ? 'border-black/10 opacity-75' : 'border-black/10 hover:border-amber/50'
                }`}
              >
                {/* Header */}
                <div className="border-b border-black/10 bg-gradient-to-br from-amber/10 to-amber/5 p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-amber" />
                        <span className="text-xs font-semibold text-amber">
                          {formatDate(event.startsAt)}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-charcoal line-clamp-2">
                        {event.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  {event.description && (
                    <p className="mb-3 text-sm text-black/70 line-clamp-2">
                      {event.description}
                    </p>
                  )}

                  {/* Details */}
                  <div className="mb-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-black/60">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-black/60">
                      <Clock className="h-4 w-4" />
                      <span>
                        {formatTime(event.startsAt)}
                        {event.endsAt && ` - ${formatTime(event.endsAt)}`}
                      </span>
                    </div>
                    {event.distanceMiles !== undefined && (
                      <div className="flex items-center gap-2 text-sm text-black/60">
                        <MapPin className="h-4 w-4" />
                        <span>{event.distanceMiles.toFixed(1)} miles away</span>
                      </div>
                    )}
                  </div>

                  {/* Type Badge */}
                  <div className="mb-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${getEventTypeColor(event.type)}`}
                    >
                      {event.type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(event)}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-black/5 px-4 py-2 text-sm font-medium text-charcoal transition-all hover:bg-black/10"
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(event)}
                      className="flex items-center justify-center rounded-lg bg-red-50 p-2 text-red-600 transition-all hover:bg-red-100"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Past event indicator */}
                {isPast && (
                  <div className="absolute right-4 top-4">
                    <div className="rounded-full bg-gray-500 px-2 py-1 text-xs font-semibold text-white">
                      Past
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <Calendar className="h-8 w-8 text-amber" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              No {filter === 'all' ? '' : filter} events found
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {filter === 'upcoming' ? 'Add upcoming events to help target ads' : 'No events to display'}
            </p>
          </div>
        )}
      </div>

      {(editingEvent || isAddingNew) && (
        <EventEditModal
          event={editingEvent}
          onSave={handleSave}
          onClose={handleClose}
          isNew={isAddingNew}
        />
      )}
    </DashboardLayout>
  );
}

