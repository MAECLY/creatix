'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocale } from 'next-intl';
import type { Country } from '@/types/revenue';

interface CountrySelectProps {
  value: string;
  onChange: (code: string) => void;
  countries: Country[];
}

export function CountrySelect({ value, onChange, countries }: CountrySelectProps) {
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Get selected country
  const selectedCountry = countries.find((c) => c.code === value);

  // Filter countries based on search query
  const filteredCountries = countries.filter((country) => {
    const name = locale === 'es' ? country.nameEs : country.name;
    const query = searchQuery.toLowerCase();
    return (
      name.toLowerCase().includes(query) ||
      country.code.toLowerCase().includes(query)
    );
  });

  // Get display name for a country
  const getDisplayName = (country: Country) => {
    const name = locale === 'es' ? country.nameEs : country.name;
    return `${name} ($${country.cpmRange.min}-$${country.cpmRange.max} CPM)`;
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle search query change - reset highlighted index
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setHighlightedIndex(0);
  };

  // Scroll highlighted item into view
  useEffect(() => {
    if (isOpen && listRef.current) {
      const highlightedItem = listRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedItem) {
        highlightedItem.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
          e.preventDefault();
          setIsOpen(true);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev < filteredCountries.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCountries[highlightedIndex]) {
            onChange(filteredCountries[highlightedIndex].code);
            setIsOpen(false);
            setSearchQuery('');
          }
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          setSearchQuery('');
          break;
      }
    },
    [isOpen, filteredCountries, highlightedIndex, onChange]
  );

  // Handle option selection
  const handleSelect = (countryCode: string) => {
    onChange(countryCode);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Input trigger */}
      <div
        className={`w-full px-4 py-2.5 bg-zinc-800 border rounded-lg text-white cursor-pointer flex items-center justify-between transition-colors ${
          isOpen ? 'border-cyan-500 ring-1 ring-cyan-500' : 'border-zinc-700 hover:border-zinc-600'
        }`}
        onClick={() => {
          setIsOpen(true);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
      >
        <span className={selectedCountry ? 'text-white' : 'text-zinc-500'}>
          {selectedCountry ? getDisplayName(selectedCountry) : 'Select country...'}
        </span>
        <svg
          className={`w-5 h-5 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl overflow-hidden">
          {/* Search input */}
          <div className="p-2 border-b border-zinc-700">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                placeholder={locale === 'es' ? 'Buscar país...' : 'Search country...'}
                className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-md text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-cyan-500"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Options list */}
          <ul
            ref={listRef}
            className="max-h-60 overflow-y-auto"
            role="listbox"
          >
            {filteredCountries.length === 0 ? (
              <li className="px-4 py-3 text-zinc-500 text-sm text-center">
                {locale === 'es' ? 'No se encontraron países' : 'No countries found'}
              </li>
            ) : (
              filteredCountries.map((country, index) => (
                <li
                  key={country.code}
                  role="option"
                  aria-selected={country.code === value}
                  className={`px-4 py-2.5 cursor-pointer transition-colors flex items-center justify-between ${
                    index === highlightedIndex
                      ? 'bg-cyan-500/20 text-cyan-400'
                      : country.code === value
                      ? 'bg-zinc-700/50 text-white'
                      : 'text-zinc-300 hover:bg-zinc-700/50'
                  }`}
                  onClick={() => handleSelect(country.code)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <span className="text-sm">{getDisplayName(country)}</span>
                  {country.code === value && (
                    <svg
                      className="w-4 h-4 text-cyan-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
