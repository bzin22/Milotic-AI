import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  currentUserAtom,
  currentStoreBrandAtom,
  allStoreBrandsAtom,
  allLocationsAtom,
  selectedLocationAtom,
  nearbyEventsAtom,
  productsAtom,
  productAssetsAtom,
  adVariantsAtom,
  locationDeploymentsAtom,
  styleReferencesAtom,
} from '../store/atoms';
import { isLoadingDataAtom, dataErrorAtom, dataLoadedAtom } from '../store/loadingAtoms';
import {
  fetchStoreBrands,
  fetchStoreBrandById,
} from '../services/supabase/storeBrandService';
import { fetchLocationsByStoreBrand } from '../services/supabase/locationService';
import { fetchProductsByStoreBrand } from '../services/supabase/productService';
import { fetchAdVariantsByStoreBrand } from '../services/supabase/adVariantService';
import { fetchNearbyEvents } from '../services/supabase/nearbyEventsService';
import { fetchDeployments } from '../services/supabase/deploymentService';
import { fetchStyleReferences } from '../services/supabase/styleReferenceService';

/**
 * Initialize data from Supabase
 * Loads all storeBrand data on mount
 */
export function useSupabaseData(storeBrandId?: string | null) {
  const currentUser = useAtomValue(currentUserAtom);
  const setCurrentStoreBrand = useSetAtom(currentStoreBrandAtom);
  const setAllStoreBrands = useSetAtom(allStoreBrandsAtom);
  const setAllLocations = useSetAtom(allLocationsAtom);
  const setSelectedLocation = useSetAtom(selectedLocationAtom);
  const setNearbyEvents = useSetAtom(nearbyEventsAtom);
  const setProducts = useSetAtom(productsAtom);
  const setProductAssets = useSetAtom(productAssetsAtom);
  const setAdVariants = useSetAtom(adVariantsAtom);
  const setLocationDeployments = useSetAtom(locationDeploymentsAtom);
  const setStyleReferences = useSetAtom(styleReferencesAtom);
  const setIsLoading = useSetAtom(isLoadingDataAtom);
  const setDataError = useSetAtom(dataErrorAtom);
  const setDataLoaded = useSetAtom(dataLoadedAtom);

  const clearStoreBrandData = () => {
    setCurrentStoreBrand(null);
    setAllLocations([]);
    setSelectedLocation(null);
    setProducts([]);
    setProductAssets([]);
    setAdVariants([]);
    setNearbyEvents([]);
    setLocationDeployments([]);
    setStyleReferences([]);
    setDataLoaded(false);
  };

  const clearAllData = () => {
    setAllStoreBrands([]);
    clearStoreBrandData();
  };

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!isMounted) return;

      if (!currentUser) {
        clearAllData();
        setIsLoading(false);
        return;
      }

      const isSuperAdmin = currentUser.role === 'super-admin';
      const userStoreBrandId = currentUser.storeBrandId || null;

      // StoreBrand-admins without an assigned storeBrand shouldn't trigger data fetching yet
      if (!isSuperAdmin && !userStoreBrandId) {
        clearAllData();
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setDataError(null);

      try {
        console.log('📡 Loading data from Supabase...');

        let storeBrands: Awaited<ReturnType<typeof fetchStoreBrands>> = [];
        if (isSuperAdmin) {
          storeBrands = await fetchStoreBrands();
        } else if (userStoreBrandId) {
          const storeBrand = await fetchStoreBrandById(userStoreBrandId);
          if (storeBrand) {
            storeBrands = [storeBrand];
          }
        }

        if (!isMounted) return;

        setAllStoreBrands(storeBrands);
        console.log(`✅ Loaded ${storeBrands.length} storeBrands`);

        const targetStoreBrandId =
          storeBrandId || (isSuperAdmin ? storeBrands[0]?.id : userStoreBrandId);

        if (!targetStoreBrandId) {
          clearStoreBrandData();
          setIsLoading(false);
          return;
        }

        const storeBrand =
          storeBrands.find((r) => r.id === targetStoreBrandId) ||
          (await fetchStoreBrandById(targetStoreBrandId));
        if (!isMounted) return;

        if (!storeBrand) {
          throw new Error(`StoreBrand not found: ${targetStoreBrandId}`);
        }

        setCurrentStoreBrand(storeBrand);
        console.log(`✅ Current storeBrand: ${storeBrand.brandName}`);

        const [locations, products, adVariants, nearbyEvents, deployments, styleReferences] = await Promise.all([
          fetchLocationsByStoreBrand(targetStoreBrandId),
          fetchProductsByStoreBrand(targetStoreBrandId),
          fetchAdVariantsByStoreBrand(targetStoreBrandId),
          fetchNearbyEvents(),
          fetchDeployments(),
          fetchStyleReferences(targetStoreBrandId),
        ]);

        if (!isMounted) return;

        setAllLocations(locations);
        console.log(`✅ Loaded ${locations.length} locations`);

        setSelectedLocation(locations[0] ?? null);

        setProducts(products);
        setProductAssets(products.flatMap((product) => product.assets));
        console.log(`✅ Loaded ${products.length} products`);

        setAdVariants(adVariants);
        console.log(`✅ Loaded ${adVariants.length} ad variants`);

        setNearbyEvents(nearbyEvents);
        console.log(`✅ Loaded ${nearbyEvents.length} nearby events`);

        setLocationDeployments(deployments);
        console.log(`✅ Loaded ${deployments.length} deployments`);

        setStyleReferences(styleReferences);
        console.log(`✅ Loaded ${styleReferences.length} style references`);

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
    storeBrandId,
    currentUser?.id,
    currentUser?.role,
    currentUser?.storeBrandId,
    setCurrentStoreBrand,
    setAllStoreBrands,
    setAllLocations,
    setSelectedLocation,
    setNearbyEvents,
    setProducts,
    setProductAssets,
    setAdVariants,
    setLocationDeployments,
    setStyleReferences,
    setIsLoading,
    setDataError,
    setDataLoaded,
  ]);
}
