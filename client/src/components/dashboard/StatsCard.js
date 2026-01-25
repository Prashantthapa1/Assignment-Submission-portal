import React from 'react';

export default function StatsCard({ title, value, subtext, color = 'blue', loading = false }) {
    const borderColors = {
        blue: 'border-blue-500',
        green: 'border-green-500',
        purple: 'border-purple-500',
        yellow: 'border-yellow-500', 
        red: 'border-red-500'
    };

    return (
        <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${borderColors[color] || borderColors.blue}`}>
            <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2">
                {loading ? '...' : value}
            </p>
            {subtext && <p className="text-gray-600 text-xs mt-2">{subtext}</p>}
        </div>
    );
}
