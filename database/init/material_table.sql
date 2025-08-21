-- 物料管理相关表
USE warehouse_management;

-- 物料表（简化版）
CREATE TABLE IF NOT EXISTS wms_material (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '物料ID',
    material_code VARCHAR(50) NOT NULL UNIQUE COMMENT '物料编码',
    material_name VARCHAR(100) NOT NULL COMMENT '物料名称',
    material_type VARCHAR(50) COMMENT '物料类型(原材料/半成品/成品)',
    specification VARCHAR(200) COMMENT '规格型号',
    unit VARCHAR(20) DEFAULT 'PCS' COMMENT '计量单位',
    brand VARCHAR(50) COMMENT '品牌',
    
    -- 库存相关
    min_stock DECIMAL(15,3) DEFAULT 0 COMMENT '最小库存',
    max_stock DECIMAL(15,3) DEFAULT 0 COMMENT '最大库存',
    current_stock DECIMAL(15,3) DEFAULT 0 COMMENT '当前库存',
    
    -- 价格信息
    purchase_price DECIMAL(15,2) DEFAULT 0 COMMENT '采购价',
    sale_price DECIMAL(15,2) DEFAULT 0 COMMENT '销售价',
    
    -- 状态和备注
    status VARCHAR(20) DEFAULT 'active' COMMENT '状态: active-启用 inactive-停用',
    remark VARCHAR(500) COMMENT '备注',
    
    -- 系统字段
    create_by VARCHAR(50) COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_by VARCHAR(50) COMMENT '更新人',
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted INT DEFAULT 0 COMMENT '是否删除(0-未删除,1-已删除)',
    
    INDEX idx_material_code (material_code),
    INDEX idx_material_name (material_name),
    INDEX idx_material_type (material_type),
    INDEX idx_status (status),
    INDEX idx_deleted (deleted)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COMMENT='物料表';

-- 插入测试数据
INSERT INTO wms_material (material_code, material_name, material_type, specification, unit, brand, min_stock, max_stock, current_stock, purchase_price, sale_price, status) VALUES 
('MAT001', '笔记本电脑', '成品', 'ThinkPad X1 Carbon', 'PCS', 'Lenovo', 10, 100, 50, 5000.00, 6500.00, 'active'),
('MAT002', 'A4打印纸', '耗材', '80g 500张/包', 'BOX', '得力', 20, 200, 150, 15.00, 25.00, 'active'),
('MAT003', '办公椅', '成品', '人体工学转椅', 'PCS', 'Herman Miller', 5, 50, 20, 800.00, 1200.00, 'active'),
('MAT004', '鼠标', '配件', '无线鼠标', 'PCS', '罗技', 30, 300, 200, 50.00, 89.00, 'active'),
('MAT005', '键盘', '配件', '机械键盘', 'PCS', 'Cherry', 20, 200, 80, 200.00, 350.00, 'active');