import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Shield, TrendingUp } from 'lucide-react'
import { adminAPI } from '@/services/api'
import type { SystemStats } from '@/types'

export default function AdminDashboard() {
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getStats()
      setStats(response.data)
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải...</div>
  }

  if (!stats) {
    return <div className="flex justify-center items-center h-64">Không thể tải dữ liệu</div>
  }

  const statsCards = [
    {
      title: 'Tổng người dùng',
      value: stats.total_users,
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Nhân viên',
      value: stats.staff_count,
      icon: Shield,
      color: 'text-green-600'
    },
    {
      title: 'Khách hàng',
      value: stats.customer_count,
      icon: Users,
      color: 'text-purple-600'
    },
    {
      title: 'Hoạt động',
      value: stats.active_users,
      change: `${stats.active_users}/${stats.total_users}`,
      icon: TrendingUp,
      color: 'text-orange-600'
    }
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Tổng quan hệ thống</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
              {stat.change && (
                <p className="text-sm text-gray-600 mt-1">{stat.change}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Thống kê người dùng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tổng số người dùng:</span>
                <span className="font-bold text-lg">{stats.total_users}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Nhân viên:</span>
                <span className="font-bold text-lg text-green-600">{stats.staff_count}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Khách hàng:</span>
                <span className="font-bold text-lg text-purple-600">{stats.customer_count}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Đang hoạt động:</span>
                <span className="font-bold text-lg text-blue-600">{stats.active_users}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tỷ lệ hoạt động</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-5xl font-bold text-orange-600">
                {stats.total_users > 0 ? Math.round((stats.active_users / stats.total_users) * 100) : 0}%
              </div>
              <p className="text-gray-600 mt-2">Người dùng đang hoạt động</p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.active_users} / {stats.total_users} người dùng
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
