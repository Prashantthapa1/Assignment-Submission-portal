'use client';

import { useState, useEffect } from 'react';
import { getAssignmentStats } from '@/lib/api/assignments';

export default function AssignmentStats({ assignmentId, onStatsLoad }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getAssignmentStats(assignmentId);
                 // response.data (ApiResponse) -> data (stats)
                if (response?.data?.stats) {
                    setStats(response.data.stats);
                    if (onStatsLoad) {
                        onStatsLoad(response.data.stats);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch assignment stats", error);
            } finally {
                setLoading(false);
            }
        };

        if (assignmentId) {
            fetchStats();
        }
    }, [assignmentId]);

    if (loading) return <div className="animate-pulse h-24 bg-gray-100 rounded-lg mb-6"></div>;
    if (!stats) return null;

    const cards = [
        { label: 'Total Students', value: stats.total_students, color: 'bg-gray-100 text-gray-800' },
        { label: 'Submitted', value: stats.submitted_count, color: 'bg-blue-100 text-blue-800' },
        { label: 'Pending', value: stats.pending_count, color: 'bg-yellow-100 text-yellow-800' },
        { label: 'Graded', value: stats.graded_count, color: 'bg-green-100 text-green-800' },
        { label: 'Late', value: stats.late_count, color: 'bg-red-100 text-red-800' },
    ];

    return (
        <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Assignment Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {cards.map((card, index) => (
                    <div key={index} className={`${card.color} p-4 rounded-lg flex flex-col items-center justify-center text-center`}>
                        <span className="text-2xl font-bold">{card.value}</span>
                        <span className="text-xs font-medium uppercase tracking-wider mt-1">{card.label}</span>
                    </div>
                ))}
            </div>
            <div className="mt-2 text-right text-xs text-gray-500">
                Submission Rate: {stats.submission_rate}%
            </div>
        </div>
    );
}
