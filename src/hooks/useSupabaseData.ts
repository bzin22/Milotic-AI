import { useEffect } from 'react';
import { useSetAtom } from 'jotai';
import {
  currentUserAtom,
  currentRestaurantAtom,
  allRestaurantsAtom,
  allLocationsAtom,
  selectedLocationAtom,
  nearbyEventsAtom,
  productsAtom,
  productAssetsAtom,
  adVariantsAtom,
  locationDeploymentsAtom,
} from '../store/atoms';
import { isLoadingDataAtom, dataErrorAtom, dataLoadedAtom } from '../store/loadingAtoms';
import {
  fetchRestaurants,
  fetchRestaurantById,
} from '../services/supabase/restaurantService';
import { fetchLocationsByRestaurant } from '../services/supabase/locationService';
import { fetchProductsByRestaurant } from '../services/supabase/productService';
import { fetchAdVariantsByRestaurant } from '../services/supabase/adVariantService';
import { fetchNearbyEvents } from '../services/supabase/nearbyEventsService';
import { fetchDeployments } from '../services/supabase/deploymentService';

/**
 * Initialize data from Supabase
 * Loads all restaurant data on mount
 */
export function useSupabaseData(restaurantId?: string) {
  const setCurrentUser = useSetAtom(currentUserAtom);
  const setCurrentRestaurant = useSetAtom(currentRestaurantAtom);
  const setAllRestaurants = useSetAtom(allRestaurantsAtom);
  const setAllLocations = useSetAtom(allLocationsAtom);
  const setSelectedLocation = useSetAtom(selectedLocationAtom);
  const setNearbyEvents = useSetAtom(nearbyEventsAtom);
  const setProducts = useSetAtom(productsAtom);
  const setProductAssets = useSetAtom(productAssetsAtom);
  const setAdVariants = useSetAtom(adVariantsAtom);
  const setLocationDeployments = useSetAtom(locationDeploymentsAtom);
  const setIsLoading = useSetAtom(isLoadingDataAtom);
  const setDataError = useSetAtom(dataErrorAtom);
  const setDataLoaded = useSetAtom(dataLoadedAtom);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!isMounted) return;
      
      setIsLoading(true);
      setDataError(null);

      try {
        console.log('📡 Loading data from Supabase...');

        const restaurants = await fetchRestaurants();
        if (!isMounted) return;
        
        setAllRestaurants(restaurants);
        console.log(`✅ Loaded ${restaurants.length} restaurants`);

        const targetRestaurantId = restaurantId || restaurants[0]?.id;
        if (!targetRestaurantId) {
          throw new Error('No restaurants found in database');
        }

        const restaurant = await fetchRestaurantById(targetRestaurantId);
        if (!isMounted) return;
        
        if (!restaurant) {
          throw new Error(`Restaurant not found: ${targetRestaurantId}`);
        }

        setCurrentRestaurant(restaurant);
        console.log(`✅ Current restaurant: ${restaurant.brandName}`);

        setCurrentUser({
          id: restaurant.ownerId,
          email: `owner@${restaurant.brandName.toLowerCase().replace(/\s+/g, '')}.com`,
          name: 'Restaurant Owner',
          role: 'restaurant-owner',
          restaurantId: restaurant.id,
          createdAt: new Date(),
        });

        const [locations, products, adVariants, nearbyEvents, deployments] = await Promise.all([
          fetchLocationsByRestaurant(targetRestaurantId),
          fetchProductsByRestaurant(targetRestaurantId),
          fetchAdVariantsByRestaurant(targetRestaurantId),
          fetchNearbyEvents(),
          fetchDeployments(),
        ]);

        if (!isMounted) return;

        setAllLocations(locations);
        console.log(`✅ Loaded ${locations.length} locations`);

        if (locations.length > 0) {
          setSelectedLocation(locations[0]);
        }

        setProducts(products);
        setProductAssets(products.flatMap((product) => product.assets));
        console.log(`✅ Loaded ${products.length} products`);

        setAdVariants(adVariants);
        console.log(`✅ Loaded ${adVariants.length} ad variants`);

        setNearbyEvents(nearbyEvents);
        console.log(`✅ Loaded ${nearbyEvents.length} nearby events`);

        setLocationDeployments(deployments);
        console.log(`✅ Loaded ${deployments.length} deployments`);

        setDataLoaded(true);
        console.log('✅ All data loaded successfully');
      } catch (error) {
        if (!isMounted) return;
        
        const errorMessage = error instanceof Error ? error.message : 'Failed to load data';
        console.error('❌ Error loading data:', error);
        setDataError(errorMessage);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [
    restaurantId,
    setCurrentUser,
    setCurrentRestaurant,
    setAllRestaurants,
    setAllLocations,
    setSelectedLocation,
    setNearbyEvents,
    setProducts,
    setProductAssets,
    setAdVariants,
    setLocationDeployments,
    setIsLoading,
    setDataError,
    setDataLoaded,
  ]);
}

