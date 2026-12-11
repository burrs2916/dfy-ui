<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
      @submit.prevent
    >
      <el-form-item label="分类名字" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入分类名字"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="分类状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择分类状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['iot:product-category:create']"
        >
          <Icon icon="ep:plus" class="mr-5px"  /> 新增
        </el-button>

         <el-button
          type="danger"
          plain
          @click="toggleExpandAll"
        >
          <Icon icon="ep:sort" class="mr-5px" /> 展开/折叠
        </el-button>
        
        <el-button
          type="danger"
          plain
          :disabled="selectedIds.length === 0"
          @click="handleDeleteBatch"
          v-hasPermi="['iot:product-category:delete']"
        >
          <Icon icon="ep:delete" class="mr-5px" /> 批量删除
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 树形列表 -->
  <ContentWrap>
    <el-table
      ref="tableRef"
      v-loading="loading"
      :data="list"
      row-key="id"
      :default-expand-all="isExpandAll"
      v-if="refreshTable"
      :stripe="true"
      :show-overflow-tooltip="true"
      @selection-change="handleSelectionChange"
      @select="handleRowSelect"
      @select-all="handleSelectAll"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="分类名称" min-width="200">
        <template #default="scope">
          <el-input 
            v-if="scope.row.isEditing" 
            v-model="scope.row.name" 
            size="small"
          />
          <span v-else>{{ scope.row.name }}</span>
        </template>
      </el-table-column>
      
      <el-table-column label="状态" align="center" width="120">
        <template #default="scope">
          <el-select 
            v-if="scope.row.isEditing" 
            v-model="scope.row.status" 
            size="small" 
            class="w-full"
          >
            <el-option 
              v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" 
              :key="dict.value" 
              :label="dict.label" 
              :value="dict.value" 
            />
          </el-select>
          <dict-tag v-else :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      
      <el-table-column label="排序" align="center" width="100">
        <template #default="scope">
          <el-input-number 
            v-if="scope.row.isEditing" 
            v-model="scope.row.sort" 
            size="small" 
            :min="0" 
            controls-position="right" 
          />
          <span v-else>{{ scope.row.sort }}</span>
        </template>
      </el-table-column>
      
      <el-table-column label="描述" align="center" min-width="200">
        <template #default="scope">
          <el-input 
            v-if="scope.row.isEditing" 
            v-model="scope.row.description" 
            size="small"
          />
          <span v-else>{{ scope.row.description }}</span>
        </template>
      </el-table-column>
      
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      
      <el-table-column label="操作" align="center" width="180">
        <template #default="scope">
          <div v-if="scope.row.isEditing">
            <el-button link type="primary" @click="saveRow(scope.row)">保存</el-button>
            <el-button link type="info" @click="cancelEdit(scope.row)">取消</el-button>
          </div>
          <div v-else>
            <el-button
              link
              type="primary"
              @click="editRow(scope.row)"
              v-hasPermi="['iot:product-category:update']"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              @click="handleDelete(scope.row.id)"
              v-hasPermi="['iot:product-category:delete']"
            >
              删除
            </el-button>
            <el-button
              link
              type="primary"
              @click="openForm('create', undefined, scope.row.id)"
              v-hasPermi="['iot:product-category:create']"
            >
              添加子分类
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <create-form ref="createForm" :category-options="categoryTreeData" @success="getList"/>
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { ProductCategoryApi } from '@/api/iot/product/category/index'
import { handleTree } from '@/utils/tree'
import type { ProductCategoryVO } from '@/api/iot/product/category/index'
import CreateForm from './modules/CreateForm.vue'

