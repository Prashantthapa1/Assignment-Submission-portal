import React from 'react';
import StatsCard from './StatsCard';
import QuickLinks from './QuickLinks';
import { ROUTES } from '../../lib/utils/constants';

export default function StudentView({ stats, loading }) {
    const quickLinks = [
        { href: ROUTES.ASSIGNMENTS, label: 'Assignments', icon: '📝', color: 'purple' },
        { href: '/grades/my', label: 'My Grades', icon: '📊', color: 'green' },
        { href: '/profile', label: 'My Profile', icon: '👤', color: 'blue' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard 
                    title="Assignments" 
                    value={stats?.totalAssignments || 0} 
                    subtext="Available assignments" 
                    color="purple" 
                    loading={loading} 
                />
                <StatsCard 
                    title="Completed" 
                    value={stats?.completedAssignments || 0} 
                    subtext="Submitted work" 
                    color="green" 
                    loading={loading} 
                />
                <StatsCard 
                    title="Pending" 
                    value={stats?.pendingAssignments || 0} 
                    subtext="Due soon" 
                    color="yellow" 
                    loading={loading} 
                />
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-purple-900 mb-2">Student Dashboard</h3>
                <p className="text-purple-700 mb-4">
                    View your assignments, submit your work, and track your progress.
                </p>
                <div className="space-y-2">
                    <p className="text-sm text-purple-600">✓ View available assignments</p>
                    <p className="text-sm text-purple-600">✓ Submit your work</p>
                    <p className="text-sm text-purple-600">✓ Track grades and feedback</p>
                    <p className="text-sm text-purple-600">✓ Monitor deadlines</p>
                </div>
            </div>

            <QuickLinks links={quickLinks} />
        </div>
    );
}
