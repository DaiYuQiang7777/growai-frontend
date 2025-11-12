<template>
  <div class="goal-list">
    <div class="header">
      <h2>目标管理</h2>
      <el-button type="primary" @click="openCreateDialog">创建目标</el-button>
    </div>

    <!-- 目标状态筛选 -->
    <el-row :gutter="20" class="filter-row">
      <el-col :span="6">
        <el-select 
          v-model="filterStatus" 
          placeholder="状态筛选" 
          clearable
          @change="filterGoals"
        >
          <el-option label="全部" value=""></el-option>
          <el-option label="进行中" value="ACTIVE"></el-option>
          <el-option label="已完成" value="COMPLETED"></el-option>
          <el-option label="已放弃" value="ABANDONED"></el-option>
        </el-select>
      </el-col>
    </el-row>

    <!-- 目标列表 -->
    <el-table 
      :data="filteredGoals" 
      style="width: 100%" 
      class="goal-table"
      v-loading="loading"
    >
      <el-table-column prop="title" label="目标名称" min-width="200">
        <template #default="{ row }">
          <span 
            :class="{ 'completed-goal': row.status === 'COMPLETED' }"
            class="goal-title"
          >
            {{ row.title }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="250"></el-table-column>
      <el-table-column prop="dueDate" label="截止日期" width="150">
        <template #default="{ row }">
          {{ row.dueDate ? formatDate(row.dueDate) : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag 
            :type="getStatusType(row.status)"
            size="small"
          >
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="150">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button 
            size="small" 
            @click="openEditDialog(row)"
            v-if="row.status !== 'COMPLETED'"
          >
            编辑
          </el-button>
          <el-button 
            size="small" 
            :type="row.status === 'COMPLETED' ? 'warning' : 'success'"
            @click="toggleGoalStatus(row)"
          >
            {{ row.status === 'COMPLETED' ? '恢复' : '完成' }}
          </el-button>
          <el-popconfirm
            title="确定要删除这个目标吗？"
            @confirm="deleteGoal(row.id)"
          >
            <template #reference>
              <el-button size="small" type="danger">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <!-- 创建/编辑目标对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="editingGoal ? '编辑目标' : '创建目标'"
      width="500px"
      :before-close="closeDialog"
    >
      <el-form 
        :model="goalForm" 
        :rules="goalRules" 
        ref="goalFormRef"
        label-width="80px"
      >
        <el-form-item label="目标名称" prop="title">
          <el-input 
            v-model="goalForm.title" 
            placeholder="请输入目标名称" 
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="目标描述" prop="description">
          <el-input 
            v-model="goalForm.description" 
            type="textarea" 
            placeholder="请输入目标描述"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="截止日期" prop="dueDate">
          <el-date-picker
            v-model="goalForm.dueDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="saveGoal">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useGoalStore, Goal } from '@/stores/goal'
import { formatDate } from '@/utils/dateUtils'

const goalStore = useGoalStore()

// 筛选
const filterStatus = ref<string>('')
const filteredGoals = ref<Goal[]>([])

// 加载状态
const loading = ref(false)

// 对话框
const dialogVisible = ref(false)
const editingGoal = ref<Goal | null>(null)

// 表单
const goalForm = ref({
  title: '',
  description: '',
  dueDate: ''
})

const goalFormRef = ref()

const goalRules = {
  title: [
    { required: true, message: '请输入目标名称', trigger: 'blur' },
    { min: 2, max: 100, message: '目标名称长度应在2-100个字符之间', trigger: 'blur' }
  ]
}

// 初始化数据
onMounted(async () => {
  await fetchGoals()
})

// 获取目标列表
const fetchGoals = async () => {
  loading.value = true
  try {
    await goalStore.fetchGoals()
    filteredGoals.value = goalStore.goals
  } catch (error) {
    console.error('Failed to fetch goals:', error)
    ElMessage.error('获取目标列表失败')
  } finally {
    loading.value = false
  }
}

// 筛选目标
const filterGoals = () => {
  if (!filterStatus.value) {
    filteredGoals.value = goalStore.goals
  } else {
    filteredGoals.value = goalStore.goals.filter(goal => goal.status === filterStatus.value)
  }
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'success'
    case 'ACTIVE':
      return 'warning'
    case 'ABANDONED':
      return 'info'
    default:
      return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return '已完成'
    case 'ACTIVE':
      return '进行中'
    case 'ABANDONED':
      return '已放弃'
    default:
      return status
  }
}

// 打开创建对话框
const openCreateDialog = () => {
  editingGoal.value = null
  goalForm.value = {
    title: '',
    description: '',
    dueDate: ''
  }
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (goal: Goal) => {
  editingGoal.value = goal
  goalForm.value = {
    title: goal.title,
    description: goal.description || '',
    dueDate: goal.dueDate || ''
  }
  dialogVisible.value = true
}

// 保存目标（创建或编辑）
const saveGoal = async () => {
  if (!goalFormRef.value) return
  
  await goalFormRef.value.validate(async (valid: boolean) => {
    if (!valid) {
      return
    }
    
    try {
      if (editingGoal.value) {
        // 更新目标
        await goalStore.updateGoal(editingGoal.value.id, goalForm.value)
        ElMessage.success('目标更新成功')
      } else {
        // 创建目标
        await goalStore.createGoal(goalForm.value)
        ElMessage.success('目标创建成功')
      }
      
      closeDialog()
      await fetchGoals()
    } catch (error) {
      console.error('Failed to save goal:', error)
      ElMessage.error(editingGoal.value ? '更新目标失败' : '创建目标失败')
    }
  })
}

// 切换目标状态
const toggleGoalStatus = async (goal: Goal) => {
  try {
    const newStatus = goal.status === 'COMPLETED' ? 'ACTIVE' : 'COMPLETED'
    await goalStore.updateGoal(goal.id, { status: newStatus })
    ElMessage.success(`目标${newStatus === 'COMPLETED' ? '完成' : '恢复'}成功`)
    await fetchGoals()
  } catch (error) {
    console.error('Failed to toggle goal status:', error)
    ElMessage.error('更新目标状态失败')
  }
}

// 删除目标
const deleteGoal = async (id: number) => {
  try {
    await goalStore.deleteGoal(id)
    ElMessage.success('目标删除成功')
    await fetchGoals()
  } catch (error) {
    console.error('Failed to delete goal:', error)
    ElMessage.error('删除目标失败')
  }
}

// 关闭对话框
const closeDialog = () => {
  dialogVisible.value = false
  if (goalFormRef.value) {
    goalFormRef.value.clearValidate()
  }
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.goal-list {
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
      color: $text-primary-color;
    }
  }

  .filter-row {
    margin-bottom: 20px;
  }

  .goal-table {
    :deep(.completed-goal) {
      text-decoration: line-through;
      color: $success-color;
    }

    :deep(.el-table__row) {
      cursor: pointer;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
}
</style>