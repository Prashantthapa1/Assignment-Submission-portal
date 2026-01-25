'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/common/Button';
import { useTeacherDetails } from '@/hooks/useTeacherDetails';
import TeacherProfileCard from '@/components/teachers/TeacherProfileCard';
import TeacherStats from '@/components/teachers/TeacherStats';
import TeacherAssignmentsTable from '@/components/teachers/TeacherAssignmentsTable';

export default function TeacherDetailsPage({ params }) {
    const { id } = use(params);
    const router = useRouter();
    const { 
        teacher, 
        assignments, 
        loading, 
        error, 
        fetchTeacherDetails 
    } = useTeacherDetails();

    useEffect(() => {
        if (id) {
            fetchTeacherDetails(id);
        }
    }, [id, fetchTeacherDetails]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center p-8 text-red-500">
                {error}
                <div className="mt-4">
                    <Button onClick={() => router.back()} variant="secondary">
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    if (!teacher) return <div className="text-center p-8">Teacher not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <Button onClick={() => router.back()} variant="secondary" className="mb-4">
                 &larr; Back to Users
            </Button>
            
            <TeacherProfileCard teacher={teacher} />
            
            <TeacherStats assignments={assignments} />
            
            <TeacherAssignmentsTable assignments={assignments} />
        </div>
    );
}
