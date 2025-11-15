import { useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSetAtom } from 'jotai'
import { useAuth } from '../contexts/AuthContext'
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
} from '../store/atoms'
import { isLoadingDataAtom, dataErrorAtom, dataLoadedAtom } from '../store/loadingAtoms'

export function SignOut() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const setCurrentUser = useSetAtom(currentUserAtom)
  const setCurrentRestaurant = useSetAtom(currentRestaurantAtom)
  const setAllRestaurants = useSetAtom(allRestaurantsAtom)
  const setAllLocations = useSetAtom(allLocationsAtom)
  const setSelectedLocation = useSetAtom(selectedLocationAtom)
  const setNearbyEvents = useSetAtom(nearbyEventsAtom)
  const setProducts = useSetAtom(productsAtom)
  const setProductAssets = useSetAtom(productAssetsAtom)
  const setAdVariants = useSetAtom(adVariantsAtom)
  const setLocationDeployments = useSetAtom(locationDeploymentsAtom)
  const setIsLoading = useSetAtom(isLoadingDataAtom)
  const setDataError = useSetAtom(dataErrorAtom)
  const setDataLoaded = useSetAtom(dataLoadedAtom)

  const resetState = useCallback(() => {
    setCurrentUser(null)
    setCurrentRestaurant(null)
    setAllRestaurants([])
    setAllLocations([])
    setSelectedLocation(null)
    setNearbyEvents([])
    setProducts([])
    setProductAssets([])
    setAdVariants([])
    setLocationDeployments([])
    setIsLoading(false)
    setDataError(null)
    setDataLoaded(false)
  }, [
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
  ])

  const signOutRef = useRef(signOut)
  useEffect(() => {
    signOutRef.current = signOut
  }, [signOut])

  useEffect(() => {
    let isActive = true

    const handleSignOut = async () => {
      try {
        await signOutRef.current()
      } catch (error) {
        console.error('Error signing out', error)
      } finally {
        if (!isActive) return
        resetState()
        navigate('/login', { replace: true })
      }
    }

    void handleSignOut()

    return () => {
      isActive = false
    }
  }, [navigate, resetState])

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
      <div className="text-center text-charcoal">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-amber-500 border-r-transparent" />
        <p className="mt-4 text-black/60">Signing you out...</p>
      </div>
    </div>
  )
}
