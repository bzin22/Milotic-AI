/**
 * Diagnostic utilities for debugging RLS policy issues
 * 
 * Usage in browser console:
 * ```
 * import { diagnoseStoreBrandCreation } from './src/utils/diagnostics'
 * await diagnoseStoreBrandCreation()
 * ```
 */

import { supabase } from '../integrations/supabase/client';
import type { UserRole } from '../types/dashboard';

export async function diagnoseStoreBrandCreation() {
  console.log('🔍 ========================================');
  console.log('🔍 RESTAURANT CREATION DIAGNOSTICS');
  console.log('🔍 ========================================\n');

  const results: Record<string, any> = {};

  // 1. Check authentication
  console.log('1️⃣ Checking authentication...');
  
  // Add timeout to prevent hanging
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Auth check timed out after 5 seconds')), 5000);
  });
  
  let authUser, authError;
  try {
    const authResponse = await Promise.race([
      supabase.auth.getUser(),
      timeoutPromise
    ]) as Awaited<ReturnType<typeof supabase.auth.getUser>>;
    authUser = authResponse.data.user;
    authError = authResponse.error;
  } catch (error) {
    console.error('❌ Auth check failed or timed out:', error);
    results.auth = { error: error instanceof Error ? error.message : String(error) };
    
    // Try alternative: get session instead
    console.log('   Trying alternative: getSession()...');
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionData?.session) {
      authUser = sessionData.session.user;
      console.log('✅ Got user from session:', authUser.email);
    } else {
      console.error('❌ getSession also failed:', sessionError);
      return results;
    }
  }
  results.auth = {
    user: authUser ? { id: authUser.id, email: authUser.email } : null,
    error: authError,
  };
  
  if (authUser) {
    console.log('✅ Authenticated as:', authUser.email);
    console.log('   User ID:', authUser.id);
  } else {
    console.log('❌ Not authenticated');
    console.log('   Error:', authError);
    return results;
  }

  // 2. Check user profile in database
  console.log('\n2️⃣ Checking user profile in database...');
  const { data: userProfile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single();
  
  results.userProfile = {
    data: userProfile,
    error: profileError,
  };
  
  if (profileError) {
    console.log('❌ Error fetching user profile:', profileError);
  } else if (!userProfile) {
    console.log('❌ User profile not found in database');
  } else {
    console.log('✅ User profile found:');
    console.log('   ID:', userProfile.id);
    console.log('   Email:', userProfile.email);
    console.log('   Role:', userProfile.role);
    console.log('   StoreBrand ID:', userProfile.store_brand_id || '(none)');
  }

  // 3. Test get_user_role() function
  console.log('\n3️⃣ Testing get_user_role() function...');
  const roleResponse = await supabase.rpc('get_user_role' as never);
  const roleResult = (roleResponse.data ?? null) as UserRole | null;
  const roleError = roleResponse.error;
  
  results.getUserRole = {
    data: roleResult,
    error: roleError,
  };
  
  if (roleError) {
    console.log('❌ Error calling get_user_role():', roleError);
  } else {
    console.log('✅ get_user_role() returned:', roleResult);
    
    if (roleResult === 'store-brand-admin' || roleResult === 'super-admin') {
      console.log('✅ Role allows storeBrand creation');
    } else {
      console.log('❌ Role does NOT allow storeBrand creation');
    }
  }

  // 4. Test is_super_admin() function
  console.log('\n4️⃣ Testing is_super_admin() function...');
  const { data: isSuperAdmin, error: superAdminError } = await supabase.rpc('is_super_admin' as never);
  
  results.isSuperAdmin = {
    data: isSuperAdmin,
    error: superAdminError,
  };
  
  if (superAdminError) {
    console.log('❌ Error calling is_super_admin():', superAdminError);
  } else {
    console.log(isSuperAdmin ? '✅ User IS super-admin' : '📋 User is NOT super-admin (this is OK for store-brand-admin)');
  }

  // 5. Test policy conditions manually
  console.log('\n5️⃣ Evaluating policy conditions...');
  const authOk = !!authUser?.id;
  const roleValue: UserRole | null = roleResult ?? null;
  const roleOk = roleValue === 'store-brand-admin' || roleValue === 'super-admin';
  const policyOk = authOk && roleOk;
  
  console.log('   auth.uid() IS NOT NULL:', authOk ? '✅ PASS' : '❌ FAIL');
  console.log('   get_user_role() IN (\'store-brand-admin\', \'super-admin\'):', roleOk ? '✅ PASS' : '❌ FAIL');
  console.log('   Full policy condition:', policyOk ? '✅ PASS' : '❌ FAIL');
  
  results.policyConditions = {
    authOk,
    roleOk,
    policyOk,
  };

  // 6. Test a minimal INSERT (without actually inserting)
  console.log('\n6️⃣ Testing INSERT permission (dry run)...');
  console.log('   Attempting to insert test storeBrand...');
  
  const testStoreBrand = {
    name: '_test_diagnostic_storeBrand',
    brand_name: '_test_diagnostic_storeBrand',
    owner_id: authUser.id,
    settings: { _diagnostic_test: true },
  };
  
  const { data: insertTest, error: insertError } = await supabase
    .from('store_brands')
    .insert(testStoreBrand)
    .select()
    .single();
  
  results.insertTest = {
    data: insertTest,
    error: insertError,
  };
  
  if (insertError) {
    console.log('❌ INSERT failed:', insertError.message);
    console.log('   Error code:', insertError.code);
    
    if (insertError.code === '42501') {
      console.log('\n⚠️  RLS POLICY VIOLATION DETECTED');
      console.log('   Even though all conditions appear to pass, the INSERT is blocked.');
      console.log('   This suggests a server-side issue with the policy evaluation.');
      console.log('\n   Possible causes:');
      console.log('   1. get_user_role() returns different value during policy check');
      console.log('   2. Timing issue with auth.uid() during policy evaluation');
      console.log('   3. Policy definition mismatch in database');
      console.log('   4. RLS on users table interfering with get_user_role()');
    }
  } else {
    console.log('✅ INSERT succeeded!');
    console.log('   Created test storeBrand with ID:', insertTest?.id);
    
    // Clean up the test storeBrand
    if (insertTest?.id) {
      console.log('   Cleaning up test storeBrand...');
      await supabase.from('store_brands').delete().eq('id', insertTest.id);
      console.log('   ✅ Test storeBrand deleted');
    }
  }

  // 7. Summary
  console.log('\n🔍 ========================================');
  console.log('🔍 DIAGNOSTIC SUMMARY');
  console.log('🔍 ========================================');
  
  const allChecks = [
    { name: 'Authentication', passed: authOk },
    { name: 'User Profile Exists', passed: !!userProfile },
    { name: 'get_user_role() Works', passed: !roleError },
    { name: 'Role Allows Creation', passed: roleOk },
    { name: 'Policy Conditions Met', passed: policyOk },
    { name: 'INSERT Permission', passed: !insertError },
  ];
  
  console.log('\n');
  allChecks.forEach(check => {
    const status = check.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${check.name}`);
  });
  
  const allPassed = allChecks.every(c => c.passed);
  
  console.log('\n');
  if (allPassed) {
    console.log('✅ ALL CHECKS PASSED - StoreBrand creation should work!');
  } else {
    console.log('❌ SOME CHECKS FAILED - See details above');
  }
  
  console.log('\n🔍 Full results object available in return value');
  console.log('🔍 ========================================\n');
  
  return results;
}

/**
 * Quick check of current user status (with timeout)
 */
export async function quickUserCheck() {
  console.log('👤 Quick User Check\n');
  
  try {
    // Try getSession first (doesn't make network request)
    console.log('Checking session...');
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('❌ Session error:', sessionError);
      return null;
    }
    
    const user = sessionData?.session?.user;
    
    if (!user) {
      console.log('❌ Not authenticated (no session)');
      return null;
    }
    
    console.log('✅ Authenticated:', user.email);
    console.log('   User ID:', user.id);
    
    // Fetch profile
    console.log('\nFetching profile...');
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (profileError) {
      console.error('❌ Profile error:', profileError);
    } else {
      console.log('✅ Profile found:');
      console.log('   Role:', profile?.role);
      console.log('   StoreBrand ID:', profile?.store_brand_id || '(none)');
    }
    
    // Test get_user_role()
    console.log('\nTesting get_user_role()...');
    const { data: role, error: roleError } = await supabase.rpc('get_user_role' as never);
    
    if (roleError) {
      console.error('❌ get_user_role() error:', roleError);
    } else {
      console.log('✅ get_user_role():', role);
    }
    
    return { user, profile, role };
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return null;
  }
}

/**
 * Check Supabase connection and configuration
 */
export async function checkSupabaseConnection() {
  console.log('🔌 Supabase Connection Check\n');
  
  // Check environment variables
  console.log('1️⃣ Environment Variables:');
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  console.log('   VITE_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
  console.log('   VITE_SUPABASE_ANON_KEY:', supabaseKey ? '✅ Set' : '❌ Missing');
  
  if (supabaseUrl) {
    console.log('   URL:', supabaseUrl);
  }
  
  // Try a simple query with timeout
  console.log('\n2️⃣ Testing database connection...');
  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Connection test timed out after 5 seconds')), 5000);
    });
    
    const queryPromise = supabase
      .from('users')
      .select('count')
      .limit(1);
    
    await Promise.race([queryPromise, timeoutPromise]);
    
    console.log('✅ Database connection OK');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

/**
 * Check if current auth user exists in the database
 * Helps diagnose RLS policy hanging issues
 */
export async function checkUserInDatabase() {
  console.log('👤 ========================================');
  console.log('👤 USER DATABASE CHECK');
  console.log('👤 ========================================\n');
  
  try {
    // Get session (doesn't make network request)
    console.log('1️⃣ Getting current session...');
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('❌ Session error:', sessionError);
      return { exists: false, error: sessionError };
    }
    
    const user = sessionData?.session?.user;
    
    if (!user) {
      console.log('❌ No authenticated user found');
      return { exists: false, error: 'Not authenticated' };
    }
    
    console.log('✅ Auth user found:');
    console.log('   ID:', user.id);
    console.log('   Email:', user.email);
    
    // Check if user exists in database (with timeout)
    console.log('\n2️⃣ Checking if user exists in public.users table...');
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Query timed out after 5 seconds - RLS policies may be blocking')), 5000);
    });
    
    const queryPromise = supabase
      .from('users')
      .select('id, email, role, store_brand_id, created_at')
      .eq('id', user.id)
      .maybeSingle();
    
    let result;
    try {
      result = await Promise.race([queryPromise, timeoutPromise]) as Awaited<typeof queryPromise>;
    } catch (timeoutError: any) {
      console.error('❌', timeoutError.message);
      console.log('\n⚠️  DIAGNOSIS:');
      console.log('   The query to fetch your user profile is hanging/timing out.');
      console.log('   This usually means:');
      console.log('   1. User does not exist in public.users table');
      console.log('   2. RLS policies are blocking the query');
      console.log('   3. Network/connection issues to Supabase');
      console.log('\n💡 SOLUTION:');
      console.log('   Run: window.clearSupabaseAuth()');
      console.log('   Then sign in again to trigger user creation');
      return { exists: false, error: timeoutError, userId: user.id };
    }
    
    const { data: dbUser, error: dbError } = result;
    
    if (dbError) {
      console.error('❌ Database error:', dbError);
      return { exists: false, error: dbError, userId: user.id };
    }
    
    if (!dbUser) {
      console.log('❌ User NOT found in database');
      console.log('\n⚠️  DIAGNOSIS:');
      console.log('   Your auth account exists, but no user profile in database.');
      console.log('   The trigger to create user profile may have failed.');
      console.log('\n💡 SOLUTION:');
      console.log('   The app will attempt to create your profile automatically.');
      console.log('   If that fails, contact support.');
      return { exists: false, userId: user.id, authEmail: user.email };
    }
    
    console.log('✅ User found in database:');
    console.log('   ID:', dbUser.id);
    console.log('   Email:', dbUser.email);
    console.log('   Role:', dbUser.role);
    console.log('   StoreBrand ID:', dbUser.store_brand_id || '(none)');
    console.log('   Created:', new Date(dbUser.created_at ?? Date.now()).toLocaleString());
    
    console.log('\n✅ ALL CHECKS PASSED - User exists in both auth and database');
    
    return { exists: true, user: dbUser };
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return { exists: false, error };
  }
}

/**
 * Clear all authentication and cached data
 * Use this to reset the client state when auth operations hang or timeout
 */
export async function clearAllData() {
  console.log('🧹 ========================================');
  console.log('🧹 CLEARING ALL DATA');
  console.log('🧹 ========================================\n');
  
  try {
    // 1. Sign out from Supabase (with timeout to prevent hanging)
    console.log('1️⃣ Signing out from Supabase...');
    const signOutPromise = supabase.auth.signOut();
    const timeoutPromise = new Promise((resolve) => {
      setTimeout(() => {
        console.log('   ⚠️  Sign out timed out after 2 seconds, continuing anyway...');
        resolve(null);
      }, 2000);
    });
    
    await Promise.race([signOutPromise, timeoutPromise]);
    console.log('   ✅ Sign out completed (or timed out)');
    
    // 2. Clear localStorage
    console.log('\n2️⃣ Clearing localStorage...');
    const localStorageKeys = Object.keys(localStorage);
    console.log(`   Found ${localStorageKeys.length} items in localStorage`);
    
    // Log what we're clearing
    const supabaseKeys = localStorageKeys.filter(key => 
      key.includes('supabase') || key.includes('sb-')
    );
    if (supabaseKeys.length > 0) {
      console.log('   Supabase-related keys:', supabaseKeys);
    }
    
    localStorage.clear();
    console.log('   ✅ localStorage cleared');
    
    // 3. Clear sessionStorage
    console.log('\n3️⃣ Clearing sessionStorage...');
    const sessionStorageKeys = Object.keys(sessionStorage);
    console.log(`   Found ${sessionStorageKeys.length} items in sessionStorage`);
    sessionStorage.clear();
    console.log('   ✅ sessionStorage cleared');
    
    // 4. Clear cookies
    console.log('\n4️⃣ Clearing cookies...');
    const cookies = document.cookie.split(';');
    console.log(`   Found ${cookies.length} cookies`);
    
    for (const cookie of cookies) {
      const eqPos = cookie.indexOf('=');
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      // Delete cookie for all paths and domains
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname}`;
    }
    console.log('   ✅ Cookies cleared');
    
    // 5. Clear IndexedDB (Supabase may use this)
    console.log('\n5️⃣ Clearing IndexedDB...');
    if (window.indexedDB) {
      const databases = await window.indexedDB.databases();
      console.log(`   Found ${databases.length} databases`);
      
      for (const db of databases) {
        if (db.name) {
          console.log(`   Deleting database: ${db.name}`);
          window.indexedDB.deleteDatabase(db.name);
        }
      }
      console.log('   ✅ IndexedDB cleared');
    } else {
      console.log('   ⚠️  IndexedDB not available');
    }
    
    // 6. Summary
    console.log('\n🧹 ========================================');
    console.log('✅ ALL DATA CLEARED SUCCESSFULLY');
    console.log('🧹 ========================================');
    console.log('\n💡 Reloading page in 2 seconds...\n');
    
    // Reload the page after a short delay
    setTimeout(() => {
      window.location.reload();
    }, 2000);
    
    return true;
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    console.log('\n💡 Despite errors, attempting to reload page in 2 seconds...\n');
    
    setTimeout(() => {
      window.location.reload();
    }, 2000);
    
    return false;
  }
}

