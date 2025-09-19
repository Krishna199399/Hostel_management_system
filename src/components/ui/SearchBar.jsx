import React, { useState, useRef, useEffect } from 'react';
import Icon from '../AppIcon';
import Input from './Input';
import Button from './Button';

const SearchBar = ({ 
  onSearch, 
  onFilterChange,
  placeholder = "Search students by name, ID, or room number...",
  filters = [],
  showAdvancedFilters = false,
  className = "",
  value,
  onChange
}) => {
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  // State for storing student data for autocomplete
  const [students, setStudents] = useState([]);

  // Determine if this is a controlled or uncontrolled component
  const isControlled = value !== undefined;
  const searchQuery = isControlled ? value : internalSearchQuery;

  // Fetch students data for autocomplete
  useEffect(() => {
    // TODO: Replace with actual API call to fetch students for autocomplete
    // Example API call:
    // const fetchStudents = async () => {
    //   try {
    //     const response = await fetch('/api/students/autocomplete');
    //     const data = await response.json();
    //     setStudents(data);
    //   } catch (error) {
    //     console.error('Error fetching students for autocomplete:', error);
    //   }
    // };
    // fetchStudents();
    
    // For now, set empty array until API is implemented
    setStudents([]);
  }, []);

  useEffect(() => {
    if (searchQuery.length > 1 && students.length > 0) {
      const filtered = students.filter(student =>
        student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.room?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, students]);

  const handleSearchChange = (e) => {
    const inputValue = e.target.value;
    
    // Update internal state if uncontrolled
    if (!isControlled) {
      setInternalSearchQuery(inputValue);
    }
    
    // Call onChange if provided (controlled mode)
    if (onChange) {
      onChange(inputValue);
    }
    
    // Trigger real-time search if onSearch is provided
    if (onSearch) {
      onSearch(inputValue, activeFilters);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (onSearch) {
      onSearch(searchQuery, activeFilters);
    }
  };

  const handleSuggestionClick = (student) => {
    const suggestionValue = `${student.name} (${student.id})`;
    
    // Update internal state if uncontrolled
    if (!isControlled) {
      setInternalSearchQuery(suggestionValue);
    }
    
    setShowSuggestions(false);
    
    // Call onChange if provided (controlled mode)
    if (onChange) {
      onChange(suggestionValue);
    }
    
    if (onSearch) {
      onSearch(suggestionValue, activeFilters);
    }
  };

  const handleFilterChange = (filterKey, value) => {
    const newFilters = { ...activeFilters, [filterKey]: value };
    setActiveFilters(newFilters);
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  const clearFilters = () => {
    setActiveFilters({});
    if (onFilterChange) {
      onFilterChange({});
    }
  };

  const clearSearch = () => {
    // Update internal state if uncontrolled
    if (!isControlled) {
      setInternalSearchQuery('');
    }
    
    setShowSuggestions(false);
    
    // Call onChange if provided (controlled mode)
    if (onChange) {
      onChange('');
    }
    
    if (onSearch) {
      onSearch('', activeFilters);
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Main Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <div className="relative">
          <Icon 
            name="Search" 
            size={20} 
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={placeholder}
            className="w-full pl-10 pr-20 py-3 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-smooth"
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-1 hover:bg-muted rounded transition-smooth"
              >
                <Icon name="X" size={16} className="text-muted-foreground" />
              </button>
            )}
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              iconName="Search"
              iconSize={16}
            >
              Search
            </Button>
          </div>
        </div>

        {/* Search Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-elevation-2 z-1010">
            <div className="py-2">
              {suggestions.map((student) => (
                <button
                  key={student.id}
                  onClick={() => handleSuggestionClick(student)}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-muted transition-smooth text-left"
                >
                  <div>
                    <div className="text-sm font-medium text-popover-foreground">{student.name}</div>
                    <div className="text-xs text-muted-foreground">ID: {student.id}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">Room {student.room}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </form>

      {/* Advanced Filters Toggle */}
      {showAdvancedFilters && (
        <div className="mt-3 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
            iconName={isAdvancedOpen ? "ChevronUp" : "ChevronDown"}
            iconPosition="right"
            iconSize={16}
          >
            Advanced Filters
          </Button>
          
          {Object.keys(activeFilters).length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              iconName="X"
              iconSize={14}
            >
              Clear Filters
            </Button>
          )}
        </div>
      )}

      {/* Advanced Filters Panel */}
      {isAdvancedOpen && showAdvancedFilters && (
        <div className="mt-4 p-4 bg-muted/50 border border-border rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filters.map((filter) => (
              <div key={filter.key}>
                <Input
                  label={filter.label}
                  type={filter.type || 'text'}
                  placeholder={filter.placeholder}
                  value={activeFilters[filter.key] || ''}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  className="mb-0"
                />
              </div>
            ))}
          </div>
          
          <div className="mt-4 flex justify-end space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAdvancedOpen(false)}
            >
              Close
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => onSearch && onSearch(searchQuery, activeFilters)}
            >
              Apply Filters
            </Button>
          </div>
        </div>
      )}

      {/* Click outside to close suggestions */}
      {showSuggestions && (
        <div 
          className="fixed inset-0 z-999"
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
};

export default SearchBar;