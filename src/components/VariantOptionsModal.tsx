import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { X, Check, Loader2, AlertCircle, Pencil, RotateCw, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { VariantOption } from '../services/openaiService';
import { generateImageFromDescription } from '../services/geminiService';
import type { AdVariant, Product, StyleReference } from '../types/dashboard';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { ColorPicker } from './ColorPicker';
import { developerModeAtom } from '../store/atoms';
import { getPrimaryAsset, getPrimaryImageUrl } from '../utils/productHelpers';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea: React.FC<TextareaProps> = ({ className, ...props }) => (
  <textarea
    className={`flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`}
    {...props}
  />
);

interface VariantOptionsModalProps {
  options: VariantOption[];
  product: Product;
  styleReference?: StyleReference;
  onClose: () => void;
  onBack: () => void;
  onVariantsCreated: (variants: Omit<AdVariant, 'id' | 'createdAt'>[]) => void;
}

interface OptionWithState extends VariantOption {
  selected: boolean;
  generating: boolean;
  error?: string;
  imageUrl?: string;
  isEditing?: boolean;
  editedHeadline?: string;
  editedBodyText?: string;
  editedBackgroundColor?: string;
  editedFontColor?: string;
  editedImageDescription?: string;
}

function buildOverlayGradient(color: string) {
  return `linear-gradient(to top, ${color}e6 0%, ${color}cc 60%, ${color}00 100%)`;
}

export function VariantOptionsModal({
  options,
  product,
  styleReference,
  onClose,
  onBack,
  onVariantsCreated,
}: VariantOptionsModalProps) {
  const [optionsState, setOptionsState] = useState<OptionWithState[]>(
    options.map(opt => ({ 
      ...opt, 
      selected: true, 
      generating: false,
      isEditing: false,
      editedHeadline: opt.headline,
      editedBodyText: opt.bodyText,
      editedBackgroundColor: opt.backgroundColor,
      editedFontColor: opt.fontColor,
      editedImageDescription: opt.imageDescription,
    }))
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [screenshotMode, setScreenshotMode] = useState(false);
  const developerMode = useAtomValue(developerModeAtom);
  const primaryAsset = getPrimaryAsset(product);

  const selectedCount = optionsState.filter(opt => opt.selected).length;

  const toggleSelection = (index: number) => {
    setOptionsState(prev =>
      prev.map((opt, i) => (i === index ? { ...opt, selected: !opt.selected } : opt))
    );
  };

  const toggleEditing = (index: number) => {
    setOptionsState(prev =>
      prev.map((opt, i) => (i === index ? { ...opt, isEditing: !opt.isEditing } : opt))
    );
  };

  const updateOptionField = (index: number, field: keyof OptionWithState, value: string) => {
    setOptionsState(prev =>
      prev.map((opt, i) => (i === index ? { ...opt, [field]: value } : opt))
    );
  };

  const getCurrentValues = (option: OptionWithState) => ({
    headline: option.editedHeadline ?? option.headline,
    bodyText: option.editedBodyText ?? option.bodyText,
    backgroundColor: option.editedBackgroundColor ?? option.backgroundColor,
    fontColor: option.editedFontColor ?? option.fontColor,
    imageDescription: option.editedImageDescription ?? option.imageDescription,
  });

  const getCompletedVariants = (state: OptionWithState[] = optionsState) =>
    state
      .filter(opt => opt.selected && opt.imageUrl && !opt.error)
      .map(opt => {
        const current = getCurrentValues(opt);
        return {
          storeBrandId: product.storeBrandId,
          headline: current.headline,
          bodyText: current.bodyText,
          cta: 'Learn More',
          productId: product.id,
          imageUrl: opt.imageUrl!,
          imageDescription: opt.imageDescription,
          backgroundColor: current.backgroundColor,
          fontColor: current.fontColor,
          triggers: opt.triggers,
          rationale: `AI-generated variant for ${product.name}`,
          status: 'draft' as const,
           performance: {
            views: 0,
            scans: 0,
            conversions: 0,
            dwellTime: 0,
            lastUpdated: new Date(),
          },
          priority: 5,
        };
      });

  const generateImages = async () => {
    setIsGenerating(true);

    // Get reference image URLs from product and style reference
    const referenceImageUrl = getPrimaryImageUrl(product);
    const styleReferenceImageUrl = styleReference?.imageUrl;

    // Get indices of selected options
    const selectedIndices = optionsState
      .map((opt, idx) => ({ opt, idx }))
      .filter(({ opt }) => opt.selected)
      .map(({ idx }) => idx);

    // Mark all selected as generating
    setOptionsState(prev =>
      prev.map((opt, idx) => 
        selectedIndices.includes(idx) 
          ? { ...opt, generating: true, error: undefined } 
          : opt
      )
    );

    // Generate all images in parallel
    const generatePromises = selectedIndices.map(async (i) => {
      try {
        const currentValues = getCurrentValues(optionsState[i]);
        const imageUrl = await generateImageFromDescription(
          currentValues.imageDescription, 
          '2:3',
          referenceImageUrl,
          styleReferenceImageUrl
        );
        
        return { index: i, imageUrl, error: null };
      } catch (error) {
        console.error(`Failed to generate image for option ${i}:`, error);
        return { 
          index: i, 
          imageUrl: null, 
          error: error instanceof Error ? error.message : 'Image generation failed' 
        };
      }
    });

    // Wait for all to complete
    const results = await Promise.all(generatePromises);

    // Update state with all results
    setOptionsState(prev =>
      prev.map((opt, idx) => {
        const result = results.find(r => r.index === idx);
        if (!result) return opt;

        return {
          ...opt,
          generating: false,
          imageUrl: result.imageUrl || opt.imageUrl,
          error: result.error || undefined,
        };
      })
    );

    setIsGenerating(false);
    
    const successCount = results.filter(r => r.imageUrl).length;
    const failCount = results.filter(r => r.error).length;
    
    if (successCount > 0) {
      toast.success(`Generated ${successCount} image${successCount > 1 ? 's' : ''}!`, {
        description: failCount > 0 
          ? `${failCount} failed - review previews and save the ones you like.`
          : 'Review previews and save the ones you like.',
      });
    } else if (failCount > 0) {
      toast.error('All image generations failed', {
        description: 'Please try again or check your API configuration.',
      });
    }
  };

  const retryOption = async (index: number) => {
    setOptionsState(prev =>
      prev.map((opt, idx) => (idx === index ? { ...opt, generating: true, error: undefined } : opt))
    );

    // Get reference image URLs from product and style reference
    const referenceImageUrl = getPrimaryImageUrl(product);
    const styleReferenceImageUrl = styleReference?.imageUrl;

    try {
      const currentValues = getCurrentValues(optionsState[index]);
      const imageUrl = await generateImageFromDescription(
        currentValues.imageDescription, 
        '2:3',
        referenceImageUrl,
        styleReferenceImageUrl
      );
      
      setOptionsState(prev =>
        prev.map((opt, idx) =>
          idx === index ? { ...opt, generating: false, imageUrl } : opt
        )
      );
    } catch (error) {
      console.error(`Failed to generate image for option ${index}:`, error);
      setOptionsState(prev =>
        prev.map((opt, idx) =>
          idx === index
            ? {
                ...opt,
                generating: false,
                error: error instanceof Error ? error.message : 'Image generation failed',
              }
            : opt
        )
      );
    }
  };

  const handleSaveVariants = () => {
    const completedVariants = getCompletedVariants();

    if (completedVariants.length === 0) {
      toast.error('Generate images first', {
        description: 'Select at least one option with an image before saving.',
      });
      return;
    }

    onVariantsCreated(completedVariants);
    toast.success(`Saved ${completedVariants.length} ad${completedVariants.length > 1 ? 's' : ''}`);
    onClose();
  };

  const completedVariantCount = getCompletedVariants().length;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              disabled={isGenerating}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
              title="Back to product selection"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h2 className="font-display text-xl font-semibold text-charcoal">
                Select Variants to Generate
              </h2>
              <p className="mt-0.5 text-xs text-charcoal/60">
                {product.name} • {selectedCount} of {options.length} selected
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid gap-5 md:grid-cols-3 lg:grid-cols-3 items-start">
            {optionsState.map((option, index) => {
              const currentValues = getCurrentValues(option);
              
              return (
              <div
                key={index}
                className={`relative overflow-hidden transition-all ${
                  screenshotMode 
                    ? 'border-0' 
                    : `rounded-2xl border-2 ${
                        option.selected
                          ? 'border-amber shadow-lg'
                          : 'border-black/10 hover:border-black/20'
                      }`
                } ${option.generating ? 'opacity-75' : ''}`}
              >
                {/* Selection Checkbox */}
                {!screenshotMode && (
                  <button
                    onClick={() => toggleSelection(index)}
                    disabled={isGenerating}
                    className="absolute left-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-md bg-white shadow-md transition-all hover:scale-110 disabled:opacity-50"
                  >
                    {option.selected && <Check className="h-4 w-4 text-amber" />}
                  </button>
                )}

                {/* Edit Button */}
                {!screenshotMode && !option.imageUrl && (
                  <button
                    onClick={() => toggleEditing(index)}
                    disabled={isGenerating}
                    className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-md bg-white shadow-md transition-all hover:scale-110 disabled:opacity-50"
                    title="Edit variant"
                  >
                    <Pencil className={`h-3 w-3 ${option.isEditing ? 'text-amber' : 'text-charcoal/60'}`} />
                  </button>
                )}

                {/* Edit & Retry Buttons (for generated images) */}
                {!screenshotMode && option.imageUrl && (
                  <div className="absolute right-3 top-3 z-10 flex gap-1">
                    <button
                      onClick={() => toggleEditing(index)}
                      disabled={isGenerating}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-white shadow-md transition-all hover:scale-110 disabled:opacity-50"
                      title="Edit variant"
                    >
                      <Pencil className={`h-3 w-3 ${option.isEditing ? 'text-amber' : 'text-charcoal/60'}`} />
                    </button>
                    <button
                      onClick={() => retryOption(index)}
                      disabled={isGenerating || option.generating}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-white shadow-md transition-all hover:scale-110 disabled:opacity-50"
                      title="Regenerate image"
                    >
                      <RotateCw className={`h-3 w-3 ${option.generating ? 'animate-spin text-amber' : 'text-charcoal/60'}`} />
                    </button>
                  </div>
                )}

                {/* Generated Image Preview */}
                {option.imageUrl && !option.isEditing && (
                  <div className={`relative overflow-hidden aspect-[2/3] ${screenshotMode ? '' : 'rounded-2xl'}`}>
                    <img
                      src={option.imageUrl}
                      alt={currentValues.headline}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 p-4"
                      style={{ background: buildOverlayGradient(currentValues.backgroundColor) }}
                    >
                      <p
                        className="font-display text-lg font-semibold leading-tight line-clamp-2"
                        style={{ color: currentValues.fontColor }}
                      >
                        {currentValues.headline}
                      </p>
                      <p
                        className="mt-1 text-sm line-clamp-2"
                        style={{ color: currentValues.fontColor, opacity: 0.9 }}
                      >
                        {currentValues.bodyText}
                      </p>
                    </div>
                  </div>
                )}

                {/* Content */}
                {(!option.imageUrl || option.isEditing) && (
                  <div className="bg-white p-4 pt-12">
                    {option.isEditing ? (
                      <div className="space-y-4">
                        {/* Product Reference with Title */}
                        {primaryAsset?.url && (
                          <div className="flex items-center gap-3 pb-3 border-b border-black/10">
                            <img
                              src={primaryAsset.url}
                              alt={product.name}
                              className="h-16 w-16 rounded object-cover border border-black/10 flex-shrink-0"
                            />
                            <h3 className="font-display text-base font-semibold text-charcoal truncate">
                              {product.name}
                            </h3>
                          </div>
                        )}
                        {/* Editable Headline */}
                        <div className="space-y-2">
                          <Label htmlFor={`headline-${index}`} className="text-xs uppercase tracking-wider text-charcoal/60">
                            Headline
                          </Label>
                          <Input
                            id={`headline-${index}`}
                            value={currentValues.headline}
                            onChange={(e) => updateOptionField(index, 'editedHeadline', e.target.value)}
                            maxLength={60}
                            className="text-sm"
                            placeholder="Enter headline..."
                          />
                          <p className="text-xs text-charcoal/50">
                            {currentValues.headline.length}/60 characters
                          </p>
                        </div>

                        {/* Editable Body Text */}
                        <div className="space-y-2">
                          <Label htmlFor={`body-${index}`} className="text-xs uppercase tracking-wider text-charcoal/60">
                            Body Text
                          </Label>
                          <Input
                            id={`body-${index}`}
                            value={currentValues.bodyText}
                            onChange={(e) => updateOptionField(index, 'editedBodyText', e.target.value)}
                            maxLength={100}
                            className="text-sm"
                            placeholder="Enter body text..."
                          />
                          <p className="text-xs text-charcoal/50">
                            {currentValues.bodyText.length}/100 characters
                          </p>
                        </div>

                        {/* Color Pickers */}
                        <div className="grid grid-cols-2 gap-3">
                          <ColorPicker
                            label="Background"
                            color={currentValues.backgroundColor}
                            onChange={(color) => updateOptionField(index, 'editedBackgroundColor', color)}
                          />
                          <ColorPicker
                            label="Text"
                            color={currentValues.fontColor}
                            onChange={(color) => updateOptionField(index, 'editedFontColor', color)}
                          />
                        </div>

                        {/* Editable Image Description */}
                        <div className="space-y-2">
                          <Label htmlFor={`image-desc-${index}`} className="text-xs uppercase tracking-wider text-charcoal/60">
                            Image Generation Prompt
                          </Label>
                          <Textarea
                            id={`image-desc-${index}`}
                            value={currentValues.imageDescription}
                            onChange={(e) => updateOptionField(index, 'editedImageDescription', e.target.value)}
                            className="text-xs"
                            placeholder="Describe the image you want to generate..."
                            rows={4}
                          />
                          <p className="text-xs text-charcoal/50">
                            Prompt will be used when generating image
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Product Reference with Headline (non-edit mode) */}
                        {primaryAsset?.url && (
                          <div className="flex items-center gap-3 mb-3">
                            <img
                              src={primaryAsset.url}
                              alt={product.name}
                              className="h-14 w-14 rounded object-cover border border-black/10 flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-display text-lg font-semibold text-charcoal line-clamp-2">
                                {currentValues.headline}
                              </h3>
                            </div>
                          </div>
                        )}
                        {!primaryAsset?.url && (
                          <h3 className="font-display text-lg font-semibold text-charcoal line-clamp-2">
                            {currentValues.headline}
                          </h3>
                        )}
                        <p className="mt-2 text-sm text-charcoal/70 line-clamp-2">
                          {currentValues.bodyText}
                        </p>

                        {/* Color Swatches */}
                        <div className="mt-3 flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <div
                              className="h-6 w-6 rounded-md border border-black/10 shadow-sm"
                              style={{ backgroundColor: currentValues.backgroundColor }}
                              title={`Background: ${currentValues.backgroundColor}`}
                            />
                            <span className="text-xs text-charcoal/50">BG</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div
                              className="h-6 w-6 rounded-md border border-black/10 shadow-sm"
                              style={{ backgroundColor: currentValues.fontColor }}
                              title={`Font: ${currentValues.fontColor}`}
                            />
                            <span className="text-xs text-charcoal/50">Text</span>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Image Description */}
                    {!option.isEditing && (
                      <div className="mt-3 rounded-lg bg-black/5 p-3">
                        <p className="text-xs uppercase tracking-wider text-charcoal/50">
                          Image Description
                        </p>
                        <p className="mt-1 text-xs text-charcoal/70 line-clamp-3">
                          {option.imageDescription}
                        </p>
                      </div>
                    )}

                    {/* Error State */}
                    {option.error && (
                      <div className="mt-3 rounded-lg bg-red-50 p-3">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs text-red-600">{option.error}</p>
                            <button
                              onClick={() => retryOption(index)}
                              className="mt-2 text-xs font-semibold text-red-600 hover:text-red-700"
                            >
                              Retry
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Triggers Preview */}
                    {!option.isEditing && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {option.triggers.weather?.slice(0, 2).map((w, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700"
                          >
                            {w}
                          </span>
                        ))}
                        {option.triggers.timeOfDay?.slice(0, 1).map((t, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-black/10 bg-white px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="text-sm text-charcoal/60 space-y-1">
                <p>
                  {isGenerating
                    ? `Generating images... ${optionsState.filter(o => o.imageUrl).length}/${selectedCount} complete`
                    : `${selectedCount} variant${selectedCount !== 1 ? 's' : ''} selected`}
                </p>
                {completedVariantCount > 0 && !isGenerating && (
                  <p className="text-xs text-green-600">
                    {completedVariantCount} ready to save
                  </p>
                )}
              </div>
              {developerMode && (
                <div className="flex items-center gap-2 border-l border-black/10 pl-6">
                  <span className="text-sm text-charcoal/60">Screenshot Mode</span>
                  <Switch
                    checked={screenshotMode}
                    onCheckedChange={setScreenshotMode}
                  />
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-3 justify-end">
              <button
                onClick={onClose}
                disabled={isGenerating}
                className="rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-charcoal transition-all hover:bg-black/10 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={generateImages}
                disabled={selectedCount === 0 || isGenerating}
                className="flex items-center gap-2 rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-charcoal transition-all hover:bg-black/5 disabled:opacity-50 disabled:cursor-not-allowed bg-white"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  `${completedVariantCount > 0 ? 'Regenerate' : 'Generate'} ${selectedCount} Image${selectedCount !== 1 ? 's' : ''}`
                )}
              </button>
              <button
                onClick={handleSaveVariants}
                disabled={completedVariantCount === 0 || isGenerating}
                className="flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-sm font-semibold text-charcoal shadow-lg transition-all hover:bg-amber/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Selected Ads
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
