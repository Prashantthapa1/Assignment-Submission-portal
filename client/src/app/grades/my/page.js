'use client';

import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { USER_ROLES } from '@/lib/utils/constants';
import Button from '@/components/common/Button';
import { useMyGrades } from '@/hooks/useMyGrades';
import GradesListTable from '@/components/grades/GradesListTable';

function MyGradesContent() {
    const router = useRouter();
    const { grades, loading } = useMyGrades();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">My Grades</h1>
                <Button onClick={() => router.back()} variant="secondary">
                     Back
                </Button>
            </div>

            <GradesListTable grades={grades} />
        </div>
    );
}

export default function MyGradesPage() {
    return (
        <ProtectedRoute allowedRoles={[USER_ROLES.STUDENT]}>
            <MyGradesContent />
        </ProtectedRoute>
    );
}

