import { TrendingUp, Package, Sparkles, MapPin } from 'lucide-react';
import { useAtomValue } from 'jotai';
import { DashboardLayout } from '../components/DashboardLayout';
import { ExportButton } from '../components/ExportButton';
import { useExport } from '../hooks/useExport';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import {
  allLocationsAtom,
  adVariantsAtom,
  currentStoreBrandAtom,
  locationDeploymentsAtom,
  productsAtom,
} from '../store/atoms';
import { isLoadingDataAtom } from '../store/loadingAtoms';
import type { AdVariant, Location } from '../types/dashboard';

export function AdminDashboard() {
  useInitializeLocationData();

  const locations = useAtomValue(allLocationsAtom);
  const allProducts = useAtomValue(productsAtom);
  const allVariants = useAtomValue(adVariantsAtom);
  const deployments = useAtomValue(locationDeploymentsAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
  const isLoadingData = useAtomValue(isLoadingDataAtom);

  const { exportToCSV: exportVariantsCSV, exportToJSON: exportVariantsJSON } = useExport<AdVariant>('all-ad-variants');
  const { exportToCSV: exportLocationsCSV, exportToJSON: exportLocationsJSON } = useExport<Location>('locations');

  const getLocationStats = (locationId: string) => {
    // Get deployments for this location
    const locationDeployments = deployments.filter((d) => d.locationId === locationId);
    
    // Get unique ad variants deployed at this location
    const deployedVariantIds = new Set(locationDeployments.map(d => d.adVariantId));
    
    // Calculate impressions and engagements from deployment performance
    const totalImpressions = locationDeployments.reduce((sum, d) => sum + (d.performance?.views || 0), 0);
    const totalEngagements = locationDeployments.reduce((sum, d) => sum + (d.performance?.scans || 0), 0);
    const avgEngagement = totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;

    return {
      products: allProducts.length, // All brand products are available at all locations
      variants: deployedVariantIds.size,
      impressions: totalImpressions,
      engagements: totalEngagements,
      avgEngagement,
    };
  };

  const totalImpressions = deployments.reduce((sum, d) => sum + (d.performance?.views || 0), 0);
  const totalEngagements = deployments.reduce((sum, d) => sum + (d.performance?.scans || 0), 0);
  const avgEngagementRate = totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;

  const topVariants = [...allVariants]
    .sort((a, b) => (b.performance?.views || 0) - (a.performance?.views || 0))
    .slice(0, 5);

  if (isLoadingData) {
    return (
      <DashboardLayout
        title="Admin Dashboard"
        subtitle={currentStoreBrand ? `${currentStoreBrand.brandName} - Location performance` : "Loading..."}
        showAutoMode={false}
      >
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-amber border-r-transparent" />
            <p className="mt-4 text-sm text-black/60">Loading admin data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!currentStoreBrand) {
    return (
      <DashboardLayout
        title="Admin Dashboard"
        subtitle="Select a store brand to view location analytics"
        showAutoMode={false}
      >
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <MapPin className="h-16 w-16 text-black/20 mx-auto mb-4" />
            <p className="text-black/60">Please select a store brand from the dropdown above</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle={`${currentStoreBrand.brandName} - Location performance`}
      showAutoMode={false}
    >
      <div className="p-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-black/60">Total Locations</p>
                <p className="text-2xl font-bold text-charcoal">{locations.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <Package className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-black/60">Total Products</p>
                <p className="text-2xl font-bold text-charcoal">{allProducts.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber/20">
                <Sparkles className="h-6 w-6 text-amber" />
              </div>
              <div>
                <p className="text-sm text-black/60">Total Ad Variants</p>
                <p className="text-2xl font-bold text-charcoal">{allVariants.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-black/60">Avg Engagement</p>
                <p className="text-2xl font-bold text-charcoal">{avgEngagementRate.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="rounded-2xl border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-semibold text-charcoal">
              Brand Performance Metrics
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-black/60 mb-1">Total Impressions</p>
              <p className="text-3xl font-bold text-charcoal">{totalImpressions.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-black/60 mb-1">Total Engagements</p>
              <p className="text-3xl font-bold text-charcoal">{totalEngagements.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-black/60 mb-1">Active Locations</p>
              <p className="text-3xl font-bold text-charcoal">
                {locations.filter((l) => l.isActive).length}
              </p>
            </div>
          </div>
        </div>

        {/* Top Performing Ads */}
        <div className="rounded-2xl border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-semibold text-charcoal">
              Top Performing Ads
            </h3>
            <div className="flex gap-2">
              <ExportButton
                onExportCSV={() => exportVariantsCSV(allVariants)}
                onExportJSON={() => exportVariantsJSON(allVariants)}
              />
            </div>
          </div>
          <div className="space-y-3">
            {topVariants.map((variant, index) => (
              <div
                key={variant.id}
                className="flex items-center gap-4 rounded-lg border border-black/10 p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber/10 font-semibold text-amber">
                  #{index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-charcoal">{variant.headline}</p>
                  <p className="text-sm text-black/60">{variant.rationale}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-charcoal">
                    {variant.performance?.views?.toLocaleString() || 0} impressions
                  </p>
                  <p className="text-xs text-black/60">
                    {variant.performance?.scans || 0} engagements
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Location Comparison */}
        <div className="rounded-2xl border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-semibold text-charcoal">
              Location Comparison
            </h3>
            <div className="flex gap-2">
              <ExportButton
                onExportCSV={() => exportLocationsCSV(locations)}
                onExportJSON={() => exportLocationsJSON(locations)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/10">
                  <th className="text-left py-3 px-4 text-sm font-medium text-black/60">Location</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Products</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Ad Variants</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Impressions</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Engagement Rate</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-black/60">Status</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((location) => {
                  const stats = getLocationStats(location.id);
                  return (
                    <tr key={location.id} className="border-b border-black/10 last:border-0">
                      <td className="py-3 px-4">
                        <p className="font-medium text-charcoal">{location.name}</p>
                        <p className="text-xs text-black/60">{location.address}</p>
                      </td>
                      <td className="text-right py-3 px-4 text-sm text-charcoal">{stats.products}</td>
                      <td className="text-right py-3 px-4 text-sm text-charcoal">{stats.variants}</td>
                      <td className="text-right py-3 px-4 text-sm text-charcoal">
                        {stats.impressions.toLocaleString()}
                      </td>
                      <td className="text-right py-3 px-4 text-sm text-charcoal">
                        {stats.avgEngagement.toFixed(1)}%
                      </td>
                      <td className="text-center py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            location.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {location.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
