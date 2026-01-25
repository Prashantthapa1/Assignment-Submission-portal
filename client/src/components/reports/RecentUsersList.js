import React from 'react';

const RecentUsersList = ({ users }) => {
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">Newest Users</h3>
            </div>
            <div className="divide-y divide-gray-200">
                {users.map(user => (
                    <div key={user.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold">
                                {user.name.charAt(0)}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                                <p className="text-xs text-gray-500">{user.email}</p>
                            </div>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full font-semibold
                            ${user.role === 'student' ? 'bg-purple-100 text-purple-800' : 
                              user.role === 'teacher' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                            {user.role}
                        </span>
                    </div>
                ))}
                {users.length === 0 && (
                    <div className="p-4 text-center text-gray-500 text-sm">No recent users found</div>
                )}
            </div>
        </div>
    );
};

export default RecentUsersList;
