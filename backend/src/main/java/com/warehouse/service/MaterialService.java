package com.warehouse.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.warehouse.entity.Material;
import com.warehouse.mapper.MaterialMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

/**
 * 物料服务类
 */
@Service
public class MaterialService {

    @Autowired
    private MaterialMapper materialMapper;

    /**
     * 新增物料
     */
    public boolean save(Material material) {
        // 检查物料编码是否重复
        Material existMaterial = materialMapper.selectByMaterialCode(material.getMaterialCode());
        if (existMaterial != null) {
            throw new RuntimeException("物料编码已存在: " + material.getMaterialCode());
        }

        // 设置默认值
        if (material.getStatus() == null) {
            material.setStatus("active");
        }
        if (material.getUnit() == null) {
            material.setUnit("PCS");
        }
        if (material.getMinStock() == null) {
            material.setMinStock(BigDecimal.ZERO);
        }
        if (material.getMaxStock() == null) {
            material.setMaxStock(BigDecimal.ZERO);
        }
        if (material.getCurrentStock() == null) {
            material.setCurrentStock(BigDecimal.ZERO);
        }

        // 生成条码（基于物料编码）
        if (material.getBarcode() == null || material.getBarcode().isEmpty()) {
            material.setBarcode(generateBarcode(material.getMaterialCode()));
        }

        material.setCreateTime(new Date());
        return materialMapper.insert(material) > 0;
    }

    /**
     * 更新物料
     */
    public boolean update(Material material) {
        Material existMaterial = materialMapper.selectById(material.getId());
        if (existMaterial == null) {
            throw new RuntimeException("物料不存在");
        }

        // 如果修改了物料编码，检查新编码是否重复
        if (!existMaterial.getMaterialCode().equals(material.getMaterialCode())) {
            Material duplicateMaterial = materialMapper.selectByMaterialCode(material.getMaterialCode());
            if (duplicateMaterial != null) {
                throw new RuntimeException("物料编码已存在: " + material.getMaterialCode());
            }
        }

        material.setUpdateTime(new Date());
        return materialMapper.updateById(material) > 0;
    }

    /**
     * 删除物料（逻辑删除）
     */
    public boolean delete(Long id) {
        Material material = materialMapper.selectById(id);
        if (material == null) {
            throw new RuntimeException("物料不存在");
        }

        // 检查是否有库存，有库存不允许删除
        if (material.getCurrentStock().compareTo(BigDecimal.ZERO) > 0) {
            throw new RuntimeException("物料还有库存，不能删除");
        }

        return materialMapper.deleteById(id) > 0;
    }

    /**
     * 根据ID查询物料
     */
    public Material getById(Long id) {
        return materialMapper.selectById(id);
    }

    /**
     * 根据物料编码查询物料
     */
    public Material getByMaterialCode(String materialCode) {
        return materialMapper.selectByMaterialCode(materialCode);
    }

    /**
     * 分页查询物料
     */
    public IPage<Material> page(int current, int size, String materialName, String materialType, String status) {
        Page<Material> page = new Page<>(current, size);
        QueryWrapper<Material> wrapper = new QueryWrapper<>();
        
        // 先查询总条数确保分页正确
        wrapper.eq("deleted", 0);
        
        if (StringUtils.hasText(materialName)) {
            wrapper.like("material_name", materialName);
        }
        if (StringUtils.hasText(materialType)) {
            wrapper.eq("material_type", materialType);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq("status", status);
        }
        
        // 先查询总数
        Long total = materialMapper.selectCount(wrapper);
        
        wrapper.orderByDesc("create_time");
        IPage<Material> result = materialMapper.selectPage(page, wrapper);
        
        // 手动设置总数
        result.setTotal(total);
        if (total > 0) {
            result.setPages((total + size - 1) / size);
        }
        
        return result;
    }

    /**
     * 查询所有启用的物料
     */
    public List<Material> listActive() {
        QueryWrapper<Material> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "active");
        wrapper.orderBy(true, true, "material_code");
        return materialMapper.selectList(wrapper);
    }

    /**
     * 查询库存不足的物料
     */
    public List<Material> listLowStock() {
        return materialMapper.selectLowStockMaterials();
    }

    /**
     * 更新物料库存
     */
    public boolean updateStock(String materialCode, BigDecimal quantity) {
        Material material = materialMapper.selectByMaterialCode(materialCode);
        if (material == null) {
            throw new RuntimeException("物料不存在: " + materialCode);
        }

        BigDecimal newStock = material.getCurrentStock().add(quantity);
        // 允许库存为0，但不能为负数
        if (newStock.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("库存不足，当前库存: " + material.getCurrentStock() + 
                                     "，试图调整: " + quantity + 
                                     "，调整后将为: " + newStock);
        }

        material.setCurrentStock(newStock);
        material.setUpdateTime(new Date());
        return materialMapper.updateById(material) > 0;
    }

    /**
     * 设置物料库存
     */
    public boolean setStock(String materialCode, BigDecimal stock) {
        Material material = materialMapper.selectByMaterialCode(materialCode);
        if (material == null) {
            throw new RuntimeException("物料不存在: " + materialCode);
        }

        material.setCurrentStock(stock);
        material.setUpdateTime(new Date());
        return materialMapper.updateById(material) > 0;
    }

    /**
     * 生成条码
     * 基于物料编码生成条码字符串
     */
    private String generateBarcode(String materialCode) {
        if (materialCode == null || materialCode.trim().isEmpty()) {
            return "";
        }
        
        // 条码格式：前缀 + 物料编码 + 校验位
        String prefix = "WMS";
        String cleanCode = materialCode.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        
        // 计算简单校验位（所有字符ASCII值之和的模10）
        int checksum = 0;
        for (char c : cleanCode.toCharArray()) {
            checksum += (int) c;
        }
        int checkDigit = checksum % 10;
        
        return prefix + cleanCode + checkDigit;
    }
}