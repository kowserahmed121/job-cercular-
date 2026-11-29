import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Plus, Search, X } from 'lucide-react';

interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  allowCustom?: boolean;
  customLabel?: string;
  emptyLabel?: string;
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  allowCustom = false,
  customLabel = 'Type above to add custom entry',
  emptyLabel = 'No matching options',
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  const showCustomOption =
    allowCustom &&
    query.trim().length > 0 &&
    !options.some((o) => o.toLowerCase() === query.trim().toLowerCase());

  if (manualMode && allowCustom && !disabled) {
    return (
      <div className="space-y-1">
        <div className="flex items-stretch gap-1.5">
          <input
            type="text"
            autoFocus
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter name manually..."
            className="flex-1 px-3 py-2 text-sm bg-white border border-[#00897B] rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25"
          />
          <button
            type="button"
            onClick={() => setManualMode(false)}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md whitespace-nowrap"
          >
            Back to list
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setOpen((prev) => !prev);
            setQuery('');
          }
        }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left rounded-md border transition-colors ${
          disabled
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            : 'bg-white text-slate-800 border-slate-300 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]'
        }`}
      >
        <span className={`truncate ${!value ? 'text-slate-400' : 'text-slate-800'}`}>
          {value || placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="p-0.5 text-slate-400 hover:text-slate-600 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </button>

      {open && !disabled && (
        <div className="absolute z-40 mt-1 w-full bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden">
          <div className="p-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={allowCustom ? 'Search or type custom name...' : 'Search...'}
              className="w-full text-xs bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && !showCustomOption ? (
              <div className="px-3 py-2.5 text-xs text-slate-500">{emptyLabel}</div>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                    opt === value
                      ? 'bg-[#00897B]/10 text-[#00796B] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))
            )}
            {showCustomOption && (
              <button
                type="button"
                onClick={() => {
                  onChange(query.trim());
                  setOpen(false);
                  setQuery('');
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-[#00796B] bg-[#00897B]/10 hover:bg-[#00897B]/15 border-t border-slate-100 flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Use "{query.trim()}"</span>
              </button>
            )}
          </div>
          {allowCustom && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setManualMode(true);
              }}
              className="w-full px-3 py-2 text-[11px] font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border-t border-slate-200 text-left flex items-center justify-between"
            >
              <span>{customLabel}</span>
              <span className="text-[#00796B] font-semibold">Enter manually</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
