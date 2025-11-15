import { useAtomValue } from 'jotai'
import { TrendingUp, Download } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { QuickStats } from '../components/QuickStats'
import { useInitializeLocationData } from '../hooks/useInitializeLocationData'
import { topPerformingAdsAtom } from '../store/selectors'
import { productsAtom } from '../store/atoms'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { toast } from 'sonner'

const timeSeriesData = [
  { time: '9 AM', views: 120, scans: 45, conversions: 28 },
  { time: '10 AM', views: 180, scans: 67, conversions: 42 },
  { time: '11 AM', views: 245, scans: 89, conversions: 56 },
  { time: '12 PM', views: 380, scans: 143, conversions: 89 },
  { time: '1 PM', views: 320, scans: 121, conversions: 76 },
  { time: '2 PM', views: 290, scans: 102, conversions: 64 },
  { time: '3 PM', views: 310, scans: 118, conversions: 73 },
  { time: '4 PM', views: 340, scans: 129, conversions: 81 },
]

const weatherData = [
  { name: 'Sunny', conversions: 234 },
  { name: 'Cloudy', conversions: 187 },
  { name: 'Rainy', conversions: 156 },
  { name: 'Drizzle', conversions: 203 },
]

const audienceData = [
  { name: 'Office Workers', value: 35 },
  { name: 'Commuters', value: 30 },
  { name: 'Students', value: 20 },
  { name: 'Shoppers', value: 15 },
]

const COLORS = ['#FF9D15', '#111112', '#1A1A1E', '#FFB347']

export function Analytics() {
  useInitializeLocationData()
  
  const topAds = useAtomValue(topPerformingAdsAtom)
  const products = useAtomValue(productsAtom)

  const handleExport = () => {
    toast.success('Export feature coming soon! You\'ll be able to download CSV reports.')
  }

  return (
    <DashboardLayout 
      title="Analytics" 
      subtitle="Performance insights and trend analysis" 
      showAutoMode={false}
    >
      <div className="p-8 space-y-8">
        <QuickStats />
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-black/60">Overall Performance</p>
            <p className="mt-1 text-xs text-black/40">Last 24 hours</p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-full border border-black/10 bg-white/90 px-5 py-2.5 text-sm font-medium text-charcoal transition-all hover:border-amber hover:bg-amber/5"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
          <h3 className="mb-6 font-display text-xl font-semibold text-charcoal">
            Views, Scans & Conversions Today
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
              <XAxis dataKey="time" stroke="#00000060" style={{ fontSize: '12px' }} />
              <YAxis stroke="#00000060" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #00000010',
                  borderRadius: '12px',
                  padding: '12px',
                }}
              />
              <Line type="monotone" dataKey="views" stroke="#111112" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="scans" stroke="#FF9D15" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="conversions" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
            <h3 className="mb-6 font-display text-xl font-semibold text-charcoal">
              Performance by Weather
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weatherData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
                <XAxis dataKey="name" stroke="#00000060" style={{ fontSize: '12px' }} />
                <YAxis stroke="#00000060" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #00000010',
                    borderRadius: '12px',
                    padding: '12px',
                  }}
                />
                <Bar dataKey="conversions" fill="#FF9D15" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
            <h3 className="mb-6 font-display text-xl font-semibold text-charcoal">
              Audience Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={audienceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {audienceData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
          <h3 className="mb-6 font-display text-xl font-semibold text-charcoal">
            Top Performing Ads
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black/10">
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-[0.26em] text-black/40">
                    Ad
                  </th>
                  <th className="pb-3 text-left text-xs font-medium uppercase tracking-[0.26em] text-black/40">
                    Product
                  </th>
                  <th className="pb-3 text-right text-xs font-medium uppercase tracking-[0.26em] text-black/40">
                    Views
                  </th>
                  <th className="pb-3 text-right text-xs font-medium uppercase tracking-[0.26em] text-black/40">
                    Scans
                  </th>
                  <th className="pb-3 text-right text-xs font-medium uppercase tracking-[0.26em] text-black/40">
                    Conversions
                  </th>
                  <th className="pb-3 text-right text-xs font-medium uppercase tracking-[0.26em] text-black/40">
                    Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {topAds.map((ad, index) => {
                  const product = products.find((p) => p.id === ad.productId)
                  const performance = ad.performance
                  const views = performance?.views ?? 0
                  const scans = performance?.scans ?? 0
                  const conversions = performance?.conversions ?? 0
                  const conversionRate = scans > 0 
                    ? ((conversions / scans) * 100).toFixed(1)
                    : '0.0'
                  
                  return (
                    <tr key={ad.id} className="border-b border-black/5">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber/10 text-xs font-semibold text-amber">
                            {index + 1}
                          </span>
                          <span className="font-medium text-charcoal">{ad.headline}</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-black/60">{product?.name}</td>
                      <td className="py-4 text-right font-medium text-charcoal">{views}</td>
                      <td className="py-4 text-right font-medium text-charcoal">{scans}</td>
                      <td className="py-4 text-right font-semibold text-green-600">
                        {conversions}
                      </td>
                      <td className="py-4 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          <TrendingUp className="h-3 w-3" />
                          {conversionRate}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
