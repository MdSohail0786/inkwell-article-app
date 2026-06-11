'use client';

import { useState, useCallback, useRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

/**
 * SearchBar with debounced input.
 * Calls onSearch after user stops typing for 500ms.
 */
export default function SearchBar({ onSearch, placeholder = 'Search articles...', isLoading = false }) {
  const [value, setValue] = useState('');
  const debounceRef = useRef(null);

  const handleChange = useCallback(
    (e) => {
      const q = e.target.value;
      setValue(q);

      // Debounce: wait 500ms after last keystroke
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onSearch(q.trim());
      }, 500);
    },
    [onSearch]
  );

  const handleClear = () => {
    setValue('');
    clearTimeout(debounceRef.current);
    onSearch('');
  };

  return (
    <div className="relative">
      {/* Search icon or spinner */}
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none">
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
        ) : (
          <Search className="w-4 h-4" />
        )}
      </div>

      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="input pl-10 pr-10"
        aria-label="Search"
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300 transition-colors"
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
