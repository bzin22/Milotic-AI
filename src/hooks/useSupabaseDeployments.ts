import { useAtom } from 'jotai';
import { locationDeploymentsAtom } from '../store/atoms';
import type { LocationDeployment, DeploymentPerformance } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createDeployment as createDeploymentService,
  undeployDeployment as undeployDeploymentService,
  updateDeploymentPerformance as updatePerformanceService,
  fetchDeploymentsByLocation as fetchByLocationService,
  fetchDeploymentsByAdVariant as fetchByVariantService,
  fetchActiveDeployments as fetchActiveService,
  deleteDeployment as deleteDeploymentService,
} from '../services/supabase/deploymentService';

export function useSupabaseDeployments() {
  const [deployments, setDeployments] = useAtom(locationDeploymentsAtom);

  const createDeployment = async (
    deployment: Omit<LocationDeployment, 'id' | 'deployedAt' | 'isActive'>
  ): Promise<LocationDeployment> => {
    try {
      const newDeployment = await createDeploymentService(deployment);
      setDeployments((prev) => [newDeployment, ...prev]);
      toast.success('Ad deployed successfully');
      return newDeployment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to deploy ad';
      toast.error(message);
      throw error;
    }
  };

  const undeployDeployment = async (id: string): Promise<void> => {
    try {
      const updated = await undeployDeploymentService(id);
      setDeployments((prev) => prev.map((d) => (d.id === id ? updated : d)));
      toast.success('Ad undeployed');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to undeploy ad';
      toast.error(message);
      throw error;
    }
  };

  const updatePerformance = async (
    id: string,
    performance: DeploymentPerformance
  ): Promise<void> => {
    try {
      const updated = await updatePerformanceService(id, performance);
      setDeployments((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update performance';
      toast.error(message);
      throw error;
    }
  };

  const fetchByLocation = async (locationId: string): Promise<void> => {
    try {
      const locationDeployments = await fetchByLocationService(locationId);
      setDeployments(locationDeployments);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch deployments';
      toast.error(message);
      throw error;
    }
  };

  const fetchByVariant = async (adVariantId: string): Promise<LocationDeployment[]> => {
    try {
      return await fetchByVariantService(adVariantId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch deployments';
      toast.error(message);
      throw error;
    }
  };

  const fetchActiveDeployments = async (): Promise<void> => {
    try {
      const activeDeployments = await fetchActiveService();
      setDeployments(activeDeployments);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch active deployments';
      toast.error(message);
      throw error;
    }
  };

  const deleteDeployment = async (id: string): Promise<void> => {
    try {
      await deleteDeploymentService(id);
      setDeployments((prev) => prev.filter((d) => d.id !== id));
      toast.success('Deployment deleted');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete deployment';
      toast.error(message);
      throw error;
    }
  };

  const getDeploymentById = (id: string): LocationDeployment | undefined => {
    return deployments.find((d) => d.id === id);
  };

  const getActiveDeployments = (): LocationDeployment[] => {
    return deployments.filter((d) => d.isActive);
  };

  const getDeploymentsByLocation = (locationId: string): LocationDeployment[] => {
    return deployments.filter((d) => d.locationId === locationId);
  };

  const getDeploymentsByVariant = (adVariantId: string): LocationDeployment[] => {
    return deployments.filter((d) => d.adVariantId === adVariantId);
  };

  return {
    deployments,
    createDeployment,
    undeployDeployment,
    updatePerformance,
    fetchByLocation,
    fetchByVariant,
    fetchActiveDeployments,
    deleteDeployment,
    getDeploymentById,
    getActiveDeployments,
    getDeploymentsByLocation,
    getDeploymentsByVariant,
  };
}

