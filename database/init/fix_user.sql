-- 修复用户密码为明文
USE warehouse_management;

-- 更新admin用户的密码为明文
UPDATE sys_user SET password = 'admin123' WHERE username = 'admin';

-- 或者完全重建
DELETE FROM sys_user;
INSERT INTO sys_user (username, password, nickname, email, status) VALUES 
('admin', 'admin123', '系统管理员', 'admin@warehouse.com', 'active'),
('user1', 'admin123', '操作员1', 'user1@warehouse.com', 'active'),
('user2', 'admin123', '操作员2', 'user2@warehouse.com', 'active');