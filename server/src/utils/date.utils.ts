export const isDateInFuture = (date: Date | string): boolean => {
    return new Date(date) > new Date();
}

export const isDateInPast = (date: Date | string): boolean => {
    return new Date(date) < new Date();
};

export const getHoursUntil = (date: Date | string): number => {
    const targetDate = new Date(date);
    const currentDate = new Date();
    const diff = targetDate.getTime() - currentDate.getTime();
    return Math.floor(diff / (60 * 60 * 1000));
}

export const getDaysUntil = (date: Date | string): number => {
    const targetDate = new Date(date);
    const currentDate = new Date();
    const diff = targetDate.getTime() - currentDate.getTime();
    return Math.floor(diff / (24 * 60 * 60 * 1000));
}

export const formatRelativeTime = (date: Date | string): string => {
    const days = getDaysUntil(date);
    const hours = getHoursUntil(date);

    if(days > 0) return `${days} day${days > 1 ? 's' : ''} left`;
    if(hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} left`;

    if(days < 0) return `${Math.abs(days)} day${Math.abs(days) > 1 ? 's' : ''} ago`;
    if(hours < 0) return `${Math.abs(hours)} hour${Math.abs(hours) > 1 ? 's' : ''} ago`;

    return "Just now";
};

export const calculateFinalDeadline = (dueDate: Date | string, gracePeriodDays: number): Date => {
  const due = new Date(dueDate);
  return new Date(due.getTime() + gracePeriodDays * 24 * 60 * 60 * 1000);
}


// export const isWithinGracePeriod = (dueDate: Date | string, gracePeriodDays: number): boolean => {
//   const now = new Date();
//   const due = new Date(dueDate);
//   const finalDeadline = calculateFinalDeadline(dueDate, gracePeriodDays);
  
//   return now > due && now <= finalDeadline;
// };

// export const shouldAutoClose = (dueDate: Date | string, gracePeriodDays: number): boolean => {
//   const finalDeadline = calculateFinalDeadline(dueDate, gracePeriodDays);
//   return new Date() > finalDeadline;
// };

// export const canSubmit = (dueDate: Date | string, gracePeriodDays: number): boolean => {
//   const finalDeadline = calculateFinalDeadline(dueDate, gracePeriodDays);
//   return new Date() <= finalDeadline;
// };

// export const getSubmissionStatus = (
//   dueDate: Date | string
// ): 'on_time' | 'late' | 'closed' => {
//   const now = new Date();
//   const due = new Date(dueDate);
  
//   if (now <= due) {
//     return 'on_time';
//   }
//   return 'late';
// };

export const getDeadlineInfo = (
due_date: Date | string,
graceful_periodDays: number,
): {
  isClosed: boolean, 
  isOverDue: boolean,
  isWithinGrace: boolean,
  canSubmit: boolean,
  daysUntilDue: number,
  daysUntilFinal: number,
  finalDeadline: Date | string
} => {
  const due = new Date(due_date);
  const now = new Date();
  const finalDeadline = calculateFinalDeadline(due_date, graceful_periodDays);

  const isClosed = now > finalDeadline;
  const isOverDue = now > due;
  const canSubmit = !isClosed;
  const isWithinGrace = isOverDue && !isClosed;

  return {
    isClosed,
    isOverDue: isOverDue,
    isWithinGrace: isWithinGrace,
    canSubmit: canSubmit,
    daysUntilDue: getDaysUntil(due),
    daysUntilFinal: getDaysUntil(finalDeadline),
    finalDeadline: finalDeadline
  };
};
