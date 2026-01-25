'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/common/Button';
import { useStudentDetails } from '@/hooks/useStudentDetails';
import StudentProfileCard from '@/components/students/StudentProfileCard';
import StudentStats from '@/components/students/StudentStats';
import StudentGradesTable from '@/components/students/StudentGradesTable';

export default function StudentDetailsPage({ params }) {
    const { id } = use(params);
    const router = useRouter();
    const { 
        student, 
        grades, 
        loading, 
        error 
    } = useStudentDetails(id);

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

    if (!student) return <div className="text-center p-8">Student not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <Button onClick={() => router.back()} variant="secondary" className="mb-4">
                 &larr; Back to Students
            </Button>
            
            <StudentProfileCard student={student} />
            
            <StudentStats grades={grades} />
            
            <StudentGradesTable grades={grades} />
        </div>
    );
}

