import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { Plus, Building2, Settings as SettingsIcon, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { RestaurantEditModal } from '../components/RestaurantEditModal';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { useSupabaseRestaurants } from '../hooks/useSupabaseRestaurants';
import { currentRestaurantAtom } from '../store/atoms';
import type { Restaurant } from '../types/dashboard';
import { toast } from 'sonner';

export function RestaurantManager() {
  useInitializeLocationData();
  
  const { restaurants, addRestaurant, updateRestaurant, deleteRestaurant, switchRestaurant } = useSupabaseRestaurants();
  const currentRestaurant = useAtomValue(currentRestaurantAtom);
  
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const handleAdd = () => {
    setEditingRestaurant(null);
    setIsAddingNew(true);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setEditingRestaurant(restaurant);
    setIsAddingNew(false);
  };

  const handleDelete = async (restaurant: Restaurant) => {
    if (restaurants.length === 1) {
      toast.error('Cannot delete the only restaurant');
      return;
    }

    if (!confirm(`Delete ${restaurant.brandName}? This action cannot be undone.`)) {
      return;
    }

    await deleteRestaurant(restaurant.id);
  };

  const handleSave = async (data: Partial<Restaurant>) => {
    if (isAddingNew) {
      await addRestaurant(data as Omit<Restaurant, 'id' | 'createdAt'>);
    } else if (editingRestaurant) {
      await updateRestaurant(editingRestaurant.id, data);
    }
    setEditingRestaurant(null);
    setIsAddingNew(false);
  };

  const handleClose = () => {
    setEditingRestaurant(null);
    setIsAddingNew(false);
  };

  return (
    <DashboardLayout 
      title="Restaurants" 
      subtitle="Manage your restaurant brands"
      showAutoMode={false}
    >
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-black/60">
            {restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''}
          </p>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
          >
            <Plus className="h-4 w-4" />
            Add Restaurant
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className={`group relative overflow-hidden rounded-2xl border-2 bg-white p-6 shadow-sm transition-all hover:shadow-lg ${
                currentRestaurant?.id === restaurant.id
                  ? 'border-amber'
                  : 'border-black/10'
              }`}
            >
              {/* Header */}
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {restaurant.logoUrl ? (
                    <img
                      src={restaurant.logoUrl}
                      alt={restaurant.brandName}
                      className="h-12 w-12 rounded-lg border border-black/10 object-contain"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber/10">
                      <Building2 className="h-6 w-6 text-amber" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-semibold text-charcoal">
                      {restaurant.brandName}
                    </h3>
                    <p className="text-xs text-black/60">{restaurant.name}</p>
                  </div>
                </div>
              </div>

              {/* Settings Preview */}
              <div className="mb-4 space-y-2 rounded-lg bg-black/5 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-black/60">Primary Color</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-4 w-4 rounded border border-black/10"
                      style={{ backgroundColor: restaurant.settings?.primaryColor || '#0066cc' }}
                    />
                    <span className="font-mono text-black/80">
                      {restaurant.settings?.primaryColor || '#0066cc'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-black/60">Timezone</span>
                  <span className="text-black/80">
                    {restaurant.settings?.timezone?.replace('_', ' ') || 'Not set'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-black/60">Currency</span>
                  <span className="text-black/80">
                    {restaurant.settings?.currency || 'USD'}
                  </span>
                </div>
              </div>

              {/* Status */}
              <div className="mb-4">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                    restaurant.isActive
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {restaurant.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {currentRestaurant?.id !== restaurant.id && (
                  <button
                    onClick={() => switchRestaurant(restaurant)}
                    className="flex-1 rounded-lg bg-black/5 px-4 py-2 text-sm font-medium text-charcoal transition-all hover:bg-black/10"
                  >
                    Switch To
                  </button>
                )}
                <button
                  onClick={() => handleEdit(restaurant)}
                  className="flex items-center justify-center rounded-lg bg-black/5 p-2 text-charcoal transition-all hover:bg-black/10"
                  title="Edit"
                >
                  <SettingsIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(restaurant)}
                  className="flex items-center justify-center rounded-lg bg-red-50 p-2 text-red-600 transition-all hover:bg-red-100"
                  title="Delete"
                  disabled={restaurants.length === 1}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Current indicator */}
              {currentRestaurant?.id === restaurant.id && (
                <div className="absolute right-4 top-4">
                  <div className="rounded-full bg-amber px-2 py-1 text-xs font-semibold text-white">
                    Current
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {restaurants.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <Building2 className="h-8 w-8 text-amber" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              No restaurants yet
            </h3>
            <p className="mt-2 text-sm text-black/60">
              Get started by adding your first restaurant
            </p>
          </div>
        )}
      </div>

      {(editingRestaurant || isAddingNew) && (
        <RestaurantEditModal
          restaurant={editingRestaurant}
          onSave={handleSave}
          onClose={handleClose}
          isNew={isAddingNew}
        />
      )}
    </DashboardLayout>
  );
}

