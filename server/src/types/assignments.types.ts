export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type AssignmentSortField = 'title' | 'due_date' | 'created_at' | 'max_score' | 'status';

export interface Assignment {
  id: string;
  title: string;
  description: string | null;
  teacher_id: string;
  due_date: Date;
  max_score: number;
  status: AssignmentStatus;
  file_url: string | null;
  file_public_id: string | null;
  file_name: string | null;
  file_size: number | null;
  created_at: Date;
  modified_at: Date;
};

export interface AssignmentWithTeacher extends Assignment {
  teacher_name: string;
  teacher_email: string;
};

export interface AssignmentSummary {
  id: string;
  title: string;
  description: string | null;
  teacher_id: string;
  teacher_name: string;
  due_date: Date;
  max_score: number;
  status: AssignmentStatus;
  has_file: boolean;
  created_at: Date;
  is_overdue: boolean;
};

export interface AssignmentFileInfo {
  file_url: string;
  file_public_id: string;
  file_name: string;
  file_size: number;
};

export interface CreateAssignmentDTO {
  title: string;
  description?: string;
  due_date: Date | string;
  max_score?: number;
};

export interface UpdateAssignmentDTO {
    title?: string;
    description?: string;
    due_date?: Date;
    max_score?: string;
};


export interface UpdateAssignmentStatusDTO {
  status: AssignmentStatus;
};

export interface UpdateAssignmentFileDTO {
  file_url: string;
  file_public_id: string;
  file_name: string;
  file_size: number;
};

export interface AssignmentFilters {
  status?: AssignmentStatus;
  teacher_id?: string;
  search?: string;
  due_before?: Date | string;
  due_after?: Date | string;
  is_overdue?: boolean;
  page?: number;
  limit?: number;
  sort_by?: AssignmentSortField;
  sort_order?: 'ASC' | 'DESC';
};

export interface AssignmentResponse {
  assignment: AssignmentWithTeacher;
};

// export interface AssignmentListResponse {
//   assignments: AssignmentSummary[];
//   pagination: {
//     page: number
//   }
// }

// SERVICE LAYER
export interface CreateAssignmentInput {
  teacher_id: string;
  data: CreateAssignmentDTO;
  file?: Express.Multer.File;
};

export interface UpdateAssignmentInput {
  assignment_id: string;
  user_id: string;
  user_role: string;
  data: UpdateAssignmentDTO;
};

export interface UpdateAssignmentFileInput {
  assignment_id: string;
  user_id: string;
  user_role: string;
  file: Express.Multer.File;
};

export interface DeleteAssignmentInput {
  assignment_id: string;
  user_id: string;
  user_role: string;
};


// PERMISSION CHECKS

export interface AssignmentOwnershipCheck {
  assignment_id: string;
  user_id: string;
  user_role: string;
};

// STATISTICS (USEFUL IN DASHBOARD)
export interface TeacherAssignmentStats {
  total_assignments: number;
  draft_count: number;
  published_count: number;
  closed_count: number;
  overdue_count: number;
};

export interface StudentAssignmentStats {
  total_assigned: number;
  pending_count: number;
  submitted_count: number;
  graded_count: number;
  overdue_count: number;
};