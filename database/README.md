# 仓储管理系统数据库说明

## 数据库概述

本仓储管理系统使用 MySQL 8.0+ 作为数据库，包含完整的用户权限管理、仓库管理、物料管理、出入库管理、库存管理等功能模块。

## 目录结构

```
database/
├── scripts/                    # SQL脚本文件
│   ├── 01_create_tables.sql   # 创建数据库表结构
│   ├── 02_init_users_permissions.sql  # 用户权限初始数据
│   └── 03_init_basic_data.sql # 基础业务数据
├── init/                      # 初始化脚本
│   ├── setup.sql             # 数据库初始化脚本
│   └── reset.sql             # 数据库重置脚本
├── backup/                   # 数据库备份
├── docs/                     # 数据库文档
│   ├── table_structure.md    # 表结构说明
│   └── data_dictionary.md    # 数据字典
└── README.md                 # 本说明文件
```

## 快速开始

### 1. 环境要求

- MySQL 8.0 或更高版本
- 支持 UTF8MB4 字符集
- 建议内存至少 4GB

### 2. 创建数据库

#### 方式一：使用初始化脚本（推荐）

```bash
# 1. 登录MySQL
mysql -u root -p

# 2. 执行初始化脚本
source /path/to/database/init/setup.sql
```

#### 方式二：逐步执行

```bash
# 1. 创建表结构
mysql -u root -p < database/scripts/01_create_tables.sql

# 2. 初始化用户权限数据
mysql -u root -p < database/scripts/02_init_users_permissions.sql

# 3. 初始化基础业务数据
mysql -u root -p < database/scripts/03_init_basic_data.sql
```

### 3. 验证安装

```sql
-- 登录数据库
USE warehouse_management;

-- 检查表数量
SELECT COUNT(*) as table_count FROM information_schema.tables 
WHERE table_schema = 'warehouse_management';

-- 检查用户数据
SELECT username, nickname, status FROM sys_user;

-- 检查权限数据
SELECT COUNT(*) as permission_count FROM sys_permission;

-- 检查基础数据
SELECT warehouse_name, status FROM wms_warehouse;
```

## 数据库配置

### 1. 连接配置

```properties
# 数据库连接配置
spring.datasource.url=jdbc:mysql://localhost:3306/warehouse_management?useUnicode=true&characterEncoding=utf8mb4&useSSL=false&serverTimezone=Asia/Shanghai
spring.datasource.username=root
spring.datasource.password=your_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# 连接池配置
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.connection-timeout=20000
```

### 2. JPA配置

```properties
# JPA配置
spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.use_sql_comments=true
```

## 默认账户信息

系统预置了以下测试账户，所有密码都是 `123456`：

| 用户名 | 角色 | 权限范围 | 说明 |
|--------|------|----------|------|
| admin | 系统管理员 | 全部权限 | 系统最高权限用户 |
| manager | 仓库经理 | 业务管理权限 | 仓库业务管理者 |
| supervisor | 仓库主管 | 作业管理权限 | 仓库作业监督 |
| operator | 操作员 | 基础作业权限 | 日常操作人员 |
| quality | 质检员 | 质检权限 | 质量检验人员 |
| viewer | 查看员 | 只读权限 | 数据查看人员 |

⚠️ **安全提醒**：生产环境请务必修改默认密码！

## 核心数据表说明

### 用户权限模块

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| sys_user | 用户表 | username, password, nickname, email, phone |
| sys_role | 角色表 | role_code, role_name, description |
| sys_permission | 权限表 | permission_code, permission_name, permission_type |
| sys_user_role | 用户角色关联表 | user_id, role_id |
| sys_role_permission | 角色权限关联表 | role_id, permission_id |

### 仓库基础模块

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| wms_warehouse | 仓库表 | warehouse_code, warehouse_name, warehouse_type |
| wms_area | 库区表 | area_code, area_name, area_type |
| wms_location | 库位表 | location_code, location_name, location_type |
| wms_supplier | 供应商表 | supplier_code, supplier_name, supplier_type |

