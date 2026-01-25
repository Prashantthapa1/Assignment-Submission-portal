
 -- Assignments table
CREATE TABLE assignments (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    teacher_id VARCHAR(36) NOT NULL,
    due_date DATETIME NOT NULL,
    max_score INT DEFAULT 100,
    status ENUM('draft', 'published', 'closed') DEFAULT 'draft',
    grace_period_days INT DEFAULT 7,

    file_url VARCHAR(500) NULL,         -- cloudinary url
    file_public_id VARCHAR(255) NULL,   -- for deleting from cloudinary
    file_name VARCHAR(255) NULL,        -- Original filename
    file_size INT NULL,                 -- Size in bytes

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
    CONSTRAINT chk_grace_period CHECK (grace_period_days >= 1 AND grace_period_days <= 14)
);

CREATE INDEX idx_assignments_teacher ON assignments(teacher_id);
CREATE INDEX idx_assignments_status ON assignments(status);
CREATE INDEX idx_assignments_due_date ON assignments(due_date);

ALTER TABLE assignments 
    ADD COLUMN IF NOT EXISTS grades_published BOOLEAN DEFAULT FALSE