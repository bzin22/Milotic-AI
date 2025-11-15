import { useState } from 'react';
import { Download, FileText, FileJson } from 'lucide-react';
import { Button } from './ui/button';

interface ExportButtonProps {
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export function ExportButton({ onExportCSV, onExportJSON }: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full"
      >
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-black/10 bg-white shadow-lg z-20">
            <div className="p-2">
              <button
                onClick={() => {
                  onExportCSV();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-charcoal transition-colors hover:bg-black/5"
              >
                <FileText className="h-4 w-4 text-black/60" />
                <span>Export as CSV</span>
              </button>
              <button
                onClick={() => {
                  onExportJSON();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-charcoal transition-colors hover:bg-black/5"
              >
                <FileJson className="h-4 w-4 text-black/60" />
                <span>Export as JSON</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

