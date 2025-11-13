import { useState } from 'react';
import { useAtom } from 'jotai';
import { DashboardLayout } from '../components/DashboardLayout';
import { geminiApiKeyAtom, openaiApiKeyAtom, mapboxApiKeyAtom, developerModeAtom } from '../store/atoms';
import { Eye, EyeOff, Key, Check, X, Code } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '../components/ui/switch';

export function Settings() {
  const [geminiKey, setGeminiKey] = useAtom(geminiApiKeyAtom);
  const [openaiKey, setOpenaiKey] = useAtom(openaiApiKeyAtom);
  const [mapboxKey, setMapboxKey] = useAtom(mapboxApiKeyAtom);
  const [developerMode, setDeveloperMode] = useAtom(developerModeAtom);

  const [showGemini, setShowGemini] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showMapbox, setShowMapbox] = useState(false);

  const [tempGemini, setTempGemini] = useState(geminiKey);
  const [tempOpenai, setTempOpenai] = useState(openaiKey);
  const [tempMapbox, setTempMapbox] = useState(mapboxKey);

  const envGeminiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const envOpenaiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const envMapboxKey = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

  const hasGeminiKey = !!(geminiKey || envGeminiKey);
  const hasOpenaiKey = !!(openaiKey || envOpenaiKey);
  const hasMapboxKey = !!(mapboxKey || envMapboxKey);

  const handleSave = () => {
    setGeminiKey(tempGemini);
    setOpenaiKey(tempOpenai);
    setMapboxKey(tempMapbox);
    toast.success('API keys saved successfully');
  };

  const handleReset = () => {
    setTempGemini(geminiKey);
    setTempOpenai(openaiKey);
    setTempMapbox(mapboxKey);
    toast.info('Changes discarded');
  };

  const hasChanges =
    tempGemini !== geminiKey || tempOpenai !== openaiKey || tempMapbox !== mapboxKey;

  return (
    <DashboardLayout title="Settings" subtitle="Configure API keys and preferences" showAutoMode={false}>
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-3xl border border-black/10 shadow-lg p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-charcoal mb-2">API Configuration</h2>
            <p className="text-black/60">
              Configure API keys for Gemini, OpenAI, and Mapbox. These keys are stored locally in your browser
              and will be used if environment variables are not set.
            </p>
          </div>

          <div className="space-y-6">
            {/* Gemini API Key */}
            <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <Key className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal">Gemini API Key</h3>
                    <p className="text-sm text-black/60">For AI image generation</p>
                  </div>
                </div>
                {hasGeminiKey ? (
                  <div className="flex items-center gap-2 text-green-600 text-sm">
                    <Check className="w-4 h-4" />
                    <span>Configured</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-600 text-sm">
                    <X className="w-4 h-4" />
                    <span>Not configured</span>
                  </div>
                )}
              </div>

              {envGeminiKey && (
                <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  ℹ️ Environment variable is set and will be used as fallback
                </div>
              )}

              <div className="relative">
                <input
                  type={showGemini ? 'text' : 'password'}
                  value={tempGemini}
                  onChange={(e) => setTempGemini(e.target.value)}
                  placeholder="Enter your Gemini API key"
                  className="w-full px-4 py-3 pr-12 border border-black/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                />
                <button
                  onClick={() => setShowGemini(!showGemini)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-black/5 rounded-lg transition-colors"
                  title={showGemini ? 'Hide' : 'Show'}
                >
                  {showGemini ? <EyeOff className="w-4 h-4 text-black/40" /> : <Eye className="w-4 h-4 text-black/40" />}
                </button>
              </div>
            </div>

            {/* OpenAI API Key */}
            <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                    <Key className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal">OpenAI API Key</h3>
                    <p className="text-sm text-black/60">For ad variant generation</p>
                  </div>
                </div>
                {hasOpenaiKey ? (
                  <div className="flex items-center gap-2 text-green-600 text-sm">
                    <Check className="w-4 h-4" />
                    <span>Configured</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-600 text-sm">
                    <X className="w-4 h-4" />
                    <span>Not configured</span>
                  </div>
                )}
              </div>

              {envOpenaiKey && (
                <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  ℹ️ Environment variable is set and will be used as fallback
                </div>
              )}

              <div className="relative">
                <input
                  type={showOpenai ? 'text' : 'password'}
                  value={tempOpenai}
                  onChange={(e) => setTempOpenai(e.target.value)}
                  placeholder="Enter your OpenAI API key"
                  className="w-full px-4 py-3 pr-12 border border-black/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-mono text-sm"
                />
                <button
                  onClick={() => setShowOpenai(!showOpenai)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-black/5 rounded-lg transition-colors"
                  title={showOpenai ? 'Hide' : 'Show'}
                >
                  {showOpenai ? <EyeOff className="w-4 h-4 text-black/40" /> : <Eye className="w-4 h-4 text-black/40" />}
                </button>
              </div>
            </div>

            {/* Mapbox API Key */}
            <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                    <Key className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal">Mapbox Access Token</h3>
                    <p className="text-sm text-black/60">For location maps</p>
                  </div>
                </div>
                {hasMapboxKey ? (
                  <div className="flex items-center gap-2 text-green-600 text-sm">
                    <Check className="w-4 h-4" />
                    <span>Configured</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-600 text-sm">
                    <X className="w-4 h-4" />
                    <span>Not configured</span>
                  </div>
                )}
              </div>

              {envMapboxKey && (
                <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  ℹ️ Environment variable is set and will be used as fallback
                </div>
              )}

              <div className="relative">
                <input
                  type={showMapbox ? 'text' : 'password'}
                  value={tempMapbox}
                  onChange={(e) => setTempMapbox(e.target.value)}
                  placeholder="Enter your Mapbox access token"
                  className="w-full px-4 py-3 pr-12 border border-black/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                />
                <button
                  onClick={() => setShowMapbox(!showMapbox)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-black/5 rounded-lg transition-colors"
                  title={showMapbox ? 'Hide' : 'Show'}
                >
                  {showMapbox ? <EyeOff className="w-4 h-4 text-black/40" /> : <Eye className="w-4 h-4 text-black/40" />}
                </button>
              </div>
            </div>
          </div>

          {/* Developer Settings */}
          <div className="mt-8 pt-8 border-t border-black/10">
            <h2 className="text-2xl font-bold text-charcoal mb-2">Developer Settings</h2>
            <p className="text-black/60 mb-6">
              Enable additional features for development and testing
            </p>

            <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                    <Code className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-charcoal">Developer Mode</h3>
                    <p className="text-sm text-black/60">Enable screenshot mode in variant generation</p>
                  </div>
                </div>
                <Switch
                  checked={developerMode}
                  onCheckedChange={(checked) => {
                    setDeveloperMode(checked);
                    toast.success(checked ? 'Developer mode enabled' : 'Developer mode disabled');
                  }}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-black/10">
            <button
              onClick={handleReset}
              disabled={!hasChanges}
              className="px-6 py-2.5 rounded-xl border border-black/20 text-charcoal hover:bg-black/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-charcoal to-black text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

