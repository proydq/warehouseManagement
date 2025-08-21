-- 测试用户数据（临时使用明文密码测试）
USE warehouse_management;

-- 删除现有用户
DELETE FROM sys_user;

-- 插入测试用户，密码为明文 "admin123"
INSERT INTO sys_user (username, password, nickname, email, status) VALUES 
('admin', 'admin123', '系统管理员', 'admin@warehouse.com', 'active');