### 物料管理模块

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| wms_material_category | 物料分类表 | category_code, category_name, parent_id |
| wms_material | 物料主数据表 | material_code, material_name, specification |

### 入出库模块

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| wms_inbound_type | 入库类型表 | type_code, type_name, auto_approve |
| wms_inbound_order | 入库单主表 | order_no, inbound_type_id, status |
| wms_inbound_order_detail | 入库单明细表 | order_id, material_id, plan_quantity |
| wms_outbound_type | 出库类型表 | type_code, type_name, allocation_rule |
| wms_outbound_order | 出库单主表 | order_no, outbound_type_id, status |
| wms_outbound_order_detail | 出库单明细表 | order_id, material_id, plan_quantity |

### 库存管理模块

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| wms_inventory | 库存表 | warehouse_id, location_id, material_id, quantity |
| wms_inventory_transaction | 库存流水表 | transaction_no, transaction_type, quantity |
| wms_stock_count_plan | 盘点计划表 | plan_no, count_type, status |
| wms_stock_count_task | 盘点任务表 | plan_id, location_id, book_quantity |

### 系统日志模块

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| sys_operation_log | 操作日志表 | user_id, operation, method, status |
| sys_login_log | 登录日志表 | username, ip, login_time, status |

## 数据维护

### 1. 备份数据库

```bash
# 备份整个数据库
mysqldump -u root -p warehouse_management > backup/warehouse_management_$(date +%Y%m%d_%H%M%S).sql

# 仅备份结构
mysqldump -u root -p --no-data warehouse_management > backup/warehouse_management_structure.sql

# 仅备份数据
mysqldump -u root -p --no-create-info warehouse_management > backup/warehouse_management_data.sql
```

### 2. 恢复数据库

```bash
# 恢复完整数据库
mysql -u root -p warehouse_management < backup/warehouse_management_20241218_100000.sql
```

### 3. 重置数据库

如需重置数据库到初始状态：

```bash
mysql -u root -p < database/init/reset.sql
```

### 4. 清理日志数据

定期清理系统日志，避免日志表过大：

```sql
-- 清理30天前的操作日志
DELETE FROM sys_operation_log WHERE create_time < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- 清理90天前的登录日志
DELETE FROM sys_login_log WHERE login_time < DATE_SUB(NOW(), INTERVAL 90 DAY);
```

## 性能优化建议

### 1. 索引优化

- 所有外键都已添加索引
- 常用查询字段已添加索引
- 定期分析慢查询日志

### 2. 分区建议

对于大数据量表，建议按时间分区：

```sql
-- 对库存流水表按月分区
ALTER TABLE wms_inventory_transaction 
PARTITION BY RANGE (YEAR(create_time)*100 + MONTH(create_time))
(
    PARTITION p202401 VALUES LESS THAN (202402),
    PARTITION p202402 VALUES LESS THAN (202403),
    ...
    PARTITION pmax VALUES LESS THAN MAXVALUE
);
```

### 3. 配置优化

```ini
# my.cnf 配置建议
[mysqld]
innodb_buffer_pool_size = 2G
innodb_log_file_size = 512M
innodb_flush_log_at_trx_commit = 2
sync_binlog = 0
query_cache_size = 128M
tmp_table_size = 256M
max_heap_table_size = 256M
```

## 常见问题

### Q1: 字符编码问题
A: 确保数据库、表、字段都使用 utf8mb4 字符集

### Q2: 连接超时问题
A: 检查 wait_timeout 和 interactive_timeout 参数设置

### Q3: 权限问题
A: 确保数据库用户有足够的权限，建议使用独立的应用数据库用户

### Q4: 性能问题
A: 检查慢查询日志，优化查询语句，合理使用索引

## 联系支持

如有数据库相关问题，请联系系统管理员或查看详细文档。

---

**版本**: 1.0.0  
**最后更新**: 2024-12-18  
**维护人员**: 系统管理员