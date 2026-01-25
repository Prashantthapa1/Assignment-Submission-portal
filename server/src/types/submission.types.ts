export type SubmissionStatus = 'submitted' | 'late' | 'graded';
export type SubmissionSortFields = 'status' | 'attempt_number' | 'created_at' | 'submitted_at';

export interface Submission {
    id: string;
    assignment_id: string;
    student_id: string;
    attempt_number: number;

    file_url: string;
    file_public_id: string;
    file_size: number;
    file_name: string;

    content: string | null;
    status: SubmissionStatus;
    is_final: boolean;

    created_at: Date | string;
    modified_at?: Date | string | null;
};

export interface CreateSubmissionDTOO {
    content?: string;
};

export interface CreateSubmissionInput {
    assignment_id: string,
    student_id: string,
    file: Express.Multer.File,
    content?: string
};

export interface SubmissionFileInfo {
    file_url: string;
    file_public_id: string;
    file_size: number;
    file_name: string;
}

export interface SubmissionWithDetails extends Submission {
    student_name: string;
    student_email: string;
    assignment_title: string;
    assignment_due_date: string;
    assignment_max_score: string;
};

export interface SubmissionWithStudent extends Submission {
    student_name: string;
    student_email: string;
}

export interface SubmissionSummary {
    id: string;
    assignment_id: string;
    assignment_title: string;
    student_id: string;
    attempt_number: number;
    student_name: string;
    status: SubmissionStatus;
    submitted_at: Date | string;
    is_late: boolean;
    is_final: boolean;
};

export interface SubmissionFilters {
    assignment_id?: string;
    student_id?: string;
    status?: SubmissionStatus;
    is_final?: boolean;
    search?: string;
    page?: number;
    limit?: number;
    sort_by?: SubmissionSortFields;
    sort_order?: 'ASC' | 'DESC';
};

export interface StudentAttemptInfo {
    total_attempts: number;
    remaining_attempts: number;
    can_submit: boolean;
    submissions: Submission[];
    final_submission: Submission | null;
};

export interface AssignmentSubmissionStats {
    total_students: number;
    submitted_count: number;
    pending_count: number;
    late_count: number;
    graded_count: number;
    submission_rate: number;
};

