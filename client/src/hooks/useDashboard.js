import { useState, useEffect } from 'react';
import { getDashboardStats } from '../lib/api/dashboard';
import { useAuth } from './useAuth';

/**
 * useDashboard Hook
 * Manages fetching dashboard statistics.
 */
export const useDashboard = () => {
    const { isAuthenticated } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            if (!isAuthenticated) return;
            
            try {
                setLoading(true);
                const response = await getDashboardStats();
                if (response.data && response.success) {
                    setStats(response.data);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [isAuthenticated]);

    return { stats, loading, error };
};
