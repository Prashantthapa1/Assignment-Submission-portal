import React from 'react';

const AssignmentDistribution = ({ stats }) => {
    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Assignment Distribution</h3>
            <div className="space-y-4">
                <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                        <div><span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-green-600 bg-green-200">Published</span></div>
                        <div className="text-right"><span className="text-xs font-semibold inline-block text-green-600">{stats.published}</span></div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-green-100">
                        <div style={{ width: `${stats.total > 0 ? (stats.published / stats.total) * 100 : 0}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-green-500"></div>
                    </div>
                </div>

                <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                        <div><span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-red-600 bg-red-200">Closed</span></div>
                        <div className="text-right"><span className="text-xs font-semibold inline-block text-red-600">{stats.closed}</span></div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-red-100">
                        <div style={{ width: `${stats.total > 0 ? (stats.closed / stats.total) * 100 : 0}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-red-500"></div>
                    </div>
                </div>

                 <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                        <div><span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-yellow-600 bg-yellow-200">Drafts</span></div>
                        <div className="text-right"><span className="text-xs font-semibold inline-block text-yellow-600">{stats.drafts}</span></div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-yellow-100">
                        <div style={{ width: `${stats.total > 0 ? (stats.drafts / stats.total) * 100 : 0}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-yellow-500"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssignmentDistribution;
