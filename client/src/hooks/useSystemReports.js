import { useState, useEffect } from 'react';
import { getUsers } from '@/lib/api/users';
import { getAssignments } from '@/lib/api/assignments';

export function useSystemReports() {
    const [loading, setLoading] = useState(true);
    const [userStats, setUserStats] = useState({ total: 0, admin: 0, teacher: 0, student: 0 });
    const [assignmentStats, setAssignmentStats] = useState({ total: 0, drafts: 0, published: 0, closed: 0 });
    const [recentUsers, setRecentUsers] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch basic data (using large limit to simulate full report)
                const [usersRes, assignmentsRes] = await Promise.allSettled([
                    getUsers({ limit: 100 }), 
                    getAssignments({ limit: 100 })
                ]);
                
                // Process Users
                if (usersRes.status === 'fulfilled' && usersRes.value?.data?.data) {
                    const users = usersRes.value.data.data;
                    setRecentUsers(users.slice(0, 5)); // Top 5 recent
                    setUserStats({
                        total: users.length,
                        admin: users.filter(u => u.role === 'admin').length,
                        teacher: users.filter(u => u.role === 'teacher').length,
                        student: users.filter(u => u.role === 'student').length,
                    });
                }

                // Process Assignments
                if (assignmentsRes.status === 'fulfilled' && assignmentsRes.value?.data?.assignments) {
                    const assignments = assignmentsRes.value.data.assignments;
                    setAssignmentStats({
                        total: assignments.length,
                        drafts: assignments.filter(a => a.status === 'draft').length,
                        published: assignments.filter(a => a.status === 'published').length,
                        closed: assignments.filter(a => a.status === 'closed').length,
                    });
                }

            } catch (error) {
                console.error("Error generating reports", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return {
        loading,
        userStats,
        assignmentStats,
        recentUsers
    };
}
