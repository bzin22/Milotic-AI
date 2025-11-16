import { useState, useEffect } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { DashboardLayout } from '../components/DashboardLayout';
import { geminiApiKeyAtom, openaiApiKeyAtom, mapboxApiKeyAtom, developerModeAtom, currentStoreBrandAtom, useClientSideAiAtom, currentUserAtom } from '../store/atoms';
import { Eye, EyeOff, Key, Check, X, Code, Palette, Cloud } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '../components/ui/switch';
import { updateStoreBrandSettings } from '../services/supabase/storeBrandService';

const AVAILABLE_FONTS = [
  'Inter',
  'Playfair Display',
  'Montserrat',
  'Roboto',
  'Open Sans',
  'Lora',
  'Poppins',
  'Merriweather',
  'Raleway',
  'Georgia',
];

export function Settings() {
  const [geminiKey, setGeminiKey] = useAtom(geminiApiKeyAtom);
  const [openaiKey, setOpenaiKey] = useAtom(openaiApiKeyAtom);
  const [mapboxKey, setMapboxKey] = useAtom(mapboxApiKeyAtom);
  const [developerMode, setDeveloperMode] = useAtom(developerModeAtom);
  const [useClientSideAi, setUseClientSideAi] = useAtom(useClientSideAiAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
  const currentUser = useAtomValue(currentUserAtom);
  
  const isSuperAdmin = currentUser?.role === 'super-admin';

  const [showGemini, setShowGemini] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showMapbox, setShowMapbox] = useState(false);

  const [tempGemini, setTempGemini] = useState(geminiKey);
  const [tempOpenai, setTempOpenai] = useState(openaiKey);
  const [tempMapbox, setTempMapbox] = useState(mapboxKey);

  // Brand settings
  const [themeDescription, setThemeDescription] = useState('');
  const [titleFont, setTitleFont] = useState('Inter');
  const [bodyFont, setBodyFont] = useState('Inter');
  const [isSavingBrand, setIsSavingBrand] = useState(false);

  // Load brand settings from storeBrand
  useEffect(() => {
    if (currentStoreBrand?.settings) {
      setThemeDescription(currentStoreBrand.settings.themeDescription || '');
      setTitleFont(currentStoreBrand.settings.titleFont || 'Inter');
      setBodyFont(currentStoreBrand.settings.bodyFont || 'Inter');
    }
  }, [currentStoreBrand]);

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

  const hasBrandChanges =
    themeDescription !== (currentStoreBrand?.settings?.themeDescription || '') ||
    titleFont !== (currentStoreBrand?.settings?.titleFont || 'Inter') ||
    bodyFont !== (currentStoreBrand?.settings?.bodyFont || 'Inter');

  const handleSaveBrandSettings = async () => {
    if (!currentStoreBrand) {
      toast.error('No storeBrand selected');
      return;
    }

    setIsSavingBrand(true);
    try {
      await updateStoreBrandSettings(currentStoreBrand.id, {
        themeDescription,
        titleFont,
        bodyFont,
      });
      toast.success('Brand settings saved successfully');
    } catch (error) {
      console.error('Error saving brand settings:', error);
      toast.error('Failed to save brand settings');
    } finally {
      setIsSavingBrand(false);
    }
  };

  return (
    <DashboardLayout title="Settings" subtitle="Configure API keys and preferences" showAutoMode={false}>
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-3xl border border-black/10 shadow-lg p-8">
          {!useClientSideAi && (
            <div className="mb-8 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
              ℹ️ AI generation is running via secure Edge Functions. API keys are stored as Supabase secrets.
              {isSuperAdmin && ' Enable "Use Client-Side AI" in Developer Settings to configure API keys locally.'}
            </div>
          )}
          
          {useClientSideAi && (
            <>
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
            </>
          )}

          {/* Brand Settings */}
          <div className="mt-8 pt-8 border-t border-black/10">
            <h2 className="text-2xl font-bold text-charcoal mb-2">Brand Settings</h2>
            <p className="text-black/60 mb-6">
              Configure your brand's visual identity and typography for generated ads
            </p>

            {!currentStoreBrand ? (
              <div className="border border-black/10 rounded-2xl p-6 bg-white/50 text-center">
                <p className="text-black/60">Please select a storeBrand to configure brand settings</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Theme Description */}
                <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-charcoal">Theme Description</h3>
                      <p className="text-sm text-black/60 mt-1">
                        Describe your brand's style, tone, and visual identity to guide AI generation
                      </p>
                    </div>
                  </div>
                  <textarea
                    value={themeDescription}
                    onChange={(e) => setThemeDescription(e.target.value)}
                    placeholder="e.g., Modern and minimalist with warm earth tones. Clean photography showcasing fresh ingredients. Approachable yet premium aesthetic..."
                    maxLength={500}
                    rows={4}
                    className="w-full px-4 py-3 border border-black/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm resize-none"
                  />
                  <p className="text-xs text-black/50 mt-2">
                    {themeDescription.length}/500 characters
                  </p>
                </div>

                {/* Typography */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title Font */}
                  <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
                    <label htmlFor="titleFont" className="block text-sm font-semibold text-charcoal mb-3">
                      Headline Font
                    </label>
                    <select
                      id="titleFont"
                      value={titleFont}
                      onChange={(e) => setTitleFont(e.target.value)}
                      className="w-full px-4 py-3 border border-black/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                    >
                      {AVAILABLE_FONTS.map((font) => (
                        <option key={font} value={font}>
                          {font}
                        </option>
                      ))}
                    </select>
                    <div className="mt-4 p-4 bg-black/5 rounded-lg">
                      <p
                        className="text-xl font-semibold text-charcoal"
                        style={{ fontFamily: titleFont }}
                      >
                        The quick brown fox
                      </p>
                    </div>
                  </div>

                  {/* Body Font */}
                  <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
                    <label htmlFor="bodyFont" className="block text-sm font-semibold text-charcoal mb-3">
                      Body Text Font
                    </label>
                    <select
                      id="bodyFont"
                      value={bodyFont}
                      onChange={(e) => setBodyFont(e.target.value)}
                      className="w-full px-4 py-3 border border-black/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                    >
                      {AVAILABLE_FONTS.map((font) => (
                        <option key={font} value={font}>
                          {font}
                        </option>
                      ))}
                    </select>
                    <div className="mt-4 p-4 bg-black/5 rounded-lg">
                      <p
                        className="text-sm text-charcoal"
                        style={{ fontFamily: bodyFont }}
                      >
                        The quick brown fox jumps over the lazy dog
                      </p>
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveBrandSettings}
                    disabled={!hasBrandChanges || isSavingBrand}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSavingBrand ? 'Saving...' : 'Save Brand Settings'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Developer Settings */}
          <div className="mt-8 pt-8 border-t border-black/10">
            <h2 className="text-2xl font-bold text-charcoal mb-2">Developer Settings</h2>
            <p className="text-black/60 mb-6">
              Enable additional features for development and testing
            </p>

            <div className="space-y-4">
              {isSuperAdmin && (
                <div className="border border-black/10 rounded-2xl p-6 bg-white/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                        <Cloud className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-charcoal">Use Client-Side AI</h3>
                        <p className="text-sm text-black/60">Run AI generation in browser instead of Edge Functions (super-admin only)</p>
                      </div>
                    </div>
                    <Switch
                      checked={useClientSideAi}
                      onCheckedChange={(checked) => {
                        setUseClientSideAi(checked);
                        toast.success(checked ? 'Client-side AI enabled' : 'Edge Functions enabled');
                      }}
                    />
                  </div>
                </div>
              )}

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
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

