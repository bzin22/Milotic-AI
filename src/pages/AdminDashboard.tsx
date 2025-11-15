import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Package, Sparkles, Building2 } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { ExportButton } from '../components/ExportButton';
import { useExport } from '../hooks/useExport';
import { fetchProducts } from '../services/supabase/productService';
import { fetchAdVariants } from '../services/supabase/adVariantService';
import { fetchRestaurants } from '../services/supabase/restaurantService';
import type { Product, AdVariant, Restaurant } from '../types/dashboard';

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allVariants, setAllVariants] = useState<AdVariant[]>([]);

  const { exportToCSV: exportProductsCSV, exportToJSON: exportProductsJSON } = useExport<Product>('all-products');
  const { exportToCSV: exportVariantsCSV, exportToJSON: exportVariantsJSON } = useExport<AdVariant>('all-ad-variants');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [restaurantsData, productsData, variantsData] = await Promise.all([
          fetchRestaurants(),
          fetchProducts(),
          fetchAdVariants(),
        ]);
        setRestaurants(restaurantsData);
        setAllProducts(productsData);
        setAllVariants(variantsData);
      } catch (error) {
        console.error('Error loading admin data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const getRestaurantStats = (restaurantId: string) => {
    const products = allProducts.filter((p) => p.restaurantId === restaurantId);
    const variants = allVariants.filter((v) => v.restaurantId === restaurantId);
    const totalImpressions = variants.reduce((sum, v) => sum + (v.performance?.totalImpressions || 0), 0);
    const totalEngagements = variants.reduce((sum, v) => sum + (v.performance?.totalEngagements || 0), 0);
    const avgEngagement = totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;

    return {
      products: products.length,
      variants: variants.length,
      impressions: totalImpressions,
      engagements: totalEngagements,
      avgEngagement,
    };
  };

  const totalImpressions = allVariants.reduce((sum, v) => sum + (v.performance?.totalImpressions || 0), 0);
  const totalEngagements = allVariants.reduce((sum, v) => sum + (v.performance?.totalEngagements || 0), 0);
  const avgEngagementRate = totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;

  const topVariants = [...allVariants]
    .sort((a, b) => (b.performance?.totalImpressions || 0) - (a.performance?.totalImpressions || 0))
    .slice(0, 5);

  if (loading) {
    return (
      <DashboardLayout
        title="Admin Dashboard"
        subtitle="Cross-restaurant analytics and insights"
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

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Cross-restaurant analytics and insights"
      showAutoMode={false}
    >
      <div className="p-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-black/60">Total Restaurants</p>
                <p className="text-2xl font-bold text-charcoal">{restaurants.length}</p>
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
              Global Performance Metrics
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
              <p className="text-sm text-black/60 mb-1">Active Restaurants</p>
              <p className="text-3xl font-bold text-charcoal">
                {restaurants.filter((r) => r.isActive).length}
              </p>
            </div>
          </div>
        </div>

        {/* Top Performing Ads */}
        <div className="rounded-2xl border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-semibold text-charcoal">
              Top Performing Ads (Global)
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
                  <p className="font-medium text-charcoal">{variant.name}</p>
                  <p className="text-sm text-black/60">{variant.headline}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-charcoal">
                    {variant.performance?.totalImpressions?.toLocaleString() || 0} impressions
                  </p>
                  <p className="text-xs text-black/60">
                    {variant.performance?.totalEngagements || 0} engagements
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Restaurant Comparison */}
        <div className="rounded-2xl border border-black/10 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-semibold text-charcoal">
              Restaurant Comparison
            </h3>
            <div className="flex gap-2">
              <ExportButton
                onExportCSV={() => exportProductsCSV(allProducts)}
                onExportJSON={() => exportProductsJSON(allProducts)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/10">
                  <th className="text-left py-3 px-4 text-sm font-medium text-black/60">Restaurant</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Products</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Ad Variants</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Impressions</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-black/60">Engagement Rate</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-black/60">Status</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((restaurant) => {
                  const stats = getRestaurantStats(restaurant.id);
                  return (
                    <tr key={restaurant.id} className="border-b border-black/10 last:border-0">
                      <td className="py-3 px-4">
                        <p className="font-medium text-charcoal">{restaurant.brandName}</p>
                        <p className="text-xs text-black/60">{restaurant.name}</p>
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
                            restaurant.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {restaurant.isActive ? 'Active' : 'Inactive'}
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
