import { supabase } from '../../integrations/supabase/client';
import type { LocationDeployment, DeploymentPerformance } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type LocationDeploymentRow = Database['public']['Tables']['location_deployments']['Row'];
type LocationDeploymentInsert = Database['public']['Tables']['location_deployments']['Insert'];

function mapRowToLocationDeployment(row: LocationDeploymentRow): LocationDeployment {
  const performanceData = (row.performance as Partial<DeploymentPerformance> | null) || undefined
  const performance: DeploymentPerformance = {
    views: performanceData?.views ?? 0,
    scans: performanceData?.scans ?? 0,
    conversions: performanceData?.conversions ?? 0,
    dwellTime: performanceData?.dwellTime ?? 0,
    lastUpdated: performanceData?.lastUpdated ? new Date(performanceData.lastUpdated) : new Date(),
    deviceCount: performanceData?.deviceCount,
  }

  return {
    id: row.id,
    locationId: row.location_id,
    adVariantId: row.ad_variant_id,
    deployedAt: new Date(row.deployed_at ?? Date.now()),
    undeployedAt: row.undeployed_at ? new Date(row.undeployed_at) : undefined,
    isActive: row.is_active ?? false,
    performance,
  }
}

export async function fetchDeployments(): Promise<LocationDeployment[]> {
  const { data, error } = await supabase
    .from('location_deployments')
    .select('*')
    .order('deployed_at', { ascending: false });

  if (error) {
    console.error('Error fetching deployments:', error);
    throw new Error(`Failed to fetch deployments: ${error.message}`);
  }

  return data.map(mapRowToLocationDeployment);
}

export async function fetchDeploymentsByLocation(locationId: string): Promise<LocationDeployment[]> {
  const { data, error } = await supabase
    .from('location_deployments')
    .select('*')
    .eq('location_id', locationId)
    .order('deployed_at', { ascending: false });

  if (error) {
    console.error('Error fetching deployments:', error);
    throw new Error(`Failed to fetch deployments: ${error.message}`);
  }

  return data.map(mapRowToLocationDeployment);
}

export async function fetchActiveDeployments(): Promise<LocationDeployment[]> {
  const { data, error } = await supabase
    .from('location_deployments')
    .select('*')
    .eq('is_active', true)
    .order('deployed_at', { ascending: false });

  if (error) {
    console.error('Error fetching active deployments:', error);
    throw new Error(`Failed to fetch active deployments: ${error.message}`);
  }

  return data.map(mapRowToLocationDeployment);
}

export async function fetchDeploymentsByAdVariant(adVariantId: string): Promise<LocationDeployment[]> {
  const { data, error } = await supabase
    .from('location_deployments')
    .select('*')
    .eq('ad_variant_id', adVariantId)
    .order('deployed_at', { ascending: false });

  if (error) {
    console.error('Error fetching deployments:', error);
    throw new Error(`Failed to fetch deployments: ${error.message}`);
  }

  return data.map(mapRowToLocationDeployment);
}

export async function createDeployment(
  deployment: Omit<LocationDeployment, 'id' | 'deployedAt' | 'isActive'>
): Promise<LocationDeployment> {
  const insert: LocationDeploymentInsert = {
    location_id: deployment.locationId,
    ad_variant_id: deployment.adVariantId,
    undeployed_at: deployment.undeployedAt?.toISOString() || null,
    performance: deployment.performance as unknown as Database['public']['Tables']['location_deployments']['Insert']['performance'],
  };

  const { data, error } = await supabase
    .from('location_deployments')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating deployment:', error);
    throw new Error(`Failed to create deployment: ${error.message}`);
  }

  return mapRowToLocationDeployment(data);
}

export async function undeployDeployment(id: string): Promise<LocationDeployment> {
  const updateData: Database['public']['Tables']['location_deployments']['Update'] = {
    is_active: false,
    undeployed_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('location_deployments')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error undeploying deployment:', error);
    throw new Error(`Failed to undeploy deployment: ${error.message}`);
  }

  return mapRowToLocationDeployment(data);
}

export async function updateDeploymentPerformance(
  id: string,
  performance: DeploymentPerformance
): Promise<LocationDeployment> {
  const updateData: Database['public']['Tables']['location_deployments']['Update'] = {
    performance: performance as unknown as Database['public']['Tables']['location_deployments']['Update']['performance'],
  };

  const { data, error } = await supabase
    .from('location_deployments')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating deployment performance:', error);
    throw new Error(`Failed to update deployment performance: ${error.message}`);
  }

  return mapRowToLocationDeployment(data);
}

export async function deleteDeployment(id: string): Promise<void> {
  const { error } = await supabase.from('location_deployments').delete().eq('id', id);

  if (error) {
    console.error('Error deleting deployment:', error);
    throw new Error(`Failed to delete deployment: ${error.message}`);
  }
}
