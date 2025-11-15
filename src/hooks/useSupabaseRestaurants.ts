import { useAtom, useSetAtom } from 'jotai';
import { allRestaurantsAtom, currentRestaurantAtom } from '../store/atoms';
import type { Restaurant } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createRestaurant as createRestaurantService,
  updateRestaurant as updateRestaurantService,
  deleteRestaurant as deleteRestaurantService,
} from '../services/supabase/restaurantService';

export function useSupabaseRestaurants() {
  const [restaurants, setRestaurants] = useAtom(allRestaurantsAtom);
  const setCurrentRestaurant = useSetAtom(currentRestaurantAtom);

  const addRestaurant = async (restaurant: Omit<Restaurant, 'id' | 'createdAt'>): Promise<Restaurant> => {
    try {
      const newRestaurant = await createRestaurantService(restaurant);
      setRestaurants((prev) => [newRestaurant, ...prev]);
      toast.success(`${restaurant.brandName} added`);
      return newRestaurant;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add restaurant';
      toast.error(message);
      throw error;
    }
  };

  const updateRestaurant = async (id: string, updates: Partial<Restaurant>): Promise<void> => {
    try {
      const updated = await updateRestaurantService(id, updates);
      setRestaurants((prev) => prev.map((r) => (r.id === id ? updated : r)));
      toast.success('Restaurant updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update restaurant';
      toast.error(message);
      throw error;
    }
  };

  const deleteRestaurant = async (id: string): Promise<void> => {
    const restaurant = restaurants.find((r) => r.id === id);
    try {
      await deleteRestaurantService(id);
      setRestaurants((prev) => prev.filter((r) => r.id !== id));
      toast.success(`${restaurant?.brandName || 'Restaurant'} deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete restaurant';
      toast.error(message);
      throw error;
    }
  };

  const switchRestaurant = (restaurant: Restaurant): void => {
    setCurrentRestaurant(restaurant);
    toast.success(`Switched to ${restaurant.brandName}`);
  };

  const getRestaurantById = (id: string): Restaurant | undefined => {
    return restaurants.find((r) => r.id === id);
  };

  return {
    restaurants,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    switchRestaurant,
    getRestaurantById,
  };
}

