/**
 * Update User Role
 * 
 * This script allows you to update a user's role in the database.
 * 
 * Usage:
 *   npm run update:user:role -- user@example.com super-admin
 *   npm run update:user:role -- user@example.com restaurant-owner
 *   npm run update:user:role -- user@example.com staff
 * 
 * Or to list all users:
 *   npm run update:user:role -- --list
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.local
config({ path: path.join(__dirname, '..', '.env.local') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing environment variables!');
  console.error('   Please set VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

type UserRole = 'super-admin' | 'restaurant-owner' | 'staff';

const VALID_ROLES: UserRole[] = ['super-admin', 'restaurant-owner', 'staff'];

async function listUsers(): Promise<void> {
  console.log('📋 Fetching all users...\n');

  const { data: users, error } = await supabase
    .from('users')
    .select('id, email, name, role, store_brand_id')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('❌ Error fetching users:', error);
    return;
  }

  if (!users || users.length === 0) {
    console.log('No users found in the database.');
    return;
  }

  console.log(`Found ${users.length} user(s):\n`);
  console.log('┌─────────────────────────────────────┬──────────────────────────┬─────────────────────┬──────────────────┐');
  console.log('│ Email                               │ Name                     │ Role                │ Restaurant ID    │');
  console.log('├─────────────────────────────────────┼──────────────────────────┼─────────────────────┼──────────────────┤');
  
  for (const user of users) {
    const email = user.email.padEnd(35);
    const name = (user.name || '').substring(0, 24).padEnd(24);
    const role = user.role.padEnd(19);
    const storeBrandId = (user.store_brand_id || 'N/A').substring(0, 16).padEnd(16);
    console.log(`│ ${email} │ ${name} │ ${role} │ ${storeBrandId} │`);
  }
  
  console.log('└─────────────────────────────────────┴──────────────────────────┴─────────────────────┴──────────────────┘');
}

async function updateUserRole(email: string, newRole: UserRole): Promise<void> {
  console.log(`🔄 Updating user role for: ${email}\n`);

  // First, fetch the user
  const { data: user, error: fetchError } = await supabase
    .from('users')
    .select('id, email, name, role, store_brand_id')
    .eq('email', email)
    .single();

  if (fetchError || !user) {
    console.error(`❌ User not found with email: ${email}`);
    console.log('\nRun with --list to see all users:');
    console.log('   npm run update:user:role -- --list');
    return;
  }

  console.log('Current user details:');
  console.log(`   Email: ${user.email}`);
  console.log(`   Name: ${user.name}`);
  console.log(`   Current Role: ${user.role}`);
  console.log(`   Restaurant ID: ${user.store_brand_id || 'None'}\n`);

  if (user.role === newRole) {
    console.log(`✅ User already has role: ${newRole}`);
    return;
  }

  // Update the role
  const { error: updateError } = await supabase
    .from('users')
    .update({ role: newRole })
    .eq('id', user.id);

  if (updateError) {
    console.error('❌ Error updating user role:', updateError);
    return;
  }

  console.log(`✅ Successfully updated role from '${user.role}' to '${newRole}'`);
  
  if (newRole === 'super-admin') {
    console.log('\n🎉 User is now a super-admin with access to:');
    console.log('   - All restaurants and locations');
    console.log('   - Restaurant management');
    console.log('   - Location management');
    console.log('   - Event management');
  } else if (newRole === 'restaurant-owner') {
    console.log('\n✅ User is now a restaurant-owner with access to:');
    console.log('   - Their assigned restaurant data');
    console.log('   - Location dashboards');
    console.log('   - Analytics and reports');
  } else {
    console.log('\n✅ User is now staff with limited access');
  }
}

async function main() {
  const args = process.argv.slice(2);

  // Check for --list flag
  if (args.includes('--list') || args.includes('-l')) {
    await listUsers();
    return;
  }

  // Check for help flag
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log('Update User Role Script\n');
    console.log('Usage:');
    console.log('  npm run update:user:role -- <email> <role>');
    console.log('  npm run update:user:role -- --list\n');
    console.log('Arguments:');
    console.log('  <email>  User email address');
    console.log('  <role>   New role (super-admin, restaurant-owner, or staff)\n');
    console.log('Examples:');
    console.log('  npm run update:user:role -- alice@bluebottle.com super-admin');
    console.log('  npm run update:user:role -- bob@cava.com restaurant-owner');
    console.log('  npm run update:user:role -- --list\n');
    console.log('Available Roles:');
    console.log('  - super-admin:       Full access to all restaurants and admin features');
    console.log('  - restaurant-owner:  Access to assigned restaurant data only');
    console.log('  - staff:             Limited access to basic features');
    return;
  }

  // Validate arguments
  if (args.length < 2) {
    console.error('❌ Missing arguments!\n');
    console.log('Usage: npm run update:user:role -- <email> <role>');
    console.log('Run with --help for more information');
    process.exit(1);
  }

  const [email, role] = args;

  // Validate role
  if (!VALID_ROLES.includes(role as UserRole)) {
    console.error(`❌ Invalid role: ${role}\n`);
    console.log(`Valid roles: ${VALID_ROLES.join(', ')}`);
    process.exit(1);
  }

  await updateUserRole(email, role as UserRole);
}

main();





