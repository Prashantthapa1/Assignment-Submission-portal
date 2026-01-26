-- 1. Example: Insert a new Admin
-- Use INSERT IGNORE to prevent error if it exists
INSERT IGNORE INTO users (id, name, email, password, role, is_verified) VALUES 
('admin-manual-1', 'Super Admin', 'your-email@example.com', '$2b$12$CLdcpyyh.rTeiSUKT9u76eiCjRUo5qJBfDF/wVQq914mZkqzWoAaS', 'admin', TRUE);

-- 2. Verify ALL users (sets is_verified = 1 for everyone)
UPDATE users SET is_verified = 1, email_verified = 1, email_verified_at = NOW() WHERE is_verified = 0;

-- 3. Delete specific user by email
-- DELETE FROM users WHERE email = 'wrong-email@example.com';

-- 4. See all users
SELECT id, name, email, role, is_verified FROM users;
