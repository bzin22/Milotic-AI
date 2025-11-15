import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { Plus, Building2, Settings as SettingsIcon, Trash2, Search } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { RestaurantEditModal } from '../components/RestaurantEditModal';
import { BulkActionsBar } from '../components/BulkActionsBar';
import { ExportButton } from '../components/ExportButton';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { useSupabaseRestaurants } from '../hooks/useSupabaseRestaurants';
import { useBulkSelection } from '../hooks/useBulkSelection';
import { useExport } from '../hooks/useExport';
import { currentRestaurantAtom } from '../store/atoms';
import type { Restaurant } from '../types/dashboard';
import { toast } from 'sonner';

export function RestaurantManager() {
  useInitializeLocationData();
  
  const { restaurants, addRestaurant, updateRestaurant, deleteRestaurant, switchRestaurant } = useSupabaseRestaurants();
  const currentRestaurant = useAtomValue(currentRestaurantAtom);
  
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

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

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch = search === '' || 
      restaurant.brandName.toLowerCase().includes(search.toLowerCase()) ||
      restaurant.name.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && restaurant.isActive) ||
      (statusFilter === 'inactive' && !restaurant.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const bulkSelection = useBulkSelection(filteredRestaurants);
  const { exportToCSV, exportToJSON } = useExport<Restaurant>('restaurants', {
    id: 'ID',
    brandName: 'Brand Name',
    name: 'Name',
    isActive: 'Status',
    createdAt: 'Created Date',
  });

  const handleBulkDelete = async () => {
    const selected = bulkSelection.getSelectedItems();
    if (selected.length === 0) return;

    if (selected.length === restaurants.length) {
      toast.error('Cannot delete all restaurants');
      return;
    }

    if (!confirm(`Delete ${selected.length} restaurant${selected.length > 1 ? 's' : ''}? This action cannot be undone.`)) {
      return;
    }

    for (const restaurant of selected) {
      await deleteRestaurant(restaurant.id);
    }
    bulkSelection.deselectAll();
  };

  const handleBulkToggleStatus = async (active: boolean) => {
    const selected = bulkSelection.getSelectedItems();
    if (selected.length === 0) return;

    for (const restaurant of selected) {
      await updateRestaurant(restaurant.id, { isActive: active });
    }
    bulkSelection.deselectAll();
    toast.success(`${selected.length} restaurant${selected.length > 1 ? 's' : ''} ${active ? 'activated' : 'deactivated'}`);
  };

  return (
    <DashboardLayout 
      title="Restaurants" 
      subtitle="Manage your restaurant brands"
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
                placeholder="Search restaurants..."
                className="w-full rounded-full border border-black/10 bg-white/80 py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1">
              {(['all', 'active', 'inactive'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    statusFilter === status
                      ? 'bg-charcoal text-white'
                      : 'text-black/60 hover:text-charcoal'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ExportButton
              onExportCSV={() => exportToCSV(filteredRestaurants)}
              onExportJSON={() => exportToJSON(filteredRestaurants)}
            />
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
            >
              <Plus className="h-4 w-4" />
              Add Restaurant
            </button>
          </div>
        </div>

        <p className="text-sm text-black/60">
          Showing {filteredRestaurants.length} of {restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''}
        </p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className={`group relative overflow-hidden rounded-2xl border-2 bg-white p-6 shadow-sm transition-all hover:shadow-lg ${
                currentRestaurant?.id === restaurant.id
                  ? 'border-amber'
                  : bulkSelection.isSelected(restaurant.id)
                  ? 'border-amber'
                  : 'border-black/10'
              }`}
            >
              {/* Checkbox */}
              <div className="absolute top-4 left-4 z-10">
                <input
                  type="checkbox"
                  checked={bulkSelection.isSelected(restaurant.id)}
                  onChange={() => bulkSelection.toggleSelection(restaurant.id)}
                  className="h-5 w-5 rounded border-black/20 text-amber focus:ring-amber/20 cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              {/* Header */}
              <div className="mb-4 flex items-start justify-between pl-8">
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

        {filteredRestaurants.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <Building2 className="h-8 w-8 text-amber" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              {restaurants.length === 0 ? 'No restaurants yet' : 'No restaurants found'}
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {restaurants.length === 0 ? 'Get started by adding your first restaurant' : 'Try adjusting your filters'}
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

      <BulkActionsBar
        selectedCount={bulkSelection.selectedCount}
        onClear={bulkSelection.deselectAll}
        actions={[
          {
            label: 'Activate',
            onClick: () => handleBulkToggleStatus(true),
            variant: 'secondary',
          },
          {
            label: 'Deactivate',
            onClick: () => handleBulkToggleStatus(false),
            variant: 'secondary',
          },
          {
            label: 'Delete',
            icon: <Trash2 className="h-3 w-3 mr-1.5" />,
            onClick: handleBulkDelete,
            variant: 'destructive' as const,
          },
        ]}
      />
    </DashboardLayout>
  );
}

