import React from 'react';
import { formatDate } from '../../lib/utils/helpers';

const StudentProfileCard = ({ student }) => {
    if (!student) return null;

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-3xl font-bold uppercase shadow-sm border-2 border-white ring-1 ring-blue-50">
                    {student.name ? student.name.charAt(0) : '?'}
                </div>
                <div className="text-center md:text-left">
                    <h1 className="text-2xl font-bold text-gray-900">{student.name}</h1>
                    <p className="text-gray-500">{student.email}</p>
                    <div className="mt-2 flex gap-2 justify-center md:justify-start">
                        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-semibold uppercase border border-blue-100">
                            {student.role}
                        </span>
                        <span className="bg-green-50 text-green-700 px-2 py-1 rounded-md text-xs font-semibold border border-green-100 flex items-center">
                            <span className="mr-1">📅</span> Joined {formatDate(student.created_at)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentProfileCard;
