import { useSupabaseData } from './useSupabaseData';

/**
 * Initialize location data from Supabase
 * Loads all storeBrand data on mount
 * 
 * @deprecated This hook now wraps useSupabaseData for backward compatibility.
 * Use useSupabaseData directly for new code.
 */
export function useInitializeLocationData(storeBrandId?: string) {
  useSupabaseData(storeBrandId);
}
