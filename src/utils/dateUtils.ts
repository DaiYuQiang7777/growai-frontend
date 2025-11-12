/**
 * 日期时间处理工具函数
 */

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * @param date 日期字符串或Date对象
 * @returns 格式化后的日期字符串
 */
export const formatDate = (date: string | Date): string => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 格式化时间为 HH:mm:ss 格式
 * @param date 日期字符串或Date对象
 * @returns 格式化后的时间字符串
 */
export const formatTime = (date: string | Date): string => {
  if (!date) return ''
  const d = new Date(date)
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm:ss 格式
 * @param date 日期字符串或Date对象
 * @returns 格式化后的日期时间字符串
 */
export const formatDateTime = (date: string | Date): string => {
  if (!date) return ''
  return `${formatDate(date)} ${formatTime(date)}`
}

/**
 * 获取相对时间描述
 * @param date 日期字符串或Date对象
 * @returns 相对时间描述
 */
export const getRelativeTime = (date: string | Date): string => {
  if (!date) return ''
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const diffMinutes = Math.floor(diff / (1000 * 60))
  
  if (diffMinutes < 1) {
    return '刚刚'
  } else if (diffMinutes < 60) {
    return `${diffMinutes}分钟前`
  } else if (diffMinutes < 1440) { // 24小时
    return `${Math.floor(diffMinutes / 60)}小时前`
  } else {
    return `${Math.floor(diffMinutes / 1440)}天前`
  }
}

/**
 * 获取当周的日期数组
 * @returns 当周的7天日期数组
 */
export const getCurrentWeekDates = (): Date[] => {
  const today = new Date()
  const dayOfWeek = today.getDay() // 0 (Sunday) to 6 (Saturday)
  const startDate = new Date(today)
  
  // 设置为本周开始（周日为0）
  startDate.setDate(today.getDate() - dayOfWeek)
  
  const weekDates: Date[] = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)
    weekDates.push(date)
  }
  
  return weekDates
}

/**
 * 将日期转换为 "MM-DD" 格式
 * @param date 日期对象
 * @returns 格式化后的字符串
 */
export const formatDateShort = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}-${day}`
}