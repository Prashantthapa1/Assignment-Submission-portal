import React from 'react';
import StatsCard from './StatsCard';
import QuickLinks from './QuickLinks';
import { ROUTES } from '../../lib/utils/constants';

export default function AdminView({ stats, loading }) {
    const quickLinks = [
        { href: ROUTES.USERS, label: 'Manage Users', icon: '👥', color: 'blue' },
        { href: ROUTES.ASSIGNMENTS, label: 'All Assignments', icon: '📚', color: 'green' },
        { href: ROUTES.REPORTS || '/reports', label: 'View Reports', icon: '📊', color: 'purple' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard 
                    title="Total Users" 
                    value={stats?.totalUsers || 0} 
                    subtext="Manage all users" 
                    color="blue" 
                    loading={loading} 
                />
                <StatsCard 
                    title="Total Assignments" 
                    value={stats?.totalAssignments || 0} 
                    subtext="Track all assignments" 
                    color="green" 
                    loading={loading} 
                />
                <StatsCard 
                    title="Submissions" 
                    value={stats?.totalSubmissions || 0} 
                    subtext="Monitor submissions" 
                    color="purple" 
                    loading={loading} 
                />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Admin Panel</h3>
                <p className="text-blue-700 mb-4">
                    As an administrator, you have full access to manage users, assignments, and submissions.
                </p>
                <div className="space-y-2">
                    <p className="text-sm text-blue-600">✓ User management</p>
                    <p className="text-sm text-blue-600">✓ Assignment oversight</p>
                    <p className="text-sm text-blue-600">✓ System configuration</p>
                    <p className="text-sm text-blue-600">✓ Analytics and reports</p>
                </div>
            </div>

            <QuickLinks links={quickLinks} />
        </div>
    );
}
