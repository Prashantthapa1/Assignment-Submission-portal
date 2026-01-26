CREATE TABLE IF NOT EXISTS assignments (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    teacher_id VARCHAR(36) NOT NULL,
    due_date DATETIME NOT NULL,
    max_score INT DEFAULT 100,
    status ENUM('draft', 'published', 'closed') DEFAULT 'draft',
    grace_period_days INT DEFAULT 7,
    grades_published BOOLEAN DEFAULT FALSE,

    file_url VARCHAR(500) NULL,
    file_public_id VARCHAR(255) NULL,
    file_name VARCHAR(255) NULL,
    file_size INT NULL, 

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_grace_period CHECK (grace_period_days >= 1 AND grace_period_days <= 14),

    INDEX idx_assignments_teacher (teacher_id),
    INDEX idx_assignments_status (status),
    INDEX idx_assignments_due_date (due_date)
);
