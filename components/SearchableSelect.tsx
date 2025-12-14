import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

interface SearchableSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({ 
  options, 
  value, 
  onChange, 
  label,
  placeholder = "Search..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(option => 
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-left flex items-center justify-between focus:ring-2 focus:ring-blue-500 focus:outline-none hover:bg-slate-100 transition-colors"
      >
        <span className="truncate block pr-2">
            {value === 'All' ? label : value}
        </span>
        <ChevronDown size={16} className="text-slate-500 flex-shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="p-2 border-b border-slate-100 bg-white">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                placeholder={placeholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          
          <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
             <button
                type="button"
                className={`w-full px-4 py-2 text-sm text-left flex items-center justify-between hover:bg-slate-50 transition-colors ${value === 'All' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}
                onClick={() => {
                  onChange('All');
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                <span>{label}</span>
                {value === 'All' && <Check size={14} />}
              </button>

             {filteredOptions.length === 0 && (
                <div className="px-4 py-3 text-sm text-slate-400 text-center italic">No results found</div>
             )}

             {filteredOptions.map((option) => (
               <button
                 type="button"
                 key={option}
                 className={`w-full px-4 py-2 text-sm text-left flex items-center justify-between hover:bg-slate-50 transition-colors ${value === option ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}
                 onClick={() => {
                   onChange(option);
                   setIsOpen(false);
                   setSearchTerm('');
                 }}
               >
                 <span className="truncate">{option}</span>
                 {value === option && <Check size={14} />}
               </button>
             ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;