/** IoT 产品分类列表 */
defineOptions({ name: 'IotProductCategory' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<ProductCategoryVO[]>([]) // 列表的数据
const categoryTreeData = ref<any[]>([]) // 分类树数据
const selectedIds = ref<number[]>([]) // 选中的数据ID集合
const isExpandAll = ref(true) // 是否展开，默认全部展开
const refreshTable = ref(true) // 重新渲染表格状态
// const total = ref(0) // 列表的总页数
const queryParams = reactive({
  // pageNo: 1,
  // pageSize: 10,
  name: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const tableRef = ref() // 表格引用

/** 查询树形列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProductCategoryApi.getProductCategoryList(queryParams)
    
    // 先按sort字段排序，确保树形结构中同级节点按sort排序
    data.sort((a, b) => (a.sort || 0) - (b.sort || 0))
    
    // 使用 handleTree 构造树形结构
    list.value = handleTree(data)
    
    // 处理编辑状态
    const processEditing = (nodes: any[]) => {
      nodes.forEach(node => {
        node.isEditing = false
        node.originalData = { ...node }
        if (node.children && node.children.length > 0) {
          processEditing(node.children)
        }
      })
    }
    
    processEditing(list.value)
  } finally {
    loading.value = false
  }
}

/** 展开/折叠操作 */
const toggleExpandAll = () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  nextTick(() => {
    refreshTable.value = true
  })
}

/** 获取分类树数据 */
const loadCategoryTreeData = async () => {
  try {
    // 获取所有分类数据
    const categories = await ProductCategoryApi.getProductCategoryList({})
    
    // 使用 handleTree 构造树形结构
    const treeData = handleTree(categories)
    
    // 创建主目录节点
    const data = {id: 0, name: '主目录', children: treeData}
    
    // 设置分类树数据
    categoryTreeData.value = [data]
  } catch (error) {
    console.error('获取分类树数据失败:', error)
    // 设置空的主目录
    categoryTreeData.value = [{id: 0, name: '主目录', children: []}]
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  // queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 编辑行 */
const editRow = (row: any) => {
  row.isEditing = true
}

/** 保存行 */
const saveRow = async (row: any) => {
  try {
    // 构造要提交的数据
    const data: ProductCategoryVO = {
      id: row.id,
      parentId: row.parentId,
      hasChild: row.hasChild,
      name: row.name,
      sort: row.sort,
      status: row.status,
      description: row.description
    }

    // 调用更新接口
    await ProductCategoryApi.updateProductCategory(data)
    
    // 更新成功后关闭编辑状态
    row.isEditing = false
    message.success('保存成功')
    
    // 更新原始数据
    row.originalData = { ...row }
    
    // 刷新列表
    await getList()
  } catch (error) {
    message.error('保存失败: ' + (error as any).message)
  }
}

/** 取消编辑 */
const cancelEdit = (row: any) => {
  // 恢复原始数据
  Object.assign(row, row.originalData)
  row.isEditing = false
}

/** 处理选中项变化 */
const handleSelectionChange = (selection: any[]) => {
  selectedIds.value = selection.map(item => item.id)
}

/** 处理行选择，实现级联选择 */
const handleRowSelect = (selection: any[], row: any) => {
  // 检查当前行是否被选中
  const isSelected = selection.some(item => item.id === row.id)
  
  // 获取表格引用
  const table = tableRef.value
  if (!table) return
  
  // 递归选中/取消选中所有子节点
  const toggleAllChildren = (node: any, select: boolean) => {
    if (node.children && node.children.length > 0) {
      node.children.forEach((child: any) => {
        table.toggleRowSelection(child, select)
        // 递归处理子节点
        toggleAllChildren(child, select)
      })
    }
  }
  
  // 执行级联选择
  toggleAllChildren(row, isSelected)
}

/** 处理全选/取消全选，实现级联选择 */
const handleSelectAll = (selection: any[]) => {
  // 如果selection为空，说明是取消全选
  if (selection.length === 0) {
    return
  }
  
  // 递归选中所有节点
  const selectAllNodes = (nodes: any[]) => {
    nodes.forEach((node: any) => {
      nextTick(() => {
        tableRef.value?.toggleRowSelection(node, true)
      })
      
      if (node.children && node.children.length > 0) {
        selectAllNodes(node.children)
      }
    })
  }
  
  // 选中所有节点
  selectAllNodes(tableRef.value?.data || [])
}

/** 
 * 组件识别和表单打开机制：
 * 
 * 1. 组件引用识别：
 *    - 通过import导入ProductCategoryForm组件：import ProductCategoryForm from './ProductCategoryForm.vue'
 *    - 在模板中声明使用该组件：<ProductCategoryForm ref="formRef" />
 *    - 通过ref="formRef"建立组件实例引用
 * 
 * 2. 方法调用链：
 *    - 点击按钮触发@click="openForm('create')"
 *    - openForm方法通过formRef.value访问ProductCategoryForm组件实例
 *    - 调用组件暴露的open()方法
 * 
 * 3. ProductCategoryForm组件内部：
 *    - 使用defineExpose({ open })暴露open方法
 *    - open方法控制el-dialog的显示/隐藏
 *    - 根据传入的type参数初始化表单
 * 
 * @param type 操作类型：'create'创建 | 'update'更新
 * @param id 可选，当type='update'时需要传入分类ID
 * @param parentId 可选，当创建子分类时需要传入父分类ID
 */
const createForm = ref()

const openForm = async (type: string, id?: number, parentId?: number) => {
  // 加载分类树数据
  await loadCategoryTreeData()
  
  // 打开表单
  createForm.value.open(type, id, parentId)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await ProductCategoryApi.deleteProductCategory(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 批量删除按钮操作 */
const handleDeleteBatch = async () => {
  // 检查是否选择了数据
  if (selectedIds.value.length === 0) {
    message.warning('请至少选择一条数据')
    return
  }
  
  // 检查是否有节点包含未被选中的子节点
  const hasUnselectedChildren = (node: any): boolean => {
    // 检查当前节点是否在选中的ID列表中
    if (selectedIds.value.includes(node.id)) {
      // 如果当前节点被选中，检查其子节点
      if (node.children && node.children.length > 0) {
        // 检查是否有子节点未被选中
        for (const child of node.children) {
          if (!selectedIds.value.includes(child.id)) {
            return true; // 存在未被选中的子节点
          }
          // 递归检查子节点的子节点
          if (hasUnselectedChildren(child)) {
            return true;
          }
        }
      }
    }
    
    // 递归检查子节点
    if (node.children && node.children.length > 0) {
      return node.children.some((child: any) => hasUnselectedChildren(child))
    }
    
    return false
  }
  
  // 检查选中的节点中是否有包含未被选中子节点的节点
  const containsUnselectedChildren = list.value.some(node => hasUnselectedChildren(node))
  
  if (containsUnselectedChildren) {
    message.warning('不能删除包含未选中子分类的分类，请先选中其所有子分类或取消选中该分类')
    return
  }
  
  try {
    // 删除的二次确认
    await message.delConfirm('确定要删除选中的 ' + selectedIds.value.length + ' 条数据吗？')
    // 发起删除
    await ProductCategoryApi.deleteProductCategoryBatch(selectedIds.value)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>