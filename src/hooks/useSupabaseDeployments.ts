import { useEffect } from 'react';
import { useAtom } from 'jotai';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { locationDeploymentsAtom } from '../store/atoms';
import type { LocationDeployment, DeploymentPerformance } from '../types/dashboard';
import {
  createDeployment as createDeploymentService,
  undeployDeployment as undeployDeploymentService,
  updateDeploymentPerformance as updatePerformanceService,
  fetchDeploymentsByLocation as fetchByLocationService,
  fetchDeploymentsByAdVariant as fetchByVariantService,
  fetchActiveDeployments as fetchActiveService,
  deleteDeployment as deleteDeploymentService,
  fetchDeployments,
} from '../services/supabase/deploymentService';

const deploymentQueryKeys = {
  all: ['deployments'] as const,
  byLocation: (locationId: string) => ['deployments', 'location', locationId] as const,
  byVariant: (variantId: string) => ['deployments', 'variant', variantId] as const,
};

export function useSupabaseDeployments() {
  const [deployments, setDeployments] = useAtom(locationDeploymentsAtom);
  const queryClient = useQueryClient();

  const deploymentsQuery = useQuery({
    queryKey: deploymentQueryKeys.all,
    queryFn: fetchDeployments,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (deploymentsQuery.data) {
      setDeployments(deploymentsQuery.data);
    }
  }, [deploymentsQuery.data, setDeployments]);

  const invalidateDeployments = () => {
    queryClient.invalidateQueries({ queryKey: deploymentQueryKeys.all });
  };

  const createDeploymentMutation = useMutation({
    mutationFn: (deployment: Omit<LocationDeployment, 'id' | 'deployedAt' | 'isActive'>) =>
      createDeploymentService(deployment),
    onSuccess: (newDeployment) => {
      queryClient.setQueryData<LocationDeployment[]>(deploymentQueryKeys.all, (old = []) => [
        newDeployment,
        ...old,
      ]);
      toast.success('Ad deployed successfully');
      invalidateDeployments();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to deploy ad';
      toast.error(message);
    },
  });

  const undeployDeploymentMutation = useMutation({
    mutationFn: (id: string) => undeployDeploymentService(id),
    onSuccess: (updated) => {
      queryClient.setQueryData<LocationDeployment[]>(deploymentQueryKeys.all, (old = []) =>
        old.map((deployment) => (deployment.id === updated.id ? updated : deployment)),
      );
      toast.success('Ad undeployed');
      invalidateDeployments();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to undeploy ad';
      toast.error(message);
    },
  });

  const updatePerformanceMutation = useMutation({
    mutationFn: ({ id, performance }: { id: string; performance: DeploymentPerformance }) =>
      updatePerformanceService(id, performance),
    onSuccess: (updated) => {
      queryClient.setQueryData<LocationDeployment[]>(deploymentQueryKeys.all, (old = []) =>
        old.map((deployment) => (deployment.id === updated.id ? updated : deployment)),
      );
      invalidateDeployments();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update performance';
      toast.error(message);
    },
  });

  const deleteDeploymentMutation = useMutation({
    mutationFn: (id: string) => deleteDeploymentService(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<LocationDeployment[]>(deploymentQueryKeys.all, (old = []) =>
        old.filter((deployment) => deployment.id !== id),
      );
      toast.success('Deployment deleted');
      invalidateDeployments();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to delete deployment';
      toast.error(message);
    },
  });

  const createDeployment = (
    deployment: Omit<LocationDeployment, 'id' | 'deployedAt' | 'isActive'>,
  ) => createDeploymentMutation.mutateAsync(deployment);
  const undeployDeployment = (id: string) => undeployDeploymentMutation.mutateAsync(id);
  const updatePerformance = (id: string, performance: DeploymentPerformance) =>
    updatePerformanceMutation.mutateAsync({ id, performance });
  const deleteDeployment = (id: string) => deleteDeploymentMutation.mutateAsync(id);

  const fetchByLocation = async (locationId: string): Promise<void> => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: deploymentQueryKeys.byLocation(locationId),
        queryFn: () => fetchByLocationService(locationId),
      });
      setDeployments(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch deployments';
      toast.error(message);
      throw error;
    }
  };

  const fetchByVariant = async (adVariantId: string): Promise<LocationDeployment[]> => {
    try {
      return await queryClient.fetchQuery({
        queryKey: deploymentQueryKeys.byVariant(adVariantId),
        queryFn: () => fetchByVariantService(adVariantId),
      });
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
      queryClient.setQueryData(deploymentQueryKeys.all, activeDeployments);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch active deployments';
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
    deploymentsQuery,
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
