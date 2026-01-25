
export interface Grade {
    id: string;
    submission_id: string;
    graded_by: string;
    score: number;
    potential_score: number | null;
    feedback: string | null;
    graded_at: Date | string;
    created_at: Date | string;
    modified_at: Date | string;
};

export interface GradeWithDetails extends Grade {
    grader_name: string;
    grader_email: string;
    student_name: string;
    student_email: string;
    assignment_id: string;
    assignment_title: string;
    assignment_max_score: number;
    submission_status: string;
    is_late: boolean;
}

export interface CreateGradeDTO {
    score: number;
    potential_score?: number | null;
    feedback?: string | null;
}

export interface UpdateGradeDTO {
    score?: number;
    potential_score?: number;
    feedback?: string;
}