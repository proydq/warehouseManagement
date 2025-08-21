-- 仓储管理系统基础数据初始化脚本（仅用户数据版本）
USE warehouse_management;

-- 初始化用户 (密码: admin123，已用BCrypt加密)
INSERT INTO sys_user (username, password, nickname, email, status) VALUES 
('admin', '$2a$10$N.ZQk9YQ7H1CH/Qyz.XEve2qpz7yJJGpYg1dq/2v6.MBY8Y8K5F1K', '系统管理员', 'admin@warehouse.com', 'active'),
('user1', '$2a$10$N.ZQk9YQ7H1CH/Qyz.XEve2qpz7yJJGpYg1dq/2v6.MBY8Y8K5F1K', '操作员1', 'user1@warehouse.com', 'active'),
('user2', '$2a$10$N.ZQk9YQ7H1CH/Qyz.XEve2qpz7yJJGpYg1dq/2v6.MBY8Y8K5F1K', '操作员2', 'user2@warehouse.com', 'active');