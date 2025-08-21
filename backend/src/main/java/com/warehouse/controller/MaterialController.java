package com.warehouse.controller;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.warehouse.common.Result;
import com.warehouse.entity.Material;
import com.warehouse.service.MaterialService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 物料管理控制器
 */
@RestController
@RequestMapping("/api/material")
public class MaterialController {

    @Autowired
    private MaterialService materialService;

    /**
     * 新增物料
     */
    @PostMapping("/add")
    public Result<Boolean> add(@RequestBody Material material) {
        try {
            boolean success = materialService.save(material);
            return success ? Result.success(true) : Result.error("新增失败");
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /**
     * 更新物料
     */
    @PutMapping("/update")
    public Result<Boolean> update(@RequestBody Material material) {
        try {
            if (material.getId() == null) {
                return Result.error(400, "物料ID不能为空");
            }
            boolean success = materialService.update(material);
            return success ? Result.success(true) : Result.error("更新失败");
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /**
     * 删除物料
     */
    @DeleteMapping("/delete/{id}")
    public Result<Boolean> delete(@PathVariable Long id) {
        try {
            boolean success = materialService.delete(id);
            return success ? Result.success(true) : Result.error("删除失败");
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /**
     * 根据ID查询物料
     */
    @GetMapping("/get/{id}")
    public Result<Material> getById(@PathVariable Long id) {
        try {
            Material material = materialService.getById(id);
            if (material == null) {
                return Result.error(404, "物料不存在");
            }
            return Result.success(material);
        } catch (Exception e) {
            return Result.error(500, e.getMessage());
        }
    }

    /**
     * 根据物料编码查询物料
     */
    @GetMapping("/getByCode/{materialCode}")
    public Result<Material> getByMaterialCode(@PathVariable String materialCode) {
        try {
            Material material = materialService.getByMaterialCode(materialCode);
            if (material == null) {
                return Result.error(404, "物料不存在");
            }
            return Result.success(material);
        } catch (Exception e) {
            return Result.error(500, e.getMessage());
        }
    }

    /**
     * 分页查询物料
     */
    @GetMapping("/page")
    public Result<Map<String, Object>> page(
            @RequestParam(defaultValue = "1") int current,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String materialName,
            @RequestParam(required = false) String materialType,
            @RequestParam(required = false) String status) {
        try {
            // 添加调试日志
            System.out.println("分页查询参数: current=" + current + ", size=" + size + 
                             ", materialName=" + materialName + ", materialType=" + materialType + ", status=" + status);
            
            // 使用Service层的分页查询方法，支持搜索条件
            IPage<Material> pageResult = materialService.page(current, size, materialName, materialType, status);
            
            // 构建响应
            Map<String, Object> result = new HashMap<>();
            result.put("records", pageResult.getRecords());
            result.put("total", pageResult.getTotal());
            result.put("size", pageResult.getSize());
            result.put("current", pageResult.getCurrent());
            result.put("pages", pageResult.getPages());
            
            return Result.success(result);
        } catch (Exception e) {
            return Result.error(500, e.getMessage());
        }
    }

    /**
     * 查询所有启用的物料
     */
    @GetMapping("/listActive")
    public Result<List<Material>> listActive() {
        try {
            List<Material> materials = materialService.listActive();
            return Result.success(materials);
        } catch (Exception e) {
            return Result.error(500, e.getMessage());
        }
    }

    /**
     * 查询库存不足的物料
     */
    @GetMapping("/lowStock")
    public Result<List<Material>> listLowStock() {
        try {
            List<Material> materials = materialService.listLowStock();
            return Result.success(materials);
        } catch (Exception e) {
            return Result.error(500, e.getMessage());
        }
    }

    /**
     * 更新物料库存（增加或减少）
     */
    @PostMapping("/updateStock")
    public Result<Boolean> updateStock(@RequestBody Map<String, Object> request) {
        try {
            String materialCode = (String) request.get("materialCode");
            BigDecimal quantity = new BigDecimal(request.get("quantity").toString());
            
            if (materialCode == null || materialCode.trim().isEmpty()) {
                return Result.error(400, "物料编码不能为空");
            }
            
            boolean success = materialService.updateStock(materialCode, quantity);
            return success ? Result.success(true) : Result.error("更新库存失败");
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /**
     * 设置物料库存（直接设置为指定值）
     */
    @PostMapping("/setStock")
    public Result<Boolean> setStock(@RequestBody Map<String, Object> request) {
        try {
            String materialCode = (String) request.get("materialCode");
            BigDecimal stock = new BigDecimal(request.get("stock").toString());
            
            if (materialCode == null || materialCode.trim().isEmpty()) {
                return Result.error(400, "物料编码不能为空");
            }
            
            boolean success = materialService.setStock(materialCode, stock);
            return success ? Result.success(true) : Result.error("设置库存失败");
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /**
     * 启用/停用物料
     */
    @PostMapping("/updateStatus/{id}")
    public Result<Boolean> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (!"active".equals(status) && !"inactive".equals(status)) {
                return Result.error(400, "状态值错误，只能是active或inactive");
            }
            
            Material material = materialService.getById(id);
            if (material == null) {
                return Result.error(404, "物料不存在");
            }
            
            material.setStatus(status);
            boolean success = materialService.update(material);
            return success ? Result.success(true) : Result.error("更新状态失败");
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }
}