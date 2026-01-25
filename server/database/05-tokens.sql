CREATE TABLE IF NOT EXISTS tokens (
      id VARCHAR(36) PRIMARY KEY NOT NULL,
      user_id VARCHAR(36) NOT NULL,
      token VARCHAR(255) NOT NULL,
      type ENUM('email_verification', 'password_reset') NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      
      -- Foreign Key: If user is deleted, delete their tokens
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      
      -- Indexes for speed
      INDEX idx_token (token),
      INDEX idx_user_id (user_id),
      INDEX idx_type (type),
      INDEX idx_expires_at (expires_at)
    );

ALTER TABLE users 
    ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE AFTER role,
    ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP NULL AFTER email_verified