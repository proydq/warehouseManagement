<template>
  <div class="material-properties">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">物料属性管理</h1>
        <p class="page-description">配置物料的库存属性、质检属性、财务属性和单位换算</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd" :icon="Plus">
          新增属性配置
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="物料编码">
          <el-input
            v-model="searchForm.materialCode"
            placeholder="请输入物料编码"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="物料名称">
          <el-input
            v-model="searchForm.materialName"
            placeholder="请输入物料名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="属性类型">
          <el-select
            v-model="searchForm.propertyType"
            placeholder="请选择属性类型"
            clearable
            style="width: 150px"
          >
            <el-option label="库存属性" value="inventory" />
            <el-option label="质检属性" value="quality" />
            <el-option label="财务属性" value="financial" />
            <el-option label="单位换算" value="unit" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">
            搜索
          </el-button>
          <el-button @click="handleReset" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 物料列表 -->
    <el-card class="table-card" shadow="never">
      <div class="table-header">
        <div class="table-title">
          <span>物料属性配置列表</span>
          <el-tag>共 {{ total }} 条记录</el-tag>
        </div>
        <div class="table-tools">
          <el-button-group>
            <el-button
              :type="viewMode === 'table' ? 'primary' : 'default'"
              @click="viewMode = 'table'"
              :icon="Grid"
            >
              表格视图
            </el-button>
            <el-button
              :type="viewMode === 'card' ? 'primary' : 'default'"
              @click="viewMode = 'card'"
              :icon="Collection"
            >
              卡片视图
            </el-button>
          </el-button-group>
        </div>
      </div>

      <!-- 表格视图 -->
      <div v-if="viewMode === 'table'">
        <el-table
          :data="tableData"
          stripe
          style="width: 100%"
          v-loading="loading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="150" />
          <el-table-column label="库存属性" width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.inventoryConfig ? 'success' : 'info'"
                size="small"
              >
                {{ row.inventoryConfig ? '已配置' : '未配置' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="质检属性" width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.qualityConfig ? 'success' : 'info'"
                size="small"
              >
                {{ row.qualityConfig ? '已配置' : '未配置' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="财务属性" width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.financialConfig ? 'success' : 'info'"
                size="small"
              >
                {{ row.financialConfig ? '已配置' : '未配置' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="单位换算" width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.unitConfig ? 'success' : 'info'"
                size="small"
              >
                {{ row.unitConfig ? '已配置' : '未配置' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="updateTime" label="更新时间" width="160" />
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <div style="display: flex; gap: 8px;">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleEdit(row)"
                  :icon="Edit"
                >
                  配置
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  @click="handleView(row)"
                  :icon="View"
                >
                  查看
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDelete(row)"
                  :icon="Delete"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 卡片视图 -->
      <div v-else class="card-container">
        <div class="material-cards">
          <el-card
            v-for="item in tableData"
            :key="item.id"
            class="material-card"
            shadow="hover"
          >
            <template #header>
              <div class="card-header">
                <span class="material-code">{{ item.materialCode }}</span>
                <el-tag
                  :type="getConfigStatus(item) > 75 ? 'success' : 
                         getConfigStatus(item) > 50 ? 'warning' : 'danger'"
                  size="small"
                >
                  配置完成度: {{ getConfigStatus(item) }}%
                </el-tag>
              </div>
            </template>
            <div class="card-content">
              <h4 class="material-name">{{ item.materialName }}</h4>
              <div class="config-status">
                <div class="status-item">
                  <el-icon><Grid /></el-icon>
                  <span>库存属性</span>
                  <el-tag
                    :type="item.inventoryConfig ? 'success' : 'info'"
                    size="small"
                  >
                    {{ item.inventoryConfig ? '已配置' : '未配置' }}
                  </el-tag>
                </div>
                <div class="status-item">
                  <el-icon><MagicStick /></el-icon>
                  <span>质检属性</span>
                  <el-tag
                    :type="item.qualityConfig ? 'success' : 'info'"
                    size="small"
                  >
                    {{ item.qualityConfig ? '已配置' : '未配置' }}
                  </el-tag>
                </div>
                <div class="status-item">
                  <el-icon><Money /></el-icon>
                  <span>财务属性</span>
                  <el-tag
                    :type="item.financialConfig ? 'success' : 'info'"
                    size="small"
                  >
                    {{ item.financialConfig ? '已配置' : '未配置' }}
                  </el-tag>
                </div>
                <div class="status-item">
                  <el-icon><Coin /></el-icon>
                  <span>单位换算</span>
                  <el-tag
                    :type="item.unitConfig ? 'success' : 'info'"
                    size="small"
                  >
                    {{ item.unitConfig ? '已配置' : '未配置' }}
                  </el-tag>
                </div>
              </div>
              <div class="card-actions">
                <el-button type="primary" size="small" @click="handleEdit(item)">
                  配置属性
                </el-button>
                <el-button type="success" size="small" @click="handleView(item)">
                  查看详情
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 属性配置对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="80%"
      :close-on-click-modal="false"
    >
      <el-tabs v-model="activeTab" type="card">
        <!-- 库存属性 -->
        <el-tab-pane label="库存属性" name="inventory">
          <el-form
            ref="inventoryFormRef"
            :model="inventoryForm"
            :rules="inventoryRules"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="安全库存" prop="safetyStock">
                  <el-input-number
                    v-model="inventoryForm.safetyStock"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="最小库存" prop="minStock">
                  <el-input-number
                    v-model="inventoryForm.minStock"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="最大库存" prop="maxStock">
                  <el-input-number
                    v-model="inventoryForm.maxStock"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="补货点" prop="reorderPoint">
                  <el-input-number
                    v-model="inventoryForm.reorderPoint"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="批次管理">
                  <el-switch
                    v-model="inventoryForm.batchManagement"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="序列号管理">
                  <el-switch
                    v-model="inventoryForm.serialManagement"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="效期管理">
                  <el-switch
                    v-model="inventoryForm.expiryManagement"
                    active-text="启用"
                    inactive-text="禁用"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="负库存允许">
                  <el-switch
                    v-model="inventoryForm.allowNegative"
                    active-text="允许"
                    inactive-text="禁止"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="库存策略">
              <el-select v-model="inventoryForm.stockStrategy" style="width: 200px">
                <el-option label="FIFO" value="FIFO" />
                <el-option label="LIFO" value="LIFO" />
                <el-option label="FEFO" value="FEFO" />
                <el-option label="手动指定" value="MANUAL" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 质检属性 -->
        <el-tab-pane label="质检属性" name="quality">
          <el-form
            ref="qualityFormRef"
            :model="qualityForm"
            :rules="qualityRules"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="质检要求">
                  <el-switch
                    v-model="qualityForm.qualityRequired"
                    active-text="必须质检"
                    inactive-text="免检"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="抽检比例" prop="samplingRate">
                  <el-input-number
                    v-model="qualityForm.samplingRate"
                    :min="0"
                    :max="100"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">%</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="质检方案" prop="qualityPlan">
              <el-select v-model="qualityForm.qualityPlan" style="width: 300px">
                <el-option label="外观检查" value="appearance" />
                <el-option label="性能测试" value="performance" />
                <el-option label="化学分析" value="chemical" />
                <el-option label="微生物检测" value="microbiology" />
                <el-option label="综合检测" value="comprehensive" />
              </el-select>
            </el-form-item>
            <el-form-item label="质检项目">
              <el-table :data="qualityForm.qualityItems" style="width: 100%">
                <el-table-column prop="itemName" label="检测项目" width="150">
                  <template #default="{ row, $index }">
                    <el-input v-model="row.itemName" size="small" />
                  </template>
                </el-table-column>
                <el-table-column prop="standard" label="检测标准" width="200">
                  <template #default="{ row, $index }">
                    <el-input v-model="row.standard" size="small" />
                  </template>
                </el-table-column>
                <el-table-column prop="method" label="检测方法" width="150">
                  <template #default="{ row, $index }">
                    <el-select v-model="row.method" size="small">
                      <el-option label="目测" value="visual" />
                      <el-option label="仪器检测" value="instrument" />
                      <el-option label="实验室检测" value="laboratory" />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="required" label="必检项" width="80">
                  <template #default="{ row, $index }">
                    <el-switch v-model="row.required" size="small" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ row, $index }">
                    <el-button
                      type="danger"
                      size="small"
                      @click="removeQualityItem($index)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-button
                type="primary"
                size="small"
                @click="addQualityItem"
                style="margin-top: 10px"
              >
                添加质检项目
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 财务属性 -->
        <el-tab-pane label="财务属性" name="financial">
          <el-form
            ref="financialFormRef"
            :model="financialForm"
            :rules="financialRules"
            label-width="120px"
          >
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="标准成本" prop="standardCost">
                  <el-input-number
                    v-model="financialForm.standardCost"
                    :min="0"
                    :precision="4"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="平均成本" prop="averageCost">
                  <el-input-number
                    v-model="financialForm.averageCost"
                    :min="0"
                    :precision="4"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="最新成本" prop="latestCost">
                  <el-input-number
                    v-model="financialForm.latestCost"
                    :min="0"
                    :precision="4"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="销售价格" prop="salePrice">
                  <el-input-number
                    v-model="financialForm.salePrice"
                    :min="0"
                    :precision="4"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="成本计算方法" prop="costMethod">
              <el-select v-model="financialForm.costMethod" style="width: 200px">
                <el-option label="加权平均" value="weighted_average" />
                <el-option label="移动平均" value="moving_average" />
                <el-option label="先进先出" value="fifo" />
                <el-option label="后进先出" value="lifo" />
                <el-option label="标准成本" value="standard" />
              </el-select>
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="税率" prop="taxRate">
                  <el-input-number
                    v-model="financialForm.taxRate"
                    :min="0"
                    :max="100"
                    :precision="2"
                    style="width: 100%"
                  />
                  <span style="margin-left: 8px">%</span>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="币种" prop="currency">
                  <el-select v-model="financialForm.currency" style="width: 100%">
                    <el-option label="人民币(CNY)" value="CNY" />
                    <el-option label="美元(USD)" value="USD" />
                    <el-option label="欧元(EUR)" value="EUR" />
                    <el-option label="日元(JPY)" value="JPY" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <!-- 单位换算 -->
        <el-tab-pane label="单位换算" name="unit">
          <el-form
            ref="unitFormRef"
            :model="unitForm"
            :rules="unitRules"
            label-width="120px"
          >
            <el-form-item label="基本单位" prop="baseUnit">
              <el-select v-model="unitForm.baseUnit" style="width: 200px">
                <el-option label="个" value="pcs" />
                <el-option label="千克" value="kg" />
                <el-option label="克" value="g" />
                <el-option label="吨" value="ton" />
                <el-option label="升" value="l" />
                <el-option label="毫升" value="ml" />
                <el-option label="米" value="m" />
                <el-option label="厘米" value="cm" />
                <el-option label="箱" value="box" />
                <el-option label="包" value="package" />
              </el-select>
            </el-form-item>
            <el-form-item label="单位换算关系">
              <el-table :data="unitForm.unitConversions" style="width: 100%">
                <el-table-column prop="fromUnit" label="源单位" width="120">
                  <template #default="{ row, $index }">
                    <el-select v-model="row.fromUnit" size="small">
                      <el-option label="个" value="pcs" />
                      <el-option label="千克" value="kg" />
                      <el-option label="克" value="g" />
                      <el-option label="吨" value="ton" />
                      <el-option label="升" value="l" />
                      <el-option label="毫升" value="ml" />
                      <el-option label="箱" value="box" />
                      <el-option label="包" value="package" />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="toUnit" label="目标单位" width="120">
                  <template #default="{ row, $index }">
                    <el-select v-model="row.toUnit" size="small">
                      <el-option label="个" value="pcs" />
                      <el-option label="千克" value="kg" />
                      <el-option label="克" value="g" />
                      <el-option label="吨" value="ton" />
                      <el-option label="升" value="l" />
                      <el-option label="毫升" value="ml" />
                      <el-option label="箱" value="box" />
                      <el-option label="包" value="package" />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column prop="ratio" label="换算比例" width="150">
                  <template #default="{ row, $index }">
                    <el-input-number
                      v-model="row.ratio"
                      :min="0"
                      :precision="6"
                      size="small"
                      style="width: 100%"
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="description" label="说明" width="200">
                  <template #default="{ row, $index }">
                    <el-input v-model="row.description" size="small" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100">
                  <template #default="{ row, $index }">
                    <el-button
                      type="danger"
                      size="small"
                      @click="removeUnitConversion($index)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-button
                type="primary"
                size="small"
                @click="addUnitConversion"
                style="margin-top: 10px"
              >
                添加换算关系
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleSubmit">
            {{ currentId ? '更新' : '保存' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="物料属性详情"
      width="70%"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="物料编码">
          {{ viewData.materialCode }}
        </el-descriptions-item>
        <el-descriptions-item label="物料名称">
          {{ viewData.materialName }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ viewData.updateTime }}
        </el-descriptions-item>
        <el-descriptions-item label="配置完成度">
          <el-progress
            :percentage="getConfigStatus(viewData)"
            :color="getConfigStatus(viewData) > 75 ? '#67c23a' : 
                   getConfigStatus(viewData) > 50 ? '#e6a23c' : '#f56c6c'"
          />
        </el-descriptions-item>
      </el-descriptions>

      <el-tabs type="border-card" style="margin-top: 20px">
        <el-tab-pane label="库存属性">
          <el-descriptions :column="2" border v-if="viewData.inventoryConfig">
            <el-descriptions-item label="安全库存">
              {{ viewData.inventoryConfig.safetyStock }}
            </el-descriptions-item>
            <el-descriptions-item label="最小库存">
              {{ viewData.inventoryConfig.minStock }}
            </el-descriptions-item>
            <el-descriptions-item label="最大库存">
              {{ viewData.inventoryConfig.maxStock }}
            </el-descriptions-item>
            <el-descriptions-item label="补货点">
              {{ viewData.inventoryConfig.reorderPoint }}
            </el-descriptions-item>
            <el-descriptions-item label="批次管理">
              <el-tag :type="viewData.inventoryConfig.batchManagement ? 'success' : 'info'">
                {{ viewData.inventoryConfig.batchManagement ? '启用' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="序列号管理">
              <el-tag :type="viewData.inventoryConfig.serialManagement ? 'success' : 'info'">
                {{ viewData.inventoryConfig.serialManagement ? '启用' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
          <el-empty v-else description="暂未配置库存属性" />
        </el-tab-pane>
        <el-tab-pane label="质检属性">
          <el-descriptions :column="2" border v-if="viewData.qualityConfig">
            <el-descriptions-item label="质检要求">
              <el-tag :type="viewData.qualityConfig.qualityRequired ? 'warning' : 'success'">
                {{ viewData.qualityConfig.qualityRequired ? '必须质检' : '免检' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="抽检比例">
              {{ viewData.qualityConfig.samplingRate }}%
            </el-descriptions-item>
            <el-descriptions-item label="质检方案">
              {{ viewData.qualityConfig.qualityPlan }}
            </el-descriptions-item>
          </el-descriptions>
          <el-empty v-else description="暂未配置质检属性" />
        </el-tab-pane>
        <el-tab-pane label="财务属性">
          <el-descriptions :column="2" border v-if="viewData.financialConfig">
            <el-descriptions-item label="标准成本">
              ¥{{ viewData.financialConfig.standardCost }}
            </el-descriptions-item>
            <el-descriptions-item label="平均成本">
              ¥{{ viewData.financialConfig.averageCost }}
            </el-descriptions-item>
            <el-descriptions-item label="最新成本">
              ¥{{ viewData.financialConfig.latestCost }}
            </el-descriptions-item>
            <el-descriptions-item label="销售价格">
              ¥{{ viewData.financialConfig.salePrice }}
            </el-descriptions-item>
          </el-descriptions>
          <el-empty v-else description="暂未配置财务属性" />
        </el-tab-pane>
        <el-tab-pane label="单位换算">
          <el-descriptions border v-if="viewData.unitConfig">
            <el-descriptions-item label="基本单位">
              {{ viewData.unitConfig.baseUnit }}
            </el-descriptions-item>
          </el-descriptions>
          <el-empty v-else description="暂未配置单位换算" />
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import {
  Plus,
  Search,
  Refresh,
  Edit,
  Delete,
  View,
  Grid,
  Collection,
  MagicStick,
  Money,
  Coin
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  materialCode: '',
  materialName: '',
  propertyType: ''
})

// 分页配置
const pagination = reactive({
  current: 1,
  size: 20
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const loading = ref(false)
const selectedRows = ref([])
const viewMode = ref('table')

// 对话框状态
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('')
const currentId = ref('')
const activeTab = ref('inventory')
const viewData = ref({})

// 表单数据
const inventoryForm = reactive({
  safetyStock: 0,
  minStock: 0,
  maxStock: 0,
  reorderPoint: 0,
  batchManagement: false,
  serialManagement: false,
  expiryManagement: false,
  allowNegative: false,
  stockStrategy: 'FIFO'
})

const qualityForm = reactive({
  qualityRequired: false,
  samplingRate: 0,
  qualityPlan: '',
  qualityItems: []
})

const financialForm = reactive({
  standardCost: 0,
  averageCost: 0,
  latestCost: 0,
  salePrice: 0,
  costMethod: 'weighted_average',
  taxRate: 0,
  currency: 'CNY'
})

const unitForm = reactive({
  baseUnit: '',
  unitConversions: []
})

// 表单验证规则
const inventoryRules = {
  safetyStock: [{ required: true, message: '请输入安全库存', trigger: 'blur' }],
  minStock: [{ required: true, message: '请输入最小库存', trigger: 'blur' }],
  maxStock: [{ required: true, message: '请输入最大库存', trigger: 'blur' }]
}

const qualityRules = {
  samplingRate: [{ required: true, message: '请输入抽检比例', trigger: 'blur' }]
}

const financialRules = {
  standardCost: [{ required: true, message: '请输入标准成本', trigger: 'blur' }]
}

const unitRules = {
  baseUnit: [{ required: true, message: '请选择基本单位', trigger: 'change' }]
}

// 表单引用
const inventoryFormRef = ref<FormInstance>()
const qualityFormRef = ref<FormInstance>()
const financialFormRef = ref<FormInstance>()
const unitFormRef = ref<FormInstance>()

// 获取配置完成度
const getConfigStatus = (item: any) => {
  let count = 0
  if (item.inventoryConfig) count++
  if (item.qualityConfig) count++
  if (item.financialConfig) count++
  if (item.unitConfig) count++
  return Math.round((count / 4) * 100)
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const mockData = [
      {
        id: '1',
        materialCode: 'M001',
        materialName: '钢板A',
        inventoryConfig: {
          safetyStock: 100,
          minStock: 50,
          maxStock: 1000,
          reorderPoint: 200,
          batchManagement: true,
          serialManagement: false,
          expiryManagement: false,
          allowNegative: false,
          stockStrategy: 'FIFO'
        },
        qualityConfig: {
          qualityRequired: true,
          samplingRate: 10,
          qualityPlan: 'appearance'
        },
        financialConfig: {
          standardCost: 100.50,
          averageCost: 105.20,
          latestCost: 108.00,
          salePrice: 150.00,
          costMethod: 'weighted_average',
          taxRate: 13,
          currency: 'CNY'
        },
        unitConfig: {
          baseUnit: 'kg'
        },
        updateTime: '2025-01-18 10:30:00'
      },
      {
        id: '2',
        materialCode: 'M002',
        materialName: '塑料颗粒B',
        inventoryConfig: {
          safetyStock: 500,
          minStock: 200,
          maxStock: 2000,
          reorderPoint: 800,
          batchManagement: true,
          serialManagement: false,
          expiryManagement: true,
          allowNegative: false,
          stockStrategy: 'FEFO'
        },
        qualityConfig: null,
        financialConfig: {
          standardCost: 25.80,
          averageCost: 26.50,
          latestCost: 27.20,
          salePrice: 35.00,
          costMethod: 'moving_average',
          taxRate: 13,
          currency: 'CNY'
        },
        unitConfig: null,
        updateTime: '2025-01-18 09:15:00'
      }
    ]
    
    tableData.value = mockData
    total.value = mockData.length
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    materialCode: '',
    materialName: '',
    propertyType: ''
  })
  pagination.current = 1
  loadData()
}

// 添加
const handleAdd = () => {
  dialogTitle.value = '新增物料属性配置'
  currentId.value = ''
  activeTab.value = 'inventory'
  resetForms()
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: any) => {
  dialogTitle.value = '编辑物料属性配置'
  currentId.value = row.id
  activeTab.value = 'inventory'
  
  // 填充表单数据
  if (row.inventoryConfig) {
    Object.assign(inventoryForm, row.inventoryConfig)
  }
  if (row.qualityConfig) {
    Object.assign(qualityForm, row.qualityConfig)
  }
  if (row.financialConfig) {
    Object.assign(financialForm, row.financialConfig)
  }
  if (row.unitConfig) {
    Object.assign(unitForm, row.unitConfig)
  }
  
  dialogVisible.value = true
}

// 查看
const handleView = (row: any) => {
  viewData.value = row
  viewDialogVisible.value = true
}

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除物料"${row.materialName}"的属性配置吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    // 用户取消删除
  }
}

// 添加质检项目
const addQualityItem = () => {
  qualityForm.qualityItems.push({
    itemName: '',
    standard: '',
    method: 'visual',
    required: false
  })
}

// 删除质检项目
const removeQualityItem = (index: number) => {
  qualityForm.qualityItems.splice(index, 1)
}

// 添加单位换算
const addUnitConversion = () => {
  unitForm.unitConversions.push({
    fromUnit: '',
    toUnit: '',
    ratio: 1,
    description: ''
  })
}

// 删除单位换算
const removeUnitConversion = (index: number) => {
  unitForm.unitConversions.splice(index, 1)
}

// 重置表单
const resetForms = () => {
  Object.assign(inventoryForm, {
    safetyStock: 0,
    minStock: 0,
    maxStock: 0,
    reorderPoint: 0,
    batchManagement: false,
    serialManagement: false,
    expiryManagement: false,
    allowNegative: false,
    stockStrategy: 'FIFO'
  })
  
  Object.assign(qualityForm, {
    qualityRequired: false,
    samplingRate: 0,
    qualityPlan: '',
    qualityItems: []
  })
  
  Object.assign(financialForm, {
    standardCost: 0,
    averageCost: 0,
    latestCost: 0,
    salePrice: 0,
    costMethod: 'weighted_average',
    taxRate: 0,
    currency: 'CNY'
  })
  
  Object.assign(unitForm, {
    baseUnit: '',
    unitConversions: []
  })
}

// 提交
const handleSubmit = async () => {
  try {
    // 这里可以根据activeTab验证对应的表单
    // 实际项目中应该调用API保存数据
    
    ElMessage.success(currentId.value ? '更新成功' : '保存成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 取消
const handleCancel = () => {
  dialogVisible.value = false
  resetForms()
}

// 选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
}

// 分页变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  loadData()
}

const handleCurrentChange = (current: number) => {
  pagination.current = current
  loadData()
}

// 页面加载
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.material-properties {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .header-content {
      .page-title {
        font-size: 24px;
        font-weight: 600;
        color: #1f2937;
        margin: 0 0 8px 0;
      }
      
      .page-description {
        color: #6b7280;
        margin: 0;
      }
    }
  }
  
  .search-card {
    margin-bottom: 20px;
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      
      .table-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 500;
      }
    }
    
    :deep(.el-card__body) {
      padding: 20px;
    }
  }
  
  .card-container {
    .material-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
      
      .material-card {
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          
          .material-code {
            font-weight: 600;
            font-size: 16px;
          }
        }
        
        .card-content {
          .material-name {
            margin: 0 0 16px 0;
            color: #374151;
          }
          
          .config-status {
            .status-item {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 12px;
              
              span {
                flex: 1;
                color: #6b7280;
              }
            }
          }
          
          .card-actions {
            margin-top: 16px;
            text-align: right;
            
            .el-button {
              margin-left: 8px;
            }
          }
        }
      }
    }
  }
  
  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
  
  .dialog-footer {
    text-align: right;
    
    .el-button {
      margin-left: 12px;
    }
  }
}
</style>