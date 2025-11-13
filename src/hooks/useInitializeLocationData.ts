import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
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
  devicesAtom,
  deviceAdAssignmentsAtom,
  dataThemeAtom,
} from '../store/atoms';
import { getMockDataForTheme } from '../utils/dataThemeManager';

/**
 * Initialize mock location data based on selected data theme
 * Supports multiple restaurant concepts (Blue Bottle, Cava, etc.)
 */
export function useInitializeLocationData() {
  const dataTheme = useAtomValue(dataThemeAtom);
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
  const setDevices = useSetAtom(devicesAtom);
  const setDeviceAds = useSetAtom(deviceAdAssignmentsAtom);

  useEffect(() => {
    const mockData = getMockDataForTheme(dataTheme);

    // Set user (restaurant owner)
    setCurrentUser(mockData.user);

    // Set restaurant data
    setCurrentRestaurant(mockData.restaurant);
    setAllRestaurants([mockData.restaurant]);

    // Set locations
    setAllLocations(mockData.locations);

    // Set first location as default selected location
    if (mockData.locations.length > 0) {
      setSelectedLocation(mockData.locations[0]);
    }

    // Set nearby events
    setNearbyEvents(mockData.nearbyEvents);

    // Set products and ad variants
    setProducts(mockData.products);
    setProductAssets(mockData.products.flatMap((product) => product.assets));
    setAdVariants(mockData.adVariants);

    // Set location deployments
    setLocationDeployments(mockData.locationDeployments);

    // Set devices and device ads
    setDevices(mockData.devices);
    setDeviceAds(mockData.deviceAds);

    console.log('✅ Location data initialized:', {
      theme: dataTheme,
      restaurant: mockData.restaurant.brandName,
      locations: mockData.locations.length,
      events: mockData.nearbyEvents.length,
      products: mockData.products.length,
      variants: mockData.adVariants.length,
      deployments: mockData.locationDeployments.length,
      devices: mockData.devices.length,
      deviceAds: mockData.deviceAds.length,
    });
  }, [
    dataTheme,
    setCurrentUser,
    setCurrentRestaurant,
    setAllRestaurants,
    setAllLocations,
    setSelectedLocation,
    setNearbyEvents,
    setProducts,
    setAdVariants,
    setLocationDeployments,
    setDevices,
    setDeviceAds,
  ]);
}
