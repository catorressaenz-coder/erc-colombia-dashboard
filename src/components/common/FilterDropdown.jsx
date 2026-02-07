import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export function FilterDropdown({
  label,
  options,
  value,
  onChange,
  placeholder = 'Seleccionar...',
  multiple = false,
  className
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    if (multiple) {
      const newValue = Array.isArray(value) ? [...value] : [];
      const index = newValue.indexOf(option);
      if (index > -1) {
        newValue.splice(index, 1);
      } else {
        newValue.push(option);
      }
      onChange(newValue);
    } else {
      onChange(option);
      setIsOpen(false);
    }
  };

  const displayValue = multiple
    ? (Array.isArray(value) && value.length > 0 ? `${value.length} seleccionados` : placeholder)
    : (value || placeholder);

  const isSelected = (option) => {
    if (multiple) {
      return Array.isArray(value) && value.includes(option);
    }
    return value === option;
  };

  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-400 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 text-sm',
          'bg-[#16213e] border border-gray-600 rounded-lg',
          'text-white hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500',
          'transition-colors'
        )}
      >
        <span className={cn(
          value === placeholder || (multiple && (!Array.isArray(value) || value.length === 0))
            ? 'text-gray-400'
            : 'text-white'
        )}>
          {displayValue}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-gray-400 transition-transform',
            isOpen && 'transform rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#16213e] border border-gray-600 rounded-lg shadow-xl max-h-60 overflow-auto">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(option)}
              className={cn(
                'w-full flex items-center justify-between px-3 py-2 text-sm text-left',
                'hover:bg-[#1f3460] transition-colors',
                isSelected(option) ? 'text-blue-400' : 'text-white'
              )}
            >
              <span>{option}</span>
              {isSelected(option) && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MultiSelectDropdown({
  label,
  options,
  value = [],
  onChange,
  placeholder = 'Seleccionar...',
  className
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = (option) => {
    const newValue = [...value];
    const index = newValue.indexOf(option);
    if (index > -1) {
      newValue.splice(index, 1);
    } else {
      newValue.push(option);
    }
    onChange(newValue);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange([]);
  };

  return (
    <div className={cn('relative', className)} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-400 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 text-sm',
          'bg-[#16213e] border border-gray-600 rounded-lg',
          'text-white hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500',
          'transition-colors'
        )}
      >
        <span className={value.length === 0 ? 'text-gray-400' : 'text-white'}>
          {value.length === 0 ? placeholder : `${value.length} seleccionados`}
        </span>
        <div className="flex items-center gap-1">
          {value.length > 0 && (
            <X
              className="w-4 h-4 text-gray-400 hover:text-white"
              onClick={handleClear}
            />
          )}
          <ChevronDown
            className={cn(
              'w-4 h-4 text-gray-400 transition-transform',
              isOpen && 'transform rotate-180'
            )}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#16213e] border border-gray-600 rounded-lg shadow-xl max-h-60 overflow-auto">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleToggle(option)}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                'hover:bg-[#1f3460] transition-colors text-white'
              )}
            >
              <div className={cn(
                'w-4 h-4 rounded border flex items-center justify-center',
                value.includes(option)
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-gray-500'
              )}>
                {value.includes(option) && <Check className="w-3 h-3 text-white" />}
              </div>
              <span>{option}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;