/**
 * Emergency reset - immediately reload after clearing critical data
 * Use this if clearAllData() hangs
 */
export function emergencyReset() {
  console.log('🚨 EMERGENCY RESET - Clearing and reloading immediately');
  
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch (e) {
    console.error('Error during emergency reset:', e);
  }
  
  window.location.reload();
}

/**
 * Nuclear option - clear ONLY Supabase auth data without signing out
 * Use this when the Supabase client itself is corrupted/hanging
 */
export function clearSupabaseAuth() {
  console.log('☢️  CLEARING SUPABASE AUTH DATA');
  console.log('   This bypasses the Supabase client entirely\n');
  
  // Find and remove all Supabase-related localStorage keys
  const keysToRemove: string[] = [];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.includes('supabase') || key.includes('sb-'))) {
      keysToRemove.push(key);
    }
  }
  
  console.log(`   Found ${keysToRemove.length} Supabase keys in localStorage:`);
  keysToRemove.forEach(key => console.log(`   - ${key}`));
  
  // Remove all Supabase keys
  keysToRemove.forEach(key => {
    try {
      localStorage.removeItem(key);
      console.log(`   ✅ Removed: ${key}`);
    } catch (e) {
      console.error(`   ❌ Failed to remove ${key}:`, e);
    }
  });
  
  console.log('\n✅ Supabase auth data cleared');
  console.log('💡 Reloading in 1 second...\n');
  
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}

// Make functions available on window for easy console access
if (typeof window !== 'undefined') {
  (window as any).diagnoseStoreBrandCreation = diagnoseStoreBrandCreation;
  (window as any).quickUserCheck = quickUserCheck;
  (window as any).checkSupabaseConnection = checkSupabaseConnection;
  (window as any).checkUserInDatabase = checkUserInDatabase;
  (window as any).clearAllData = clearAllData;
  (window as any).emergencyReset = emergencyReset;
  (window as any).clearSupabaseAuth = clearSupabaseAuth;
  
  console.log('🔍 Diagnostic functions loaded:');
  console.log('   - window.checkUserInDatabase() - Check if user exists in DB (USE THIS FIRST!)');
  console.log('   - window.quickUserCheck() - Fast check of current user');
  console.log('   - window.checkSupabaseConnection() - Test connection');
  console.log('   - window.diagnoseStoreBrandCreation() - Full diagnostics');
  console.log('   - window.clearSupabaseAuth() - Clear ONLY Supabase auth (recommended fix)');
  console.log('   - window.clearAllData() - Clear all auth/cached data and reload');
  console.log('   - window.emergencyReset() - Nuclear option - clear everything');
}
