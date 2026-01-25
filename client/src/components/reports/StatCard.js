import React from 'react';

const StatCard = ({ title, value, subtext, color }) => (
    <div className={`bg-white p-6 rounded-lg shadow-sm border-l-4 ${color}`}>
        <h3 className="text-gray-500 text-sm font-medium uppercase">{title}</h3>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        {subtext && <p className="text-gray-500 text-sm mt-1">{subtext}</p>}
    </div>
);

export default StatCard;
