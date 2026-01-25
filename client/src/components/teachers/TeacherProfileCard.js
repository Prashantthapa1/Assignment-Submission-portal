import React from 'react';
import { formatDate } from '@/lib/utils/helpers'; // Assuming helpers exist or I'll just use inline date format if it fails previous check. Wait, I saw utils dir.

const TeacherProfileCard = ({ teacher }) => {
    if (!teacher) return null;

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="h-20 w-20 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-3xl font-bold uppercase shadow-sm border-2 border-white ring-1 ring-purple-50">
                    {teacher.name ? teacher.name.charAt(0) : '?'}
                </div>
                <div className="text-center md:text-left">
                    <h1 className="text-2xl font-bold text-gray-900">{teacher.name}</h1>
                    <p className="text-gray-500">{teacher.email}</p>
                    <div className="mt-2 flex gap-2 justify-center md:justify-start">
                        <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded-md text-xs font-semibold uppercase border border-purple-100">
                            {teacher.role}
                        </span>
                        <span className="bg-gray-50 text-gray-700 px-2 py-1 rounded-md text-xs font-semibold border border-gray-100 flex items-center">
                            Joined {new Date(teacher.created_at).toLocaleDateString()}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherProfileCard;
