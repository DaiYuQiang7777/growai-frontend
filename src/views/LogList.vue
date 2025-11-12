<template>
  <div class="log-list">
    <div class="header">
      <h2>学习日志</h2>
      <el-button type="primary" @click="openCreateDialog">写日志</el-button>
    </div>

    <!-- 搜索筛选 -->
    <el-row :gutter="20" class="filter-row">
      <el-col :span="8">
        <el-input 
          v-model="searchTitle" 
          placeholder="搜索日志标题" 
          clearable
          @input="filterLogs"
          :prefix-icon="Search"
        />
      </el-col>
    </el-row>

    <!-- 日志列表 -->
    <el-table 
      :data="filteredLogs" 
      style="width: 100%" 
      class="log-table"
      v-loading="loading"
    >
      <el-table-column prop="title" label="标题" min-width="200">
        <template #default="{ row }">
          <span class="log-title">{{ row.title }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="content" label="内容摘要" min-width="300">
        <template #default="{ row }">
          <span class="log-content">{{ getLogContentPreview(row.content) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="goalId" label="关联目标" width="120">
        <template #default="{ row }">
          <el-tag 
            v-if="row.goalId" 
            type="info"
            size="small"
          >
            目标 #{{ row.goalId }}
          </el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="150">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button 
            size="small" 
            @click="openEditDialog(row)"
          >
            编辑
          </el-button>
          <el-button 
            size="small" 
            type="primary"
            @click="viewLog(row)"
          >
            查看
          </el-button>
          <el-popconfirm
            title="确定要删除这条日志吗？"
            @confirm="deleteLog(row.id)"
          >
            <template #reference>
              <el-button size="small" type="danger">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <!-- 查看日志对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="查看日志"
      width="700px"
      :before-close="closeViewDialog"
    >
      <div class="view-log-content">
        <h3>{{ selectedLog?.title }}</h3>
        <div class="log-meta">
          <span>创建时间：{{ selectedLog?.createdAt ? formatDate(selectedLog.createdAt) : '' }}</span>
          <span v-if="selectedLog?.goalId">关联目标：目标 #{{ selectedLog.goalId }}</span>
        </div>
        <div class="log-body">
          {{ selectedLog?.content }}
        </div>
      </div>
    </el-dialog>

    <!-- 创建/编辑日志对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="editingLog ? '编辑日志' : '创建日志'"
      width="700px"
      :before-close="closeDialog"
    >
      <el-form 
        :model="logForm" 
        :rules="logRules" 
        ref="logFormRef"
        label-width="80px"
      >
        <el-form-item label="标题" prop="title">
          <el-input 
            v-model="logForm.title" 
            placeholder="请输入日志标题" 
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="关联目标" prop="goalId">
          <el-select 
            v-model="logForm.goalId" 
            placeholder="选择关联目标" 
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="goal in goalStore.goals"
              :key="goal.id"
              :label="goal.title"
              :value="goal.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input 
            v-model="logForm.content" 
            type="textarea" 
            :rows="8"
            placeholder="记录今天的学习内容..."
            maxlength="2000"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="saveLog">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useLogStore, Log } from '@/stores/log'
import { useGoalStore } from '@/stores/goal'
import { formatDate } from '@/utils/dateUtils'

const logStore = useLogStore()
const goalStore = useGoalStore()

// 搜索筛选
const searchTitle = ref('')
const filteredLogs = ref<Log[]>([])

// 加载状态
const loading = ref(false)

// 查看日志对话框
const viewDialogVisible = ref(false)
const selectedLog = ref<Log | null>(null)

// 编辑日志对话框
const dialogVisible = ref(false)
const editingLog = ref<Log | null>(null)

// 表单
const logForm = ref({
  title: '',
  content: '',
  goalId: undefined as number | undefined
})

const logFormRef = ref()

const logRules = {
  title: [
    { required: true, message: '请输入日志标题', trigger: 'blur' },
    { min: 2, max: 100, message: '日志标题长度应在2-100个字符之间', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入日志内容', trigger: 'blur' },
    { min: 5, message: '日志内容长度至少5个字符', trigger: 'blur' }
  ]
}

// 初始化数据
onMounted(async () => {
  await fetchLogs()
  await goalStore.fetchGoals()
})

// 获取日志列表
const fetchLogs = async () => {
  loading.value = true
  try {
    await logStore.fetchLogs()
    filteredLogs.value = logStore.logs
  } catch (error) {
    console.error('Failed to fetch logs:', error)
    ElMessage.error('获取日志列表失败')
  } finally {
    loading.value = false
  }
}

// 筛选日志
const filterLogs = () => {
  if (!searchTitle.value) {
    filteredLogs.value = logStore.logs
  } else {
    filteredLogs.value = logStore.logs.filter(log => 
      log.title.toLowerCase().includes(searchTitle.value.toLowerCase()) ||
      log.content.toLowerCase().includes(searchTitle.value.toLowerCase())
    )
  }
}

// 获取日志内容预览
const getLogContentPreview = (content: string) => {
  return content.length > 100 ? content.substring(0, 100) + '...' : content
}

// 打开创建对话框
const openCreateDialog = () => {
  editingLog.value = null
  logForm.value = {
    title: '',
    content: '',
    goalId: undefined
  }
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (log: Log) => {
  editingLog.value = log
  logForm.value = {
    title: log.title,
    content: log.content,
    goalId: log.goalId
  }
  dialogVisible.value = true
}

// 打开查看对话框
const viewLog = (log: Log) => {
  selectedLog.value = log
  viewDialogVisible.value = true
}

// 保存日志（创建或编辑）
const saveLog = async () => {
  if (!logFormRef.value) return
  
  await logFormRef.value.validate(async (valid: boolean) => {
    if (!valid) {
      return
    }
    
    try {
      if (editingLog.value) {
        // 更新日志
        await logStore.updateLog(editingLog.value.id, logForm.value)
        ElMessage.success('日志更新成功')
      } else {
        // 创建日志
        await logStore.createLog(logForm.value)
        ElMessage.success('日志创建成功')
      }
      
      closeDialog()
      await fetchLogs()
    } catch (error) {
      console.error('Failed to save log:', error)
      ElMessage.error(editingLog.value ? '更新日志失败' : '创建日志失败')
    }
  })
}

// 删除日志
const deleteLog = async (id: number) => {
  try {
    await logStore.deleteLog(id)
    ElMessage.success('日志删除成功')
    await fetchLogs()
  } catch (error) {
    console.error('Failed to delete log:', error)
    ElMessage.error('删除日志失败')
  }
}

// 关闭对话框
const closeDialog = () => {
  dialogVisible.value = false
  if (logFormRef.value) {
    logFormRef.value.clearValidate()
  }
}

const closeViewDialog = () => {
  viewDialogVisible.value = false
  selectedLog.value = null
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.log-list {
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

  .log-table {
    .log-title {
      font-weight: bold;
    }

    .log-content {
      color: $text-secondary-color;
      line-height: 1.5;
    }

    :deep(.el-table__row) {
      cursor: pointer;
    }
  }

  .view-log-content {
    h3 {
      margin: 0 0 15px 0;
      color: $text-primary-color;
    }

    .log-meta {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: $text-secondary-color;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid $border-color;
    }

    .log-body {
      line-height: 1.6;
      color: $text-primary-color;
      white-space: pre-wrap;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
}
</style>