import React, { useEffect, useState } from 'react';
import SubmissionList from '@/components/assignments/SubmissionList';
import AssignmentStats from '@/components/assignments/AssignmentStats';
import StudentSubmissionView from '@/components/assignments/StudentSubmissionView';
import { useSubmitAssignment } from '@/hooks/useSubmitAssignment';
import { getAssignmentStats } from '@/lib/api/assignments'; 

const SubmissionSection = ({ assignmentId, isTeacher, isStudent, onStatsUpdate }) => {
    
    // For Teacher: Fetch Stats
    const [stats, setStats] = useState(null);
    useEffect(() => {
        if (isTeacher && assignmentId) {
            const fetchStats = async () => {
                try {
                    const res = await getAssignmentStats(assignmentId);
                    if (res?.data?.stats) {
                        setStats(res.data.stats);
                        if (onStatsUpdate) onStatsUpdate(res.data.stats);
                    }
                } catch (e) {
                    console.error("Failed to load stats", e);
                }
            };
            fetchStats();
        }
    }, [isTeacher, assignmentId, onStatsUpdate]);

    // For Student: Use logic hook
    const submissionLogic = useSubmitAssignment(assignmentId);

    if (isTeacher) {
        return (
            <>
                <AssignmentStats stats={stats} />
                <SubmissionList assignmentId={assignmentId} />
            </>
        );
    }

    if (isStudent) {
        return (
            <StudentSubmissionView 
                assignmentId={assignmentId}
                // Pass all the props that StudentSubmissionView expects from the hook
                {...submissionLogic} 
            />
        );
    }

    return null;
};

export default SubmissionSection;
