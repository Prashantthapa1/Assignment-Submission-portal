// --------- BASIC CHECKS ----------

// check if date in past 
export const isDateInPast = (date: Date | string): boolean => {
    return new Date(date) < new Date();
};

// check if date in the future
export const isDateInFuture = (date: Date | string): boolean => {
    return new Date(date) > new Date();
};

// check if assignment is overdue
export const isOverdue = (dueDate: Date | string): boolean => {
    return isDateInPast(dueDate);
};

// --------------- CALCULATIONS -------------------

// get days until date (negative if past)
export const getDaysUntil = (date: Date | string): number => {
    const target = new Date(date);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

// get hours until date (negative if past)
export const getHoursUntil = (date: Date | string): number => {
    const target = new Date(date);
    const now = new Date();
    const diffMs = target.getDate() - now.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60));
};

// format date for display (e.g., "January 15, 2024")
export const formatDate = (date: Date | string): string => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

// format date with time
export const formatDateTime = (date: Date | string): string => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
};

// format relative time (e.g 2 days ago)
export const formatRelativeTime = (date: Date | string): string => {
    const days = getDaysUntil(date);
    const hours = getHoursUntil(date);

    // future 
    if(days > 0) return `${days} day${days > 1 ? 's' : ''} left`;
    if(hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} left`;

    // past
    if (days < 0) return `${Math.abs(days)} day${Math.abs(days) > 1 ? 's' : ''} ago`;
    if (hours < 0) return `${Math.abs(hours)} hour${Math.abs(hours) > 1 ? 's' : ''} ago`;

    return 'Just now';
};

// ------------ DEADLINE STATUS -------------
export const getDeadlineStatus = (dueDate: Date | string): {
    label: string;
    color: 'red' | 'yellow' | 'green';
} => {
    const hours = getHoursUntil(dueDate);

    if(hours < 0) {
        return { label: 'Overdue', color: 'red' };
    }
    if(hours <= 24) {
        return { label: 'Due soon', color: 'yellow' };
    };
    return { label: 'On track', color: 'green' };
};