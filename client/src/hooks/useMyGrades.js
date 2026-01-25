import { useState, useEffect } from 'react';
import { getMyGrades } from '@/lib/api/grades';

export function useMyGrades() {
    const [grades, setGrades] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGrades = async () => {
            try {
                const response = await getMyGrades();
                if (response?.data) {
                    setGrades(response.data);
                }
            } catch (error) {
                console.error("Failed to fetch grades", error);
            } finally {
                setLoading(false);
            }
        };

        fetchGrades();
    }, []);

    return { grades, loading };
}
