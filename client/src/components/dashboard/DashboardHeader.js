import React from 'react';

export default function DashboardHeader({ user, roleLabel }) {
    return (
        <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">
                Welcome back, <span className="font-semibold">{user?.name}</span>! ({roleLabel})
            </p>
        </div>
    );
}
