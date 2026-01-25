import React from 'react';
import StatsCard from './StatsCard';
import QuickLinks from './QuickLinks';
import { ROUTES } from '../../lib/utils/constants';

export default function TeacherView({ stats, loading }) {
    const quickLinks = [
        { href: ROUTES.CREATE_ASSIGNMENT || '/assignments/create', label: 'Create Assignment', icon: '➕', color: 'green' },
        { href: ROUTES.ASSIGNMENTS, label: 'My Assignments', icon: '📋', color: 'blue' },
        { href: ROUTES.STUDENTS || '/students', label: 'View Students', icon: '🎓', color: 'yellow' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard 
                    title="My Assignments" 
                    value={stats?.totalAssignments || 0} 
                    subtext="Created assignments" 
                    color="green" 
                    loading={loading} 
                />
                <StatsCard 
                    title="Pending Reviews" 
                    value={stats?.pendingReviews || 0} 
                    subtext="Needs grading" 
                    color="yellow" 
                    loading={loading} 
                />
                <StatsCard 
                    title="Students" 
                    value={stats?.totalStudents || 0} 
                    subtext="Active students" 
                    color="blue" 
                    loading={loading} 
                />
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-900 mb-2">Teacher Dashboard</h3>
                <p className="text-green-700 mb-4">
                    Manage your assignments, review student submissions, and provide feedback.
                </p>
                <div className="space-y-2">
                    <p className="text-sm text-green-600">✓ Create and manage assignments</p>
                    <p className="text-sm text-green-600">✓ Review student submissions</p>
                    <p className="text-sm text-green-600">✓ Grade and provide feedback</p>
                    <p className="text-sm text-green-600">✓ View student progress</p>
                </div>
            </div>

            <QuickLinks links={quickLinks} />
        </div>
    );
}
