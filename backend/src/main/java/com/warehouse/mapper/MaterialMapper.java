package com.warehouse.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.warehouse.entity.Material;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 物料Mapper接口
 */
@Mapper
public interface MaterialMapper extends BaseMapper<Material> {

    /**
     * 根据物料编码查询物料
     */
    @Select("SELECT * FROM wms_material WHERE material_code = #{materialCode} AND deleted = 0")
    Material selectByMaterialCode(@Param("materialCode") String materialCode);

    /**
     * 根据物料名称模糊查询
     */
    @Select("SELECT * FROM wms_material WHERE material_name LIKE CONCAT('%', #{materialName}, '%') AND deleted = 0")
    List<Material> selectByMaterialNameLike(@Param("materialName") String materialName);

    /**
     * 根据物料类型查询
     */
    @Select("SELECT * FROM wms_material WHERE material_type = #{materialType} AND deleted = 0")
    List<Material> selectByMaterialType(@Param("materialType") String materialType);

    /**
     * 查询库存不足的物料（当前库存 < 最小库存）
     */
    @Select("SELECT * FROM wms_material WHERE current_stock < min_stock AND status = 'active' AND deleted = 0")
    List<Material> selectLowStockMaterials();

    /**
     * 分页查询物料
     */
    @Select("SELECT * FROM wms_material WHERE deleted = 0 " +
            "${ew.customSqlSegment}")
    IPage<Material> selectMaterialPage(Page<Material> page, @Param("ew") com.baomidou.mybatisplus.core.conditions.Wrapper<Material> wrapper);
}