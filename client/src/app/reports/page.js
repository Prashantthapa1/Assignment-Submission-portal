'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/common/Button';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import Loading from '@/components/common/Loading';
import { USER_ROLES } from '@/lib/utils/constants';
import { useSystemReports } from '@/hooks/useSystemReports';
import StatCard from '@/components/reports/StatCard';
import AssignmentDistribution from '@/components/reports/AssignmentDistribution';
import RecentUsersList from '@/components/reports/RecentUsersList';

function ReportsContent() {
    const router = useRouter();
    const { loading, userStats, assignmentStats, recentUsers } = useSystemReports();

    if (loading) return <Loading />;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">System Reports</h1>
                <Button onClick={() => router.back()} variant="secondary">
                     Back to Dashboard
                </Button>
            </div>

            {/* Platform Overview */}
            <div className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Platform Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <StatCard 
                        title="Total Users" 
                        value={userStats.total} 
                        color="border-blue-500" 
                    />
                     <StatCard 
                        title="Students" 
                        value={userStats.student} 
                        subtext={`${userStats.total ? ((userStats.student / userStats.total) * 100).toFixed(0) : 0}% of users`}
                        color="border-purple-500" 
                    />
                    <StatCard 
                        title="Teachers" 
                        value={userStats.teacher} 
                        subtext={`${userStats.total ? ((userStats.teacher / userStats.total) * 100).toFixed(0) : 0}% of users`}
                        color="border-green-500" 
                    />
                    <StatCard 
                        title="Assignments" 
                        value={assignmentStats.total} 
                        subtext={`${assignmentStats.published} Active`}
                        color="border-indigo-500" 
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AssignmentDistribution stats={assignmentStats} />
                <RecentUsersList users={recentUsers} />
            </div>
        </div>
    );
}

export default function ReportsPage() {
    return (
        <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
            <ReportsContent />
        </ProtectedRoute>
    );
}
