import React from 'react';
import Link from 'next/link';

export default function QuickLinks({ links }) {
    const colorClasses = {
        blue: { bg: 'bg-blue-50', hover: 'hover:bg-blue-100', text: 'text-blue-800' },
        green: { bg: 'bg-green-50', hover: 'hover:bg-green-100', text: 'text-green-800' },
        purple: { bg: 'bg-purple-50', hover: 'hover:bg-purple-100', text: 'text-purple-800' },
        yellow: { bg: 'bg-yellow-50', hover: 'hover:bg-yellow-100', text: 'text-yellow-800' },
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {links.map((link, index) => {
                    const colors = colorClasses[link.color] || colorClasses.blue;
                    return (
                        <Link 
                            key={index} 
                            href={link.href} 
                            className={`flex flex-col items-center justify-center p-6 ${colors.bg} rounded-lg ${colors.hover} transition-colors group`}
                        >
                            <span className="text-2xl mb-2 group-hover:scale-110 transition-transform">{link.icon}</span>
                            <span className={`font-medium ${colors.text}`}>{link.label}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
