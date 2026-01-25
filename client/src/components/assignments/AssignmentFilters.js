import React from 'react';
import Button from '../common/Button';

const AssignmentFilters = ({ filters, onFilterChange, onClearFilters, isStudent }) => {
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        onFilterChange(name, type === 'checkbox' ? checked : value);
    };

    const getSortOrderOptions = () => {
        const sortBy = filters.sort_by || 'created_at';
        
        switch (sortBy) {
            case 'title':
            case 'status':
                return {
                    asc: 'A - Z',
                    desc: 'Z - A'
                };
            case 'max_score':
                return {
                    asc: 'Low to High',
                    desc: 'High to Low'
                };
            case 'due_date':
                 return {
                    asc: 'Earliest First',
                    desc: 'Latest First'
                };
            case 'created_at':
            default:
                return {
                    asc: 'Oldest First',
                    desc: 'Newest First'
                };
        }
    };

    const orderOptions = getSortOrderOptions();

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Search */}
                <div className="col-span-1 md:col-span-2">
                    <label className="block text-sm font-medium text-gray-900 mb-1">Search</label>
                    <input
                        type="text"
                        name="search"
                        value={filters.search || ''}
                        onChange={handleChange}
                        placeholder="Search by title..."
                        className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    />
                </div>

                {/* Status - Teacher Only */}
                {!isStudent && (
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">Status</label>
                        <select
                            name="status"
                            value={filters.status || ''}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                        >
                            <option value="">All Statuses</option>
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                )}
                
                {/* Due Date Range */}
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">Due After</label>
                    <input
                         type="datetime-local"
                         name="due_after"
                         value={filters.due_after || ''}
                         onChange={handleChange}
                         className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">Due Before</label>
                     <input
                         type="datetime-local"
                         name="due_before"
                         value={filters.due_before || ''}
                         onChange={handleChange}
                         className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    />
                </div>

                {/* Sort By */}
                <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">Sort By</label>
                    <select
                        name="sort_by"
                        value={filters.sort_by || 'created_at'}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    >
                        <option value="created_at">Date Created</option>
                        <option value="due_date">Due Date</option>
                        <option value="title">Title</option>
                        <option value="max_score">Max Score</option>
                        {!isStudent && <option value="status">Status</option>}
                    </select>
                </div>

                 {/* Sort Order */}
                 <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">Order</label>
                    <select
                        name="sort_order"
                        value={filters.sort_order || 'DESC'}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    >
                        <option value="DESC">{orderOptions.desc}</option>
                        <option value="ASC">{orderOptions.asc}</option>
                    </select>
                </div>

                <div className="flex items-center gap-4 h-10 md:pt-6">
                     <label className="inline-flex items-center cursor-pointer select-none">
                        <input
                            type="checkbox"
                            name="is_overdue"
                            checked={filters.is_overdue || false}
                            onChange={handleChange}
                            className="form-checkbox h-5 w-5 text-blue-600 border-gray-400 rounded focus:ring-blue-500"
                        />
                        <span className="ml-2 text-gray-900">Show Overdue Only</span>
                    </label>

                    <Button onClick={onClearFilters} variant="danger" size="sm">
                        Clear all filters
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default AssignmentFilters;
