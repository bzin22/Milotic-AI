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
  useSupabaseStoreBrands,
} from './useSupabaseStoreBrands';
import { useSupabaseLocations } from './useSupabaseLocations';
import { useSupabaseProducts } from './useSupabaseProducts';
import { useSupabaseAdVariants } from './useSupabaseAdVariants';
import { useSupabaseEvents } from './useSupabaseEvents';
import { useSupabaseDeployments } from './useSupabaseDeployments';
import { useSupabaseStyleReferences } from './useSupabaseStyleReferences';

/**
 * Initialize data from Supabase
 * Loads all storeBrand data on mount
 */
export function useSupabaseData(storeBrandId?: string | null) {
  const currentUser = useAtomValue(currentUserAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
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

  const { storeBrands, storeBrandsQuery } = useSupabaseStoreBrands();
  const locationsHook = useSupabaseLocations();
  const productsHook = useSupabaseProducts();
  const adVariantsHook = useSupabaseAdVariants();
  const eventsHook = useSupabaseEvents();
  const deploymentsHook = useSupabaseDeployments();
  const styleReferencesHook = useSupabaseStyleReferences();
  const locationsQuery = locationsHook.locationsQuery;
  const productsQuery = productsHook.productsQuery;
  const adVariantsQuery = adVariantsHook.adVariantsQuery;
  const eventsQuery = eventsHook.eventsQuery;
  const deploymentsQuery = deploymentsHook.deploymentsQuery;
  const styleReferencesQuery = styleReferencesHook.styleReferencesQuery;

  useEffect(() => {
    if (!currentUser) {
      clearAllData();
      setIsLoading(false);
      return;
    }

    const isSuperAdmin = currentUser.role === 'super-admin';
    const userStoreBrandId = currentUser.storeBrandId || null;

    if (!isSuperAdmin && !userStoreBrandId) {
      clearAllData();
      setIsLoading(false);
      return;
    }

    if (storeBrandsQuery.isLoading || storeBrandsQuery.isFetching) {
      setIsLoading(true);
      return;
    }

    const availableStoreBrands = storeBrandsQuery.data ?? storeBrands;
    const resolvedStoreBrandId =
      storeBrandId || (isSuperAdmin ? availableStoreBrands[0]?.id : userStoreBrandId);

    if (!resolvedStoreBrandId) {
      clearStoreBrandData();
      setIsLoading(false);
      return;
    }

    const targetStoreBrand =
      availableStoreBrands.find((brand) => brand.id === resolvedStoreBrandId) || null;

    if (!targetStoreBrand) {
      setDataError(`StoreBrand not found: ${resolvedStoreBrandId}`);
      setIsLoading(false);
      return;
    }

    if (currentStoreBrand?.id !== targetStoreBrand.id) {
      setCurrentStoreBrand(targetStoreBrand);
    }
  }, [
    currentUser,
    storeBrandId,
    storeBrands,
    storeBrandsQuery.isLoading,
    storeBrandsQuery.isFetching,
    currentStoreBrand?.id,
    setCurrentStoreBrand,
  ]);

  useEffect(() => {
    const firstError =
      storeBrandsQuery.error ||
      locationsQuery?.error ||
      productsQuery?.error ||
      adVariantsQuery?.error ||
      eventsQuery?.error ||
      deploymentsQuery?.error ||
      styleReferencesQuery?.error;

    if (firstError) {
      const message =
        firstError instanceof Error ? firstError.message : 'Failed to load data';
      setDataError(message);
      setIsLoading(false);
      setDataLoaded(false);
      return;
    }

    const isLoadingQueries =
      storeBrandsQuery.isLoading ||
      storeBrandsQuery.isFetching ||
      (locationsQuery && (locationsQuery.isLoading || locationsQuery.isFetching || locationsQuery.status === 'pending')) ||
      (productsQuery && (productsQuery.isLoading || productsQuery.isFetching || productsQuery.status === 'pending')) ||
      (adVariantsQuery && (adVariantsQuery.isLoading || adVariantsQuery.isFetching || adVariantsQuery.status === 'pending')) ||
      (eventsQuery && (eventsQuery.isLoading || eventsQuery.isFetching || eventsQuery.status === 'pending')) ||
      (deploymentsQuery &&
        (deploymentsQuery.isLoading || deploymentsQuery.isFetching || deploymentsQuery.status === 'pending')) ||
      (styleReferencesQuery &&
        (styleReferencesQuery.isLoading ||
          styleReferencesQuery.isFetching ||
          styleReferencesQuery.status === 'pending'));

    if (isLoadingQueries) {
      setIsLoading(true);
      setDataLoaded(false);
      return;
    }

    const allReady =
      storeBrandsQuery.status === 'success' &&
      [locationsQuery, productsQuery, adVariantsQuery, eventsQuery, deploymentsQuery, styleReferencesQuery].every(
        (query) => {
          if (!query) return true;
          if (query.fetchStatus === 'idle' && query.status !== 'success') {
            return true;
          }
          return query.status === 'success';
        },
      );

    if (allReady && currentStoreBrand) {
      setIsLoading(false);
      setDataLoaded(true);
      setDataError(null);
    }
  }, [
    currentStoreBrand,
    setDataError,
    setDataLoaded,
    setIsLoading,
    locationsQuery?.error,
    locationsQuery?.fetchStatus,
    locationsQuery?.isFetching,
    locationsQuery?.isLoading,
    locationsQuery?.status,
    productsQuery?.error,
    productsQuery?.fetchStatus,
    productsQuery?.isFetching,
    productsQuery?.isLoading,
    productsQuery?.status,
    adVariantsQuery?.error,
    adVariantsQuery?.fetchStatus,
    adVariantsQuery?.isFetching,
    adVariantsQuery?.isLoading,
    adVariantsQuery?.status,
    eventsQuery?.error,
    eventsQuery?.fetchStatus,
    eventsQuery?.isFetching,
    eventsQuery?.isLoading,
    eventsQuery?.status,
    deploymentsQuery?.error,
    deploymentsQuery?.fetchStatus,
    deploymentsQuery?.isFetching,
    deploymentsQuery?.isLoading,
    deploymentsQuery?.status,
    styleReferencesQuery?.error,
    styleReferencesQuery?.fetchStatus,
    styleReferencesQuery?.isFetching,
    styleReferencesQuery?.isLoading,
    styleReferencesQuery?.status,
    storeBrandsQuery.error,
    storeBrandsQuery.isFetching,
    storeBrandsQuery.isLoading,
    storeBrandsQuery.status,
  ]);
}
