import React from 'react';
import Button from '@/components/common/Button';

const AssignmentHeader = ({ assignment, isTeacher, isEditing, onEdit }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'published': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-red-100 text-red-800';
            case 'draft': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b pb-4">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">
                        {isEditing ? 'Edit Assignment' : assignment.title}
                    </h1>
                    {!isEditing && (
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${getStatusColor(assignment.status)}`}>
                            {assignment.status}
                        </span>
                    )}
                </div>
                {!isEditing && (
                    <div className="text-sm text-gray-500 flex gap-4">
                        <span>Created: {new Date(assignment.created_at).toLocaleDateString()}</span>
                        {assignment.teacher_name && <span>By: {assignment.teacher_name}</span>}
                    </div>
                )}
            </div>
            
            {isTeacher && !isEditing && (
                <Button onClick={onEdit} variant="secondary" size="sm" className="mt-4 md:mt-0">
                    Edit Details
                </Button>
            )}
        </div>
    );
};

export default AssignmentHeader;
