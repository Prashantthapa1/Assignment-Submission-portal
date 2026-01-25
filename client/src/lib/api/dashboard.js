import { get } from './client';
import { API_ENDPOINTS } from '../utils/constants';

export const getDashboardStats = () => {
    return get(API_ENDPOINTS.DASHBOARD.STATS);
};
