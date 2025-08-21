-- 使用BCrypt加密的安全用户数据
USE warehouse_management;

-- 清空现有用户
DELETE FROM sys_user;

-- 插入用户，密码都是 admin123 的BCrypt加密版本
-- 使用Spring Security BCrypt生成的密码哈希
INSERT INTO sys_user (username, password, nickname, email, status) VALUES 
('admin', '$2a$10$E.BOUviyYcRL2K7RlWBvxe0vsnP3H9OqbYsaMOHJrn/7CEZrwdbqC', '系统管理员', 'admin@warehouse.com', 'active'),
('user1', '$2a$10$E.BOUviyYcRL2K7RlWBvxe0vsnP3H9OqbYsaMOHJrn/7CEZrwdbqC', '操作员1', 'user1@warehouse.com', 'active'),
('user2', '$2a$10$E.BOUviyYcRL2K7RlWBvxe0vsnP3H9OqbYsaMOHJrn/7CEZrwdbqC', '操作员2', 'user2@warehouse.com', 'active');

-- 密码说明：
-- 原始密码: admin123
-- BCrypt加密后: $2a$10$E.BOUviyYcRL2K7RlWBvxe0vsnP3H9OqbYsaMOHJrn/7CEZrwdbqC