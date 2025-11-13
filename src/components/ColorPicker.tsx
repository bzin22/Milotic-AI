import { useState, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  label?: string;
  disabled?: boolean;
}

const PRESET_COLORS = [
  '#2c1810', '#1a1a1a', '#000000', '#1e293b', '#0f172a',
  '#ffffff', '#f5f5f5', '#e5e5e5', '#d4d4d4', '#a3a3a3',
  '#dc2626', '#ea580c', '#d97706', '#ca8a04', '#65a30d',
  '#16a34a', '#059669', '#0891b2', '#0284c7', '#2563eb',
  '#4f46e5', '#7c3aed', '#9333ea', '#c026d3', '#db2777',
];

export function ColorPicker({ color, onChange, label, disabled }: ColorPickerProps) {
  const [inputValue, setInputValue] = useState(color);
  const [open, setOpen] = useState(false);

  // Update input value when color prop changes
  useEffect(() => {
    setInputValue(color);
  }, [color]);

  const handleColorChange = (newColor: string) => {
    setInputValue(newColor);
    // Validate hex color format
    if (/^#[0-9A-Fa-f]{6}$/.test(newColor)) {
      onChange(newColor);
    }
  };

  const handleInputBlur = () => {
    // If invalid, revert to current color
    if (!/^#[0-9A-Fa-f]{6}$/.test(inputValue)) {
      setInputValue(color);
    }
  };

  const handlePresetClick = (presetColor: string) => {
    handleColorChange(presetColor);
  };

  return (
    <div className="space-y-2">
      {label && (
        <Label className="text-xs uppercase tracking-wider text-charcoal/60">
          {label}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className="flex w-full items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm hover:border-black/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <div
              className="h-6 w-6 rounded border border-black/20 shadow-sm flex-shrink-0"
              style={{ backgroundColor: color }}
            />
            <span className="font-mono text-xs text-charcoal/70">{color}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-64 z-[10001] bg-white border-black/10" align="start">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="color-input" className="text-xs">
                Hex Color
              </Label>
              <div className="flex gap-2">
                <Input
                  id="color-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onBlur={handleInputBlur}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleInputBlur();
                      setOpen(false);
                    }
                  }}
                  placeholder="#000000"
                  className="font-mono text-xs"
                  maxLength={7}
                />
                <input
                  type="color"
                  value={color}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="h-9 w-12 rounded border border-black/10 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Presets</Label>
              <div className="grid grid-cols-5 gap-2">
                {PRESET_COLORS.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => handlePresetClick(presetColor)}
                    className="h-8 w-8 rounded border border-black/10 shadow-sm hover:scale-110 transition-transform"
                    style={{ backgroundColor: presetColor }}
                    title={presetColor}
                  />
                ))}
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

