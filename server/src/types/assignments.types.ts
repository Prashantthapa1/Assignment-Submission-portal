export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type AssignmentSortField = 'title' | 'due_date' | 'created_at' | 'max_score' | 'status';

// export type Assignment
export interface Assignment{
    id: string;
    title: string;
    description: string | null;
    max_score: number;
    created_at: Date | string;
    modified_at: Date | string;
    due_date: Date | string;
    grace_period_days: number;
    status: AssignmentStatus;
    teacher_id: string;
    grades_published: boolean;

    file_url: string | null;
    file_public_id: string | null;
    file_name: string | null;
    file_size: string | null;
};

export interface AssignmentWithTeacher extends Assignment {
    teacher_name: string;
    teacher_email: string;
};

export interface AssignmentSummary {
    id: string;
    title: string;
    description: string | null;
    max_score: number;
    status: AssignmentStatus;
    teacher_id: string;
    teacher_name: string;
    grades_published: boolean;
    has_file: boolean;
    due_date: Date;
    is_overdue: boolean;
    created_at: string;
    modified_at: string;
}

export interface AssignmentFilters {
    status?: AssignmentStatus,
    teacher_id?: string;
    due_before?: Date;
    due_after?: Date;
    search?: string;
    is_overdue?: boolean;
    page?: number;
    limit?: number;
    sort_by?: AssignmentSortField;
    sort_order?: 'ASC' | 'DESC';
}

export interface CreateAssignmentDTO {
    title: string;
    description: string | null;
    max_score: number; 
    due_date: Date | string;
    grace_period_days: number;
};

export interface UploadFileDTO {
    file_url: string;
    file_public_id: string;
    file_name: string;
    file_size: number;
};

export interface AssignmentFileInfo {
    file_url: string;
    file_public_id: string;
    file_name: string;
    file_size: number;    
}

export interface UpdateAsssignmentDTO {
    title?: string;
    description?: string;
    max_sore?: number;
    due_date?: Date | string
    grace_period_days?: number;
};

export interface TeacherStats {
    total: number;
    draft: number;
    published: number;
    closed: number;
    submissions?: number;
};

export interface AssignmentDeadlines {
  due_date: Date;
  grace_period_days: number;
  final_deadline: Date;        // due_date + grace_period_days
  is_overdue: boolean;         // past due_date
  is_closed: boolean;          // past final_deadline
  days_until_due: number;
  days_until_final: number;
}
