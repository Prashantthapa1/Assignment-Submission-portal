import React from 'react';
import Link from 'next/link';
import { ROUTES } from '@/lib/utils/constants';

const LandingPage = () => {
    return (
        <div className="container mx-auto px-4">
            <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
                <div className="max-w-2xl">
                    <h1 className="text-5xl font-bold text-gray-900 mb-6">
                        Assignment Submission Portal
                    </h1>
                    <p className="text-xl text-gray-600 mb-8">
                        A comprehensive platform for managing assignments, submissions, and grading.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href={ROUTES.LOGIN}
                            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            Login
                        </Link>
                        <Link
                            href={ROUTES.REGISTER}
                            className="px-8 py-3 bg-white hover:bg-gray-50 text-blue-600 font-medium border-2 border-blue-600 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            Register
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
