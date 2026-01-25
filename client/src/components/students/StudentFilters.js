import React from 'react';
import Input from '../common/Input';
import Button from '../common/Button';

const StudentFilters = ({ filters, onFilterChange, onSearch, loading }) => {
    const handleSearchCheck = (e) => {
        // Allow search on Enter key
        if (e.key === 'Enter') {
            onSearch();
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-grow">
                    <Input
                        label="Search Students"
                        name="search"
                        value={filters.search}
                        onChange={(e) => onFilterChange('search', e.target.value)}
                        onKeyPress={handleSearchCheck}
                        placeholder="Search by name or email..."
                    />
                </div>
                
                <div className="w-full md:w-48">
                    <label className="block text-sm font-medium text-gray-900 mb-1">Sort By</label>
                    <select
                        className="w-full rounded-md border-gray-400 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        value={filters.sortBy}
                        onChange={(e) => onFilterChange('sortBy', e.target.value)}
                    >
                        <option value="created_at">Date Joined</option>
                        <option value="name">Name</option>
                        <option value="email">Email</option>
                    </select>
                </div>
                
                <div className="w-full md:w-48">
                    <label className="block text-sm font-medium text-gray-900 mb-1">Order</label>
                    <select
                        className="w-full rounded-md border-gray-400 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        value={filters.sortOrder}
                        onChange={(e) => onFilterChange('sortOrder', e.target.value)}
                    >
                        <option value="DESC">Newest First</option>
                        <option value="ASC">Oldest First</option>
                    </select>
                </div>

                <div className="pb-1">
                    <Button 
                        onClick={onSearch} 
                        isLoading={loading}
                        variant="primary"
                    >
                        Search
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default StudentFilters;
