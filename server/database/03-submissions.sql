CREATE TABLE submissions (
    id VARCHAR(36) PRIMARY KEY,
    assignment_id VARCHAR(36) NOT NULL,
    student_id VARCHAR(36) NOT NULL,
    attempt_number INT NOT NULL DEFAULT 1,
    
    -- File info (Cloudinary)
    file_url VARCHAR(500) NOT NULL,
    file_public_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    
    -- Optional text content
    content TEXT NULL,
    
    -- Status tracking
    status ENUM('submitted', 'late', 'graded') DEFAULT 'submitted',
    is_final BOOLEAN DEFAULT TRUE,

    grace_period_days INT DEFAULT 7,
    
    -- Timestamps
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Constraints
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_submission_attempt (assignment_id, student_id, attempt_number),
    CONSTRAINT chk_max_attempts CHECK (attempt_number <= 3)
);

CREATE INDEX idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX idx_submissions_student ON submissions(student_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_final ON submissions(assignment_id, student_id, is_final);
CREATE INDEX idx_submissions_attempt ON submissions(assignment_id, student_id, attempt_number);