import { X } from 'lucide-react';
import { Button } from './ui/button';

interface BulkAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'secondary' | 'ghost' | 'destructive';
}

interface BulkActionsBarProps {
  selectedCount: number;
  onClear: () => void;
  actions: BulkAction[];
}

export function BulkActionsBar({ selectedCount, onClear, actions }: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4">
      <div className="rounded-full border border-black/10 bg-white shadow-2xl px-6 py-4 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber/10">
            <span className="text-sm font-semibold text-amber">{selectedCount}</span>
          </div>
          <span className="text-sm font-medium text-charcoal">
            {selectedCount} selected
          </span>
        </div>

        <div className="h-6 w-px bg-black/10" />

        <div className="flex items-center gap-2">
          {actions.map((action, index) => (
            <Button
              key={index}
              size="sm"
              variant={action.variant || 'secondary'}
              onClick={action.onClick}
              className="rounded-full"
            >
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>

        <button
          onClick={onClear}
          className="flex h-8 w-8 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
          title="Clear selection"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
