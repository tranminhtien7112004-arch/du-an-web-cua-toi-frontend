import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Award, Search, Plus, Minus, TrendingUp } from 'lucide-react'
import { adminAPI } from '@/services/api'
import { toast } from 'react-hot-toast'

interface User {
  id: number
  name: string
  email: string
  phone: string
  loyalty_points: number
  loyalty_tier: string
  total_spent: number
}

interface LoyaltyTransaction {
  id: number
  user_id: number
  order_id: number | null
  points: number
  type: 'earn' | 'redeem' | 'adjust'
  description: string
  created_at: string
}

export default function LoyaltyManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showAdjustModal, setShowAdjustModal] = useState(false)
  const [adjustPoints, setAdjustPoints] = useState(0)
  const [adjustReason, setAdjustReason] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    filterUsers()
  }, [users, searchQuery])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getUsers()
      setUsers(response.data.users || [])
    } catch (error) {
      toast.error('Không thể tải danh sách người dùng')
    } finally {
      setLoading(false)
    }
  }

  const loadUserTransactions = async (userId: number) => {
    try {
      const response = await adminAPI.getLoyaltyTransactions(userId)
      setTransactions(response.data.transactions || [])
    } catch (error) {
      toast.error('Không thể tải lịch sử điểm')
    }
  }

  const filterUsers = () => {
    if (!searchQuery) {
      setFilteredUsers(users)
      return
    }

    const filtered = users.filter(u =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone.includes(searchQuery)
    )
    setFilteredUsers(filtered)
  }

  const handleViewUser = async (user: User) => {
    setSelectedUser(user)
    await loadUserTransactions(user.id)
  }

  const handleAdjustPoints = async () => {
    if (!selectedUser || adjustPoints === 0) {
      toast.error('Vui lòng nhập số điểm hợp lệ')
      return
    }

    if (!adjustReason.trim()) {
      toast.error('Vui lòng nhập lý do điều chỉnh')
      return
    }

    try {
      await adminAPI.adjustLoyaltyPoints(selectedUser.id, {
        points: adjustPoints,
        reason: adjustReason
      })
      toast.success('Điều chỉnh điểm thành công')
      
      // Reload page to refresh all data
      setTimeout(() => {
        window.location.reload()
      }, 500)
    } catch (error) {
      toast.error('Không thể điều chỉnh điểm')
    }
  }

  const getTierBadge = (tier: string) => {
    const styles = {
      bronze: 'bg-orange-100 text-orange-800',
      silver: 'bg-gray-100 text-gray-800',
      gold: 'bg-yellow-100 text-yellow-800',
      platinum: 'bg-purple-100 text-purple-800'
    }
    const labels = {
      bronze: 'Đồng',
      silver: 'Bạc',
      gold: 'Vàng',
      platinum: 'Bạch Kim'
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[tier as keyof typeof styles] || styles.bronze}`}>
        {labels[tier as keyof typeof labels] || tier}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Tích điểm</h1>
        <p className="text-gray-600">Theo dõi và quản lý điểm thưởng của khách hàng</p>
      </div>

      {/* Search Bar */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm theo tên, email, số điện thoại..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>Danh sách khách hàng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Award className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Không tìm thấy khách hàng</p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handleViewUser(user)}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedUser?.id === user.id
                        ? 'bg-primary/10 border-primary'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      {getTierBadge(user.loyalty_tier)}
                    </div>
                    <div className="flex justify-between items-center mt-2 text-sm">
                      <div className="flex items-center gap-1 text-primary">
                        <Award className="h-4 w-4" />
                        <span className="font-semibold">{user.loyalty_points} điểm</span>
                      </div>
                      <span className="text-gray-600">
                        Chi tiêu: {user.total_spent?.toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* User Detail */}
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedUser ? `Chi tiết: ${selectedUser.name}` : 'Chọn khách hàng'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedUser ? (
              <div className="text-center py-16 text-gray-500">
                <Award className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Chọn khách hàng để xem chi tiết</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <Award className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                    <p className="text-2xl font-bold text-orange-600">{selectedUser.loyalty_points}</p>
                    <p className="text-sm text-gray-600">Điểm hiện tại</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <TrendingUp className="h-6 w-6 mx-auto mb-2 text-blue-600" />
                    <p className="text-2xl font-bold text-blue-600">
                      {selectedUser.total_spent?.toLocaleString('vi-VN')}đ
                    </p>
                    <p className="text-sm text-gray-600">Tổng chi tiêu</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="mx-auto mb-2">
                      {getTierBadge(selectedUser.loyalty_tier)}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">Hạng thành viên</p>
                  </div>
                </div>

                {/* Adjust Button */}
                <Button
                  onClick={() => setShowAdjustModal(true)}
                  className="w-full"
                  variant="outline"
                >
                  Điều chỉnh điểm
                </Button>

                {/* Transactions */}
                <div>
                  <h3 className="font-semibold mb-3">Lịch sử giao dịch</h3>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {transactions.length === 0 ? (
                      <p className="text-center text-gray-500 py-4">Chưa có giao dịch nào</p>
                    ) : (
                      transactions.map((trans) => (
                        <div key={trans.id} className="border rounded p-3 text-sm">
                          <div className="flex justify-between items-start mb-1">
                            <span className={`font-semibold ${
                              trans.points > 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {trans.points > 0 ? '+' : ''}{trans.points} điểm
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(trans.created_at).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                          <p className="text-gray-600">{trans.description}</p>
                          {trans.order_id && (
                            <p className="text-xs text-gray-400 mt-1">Đơn hàng #{trans.order_id}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Adjust Points Modal */}
      {showAdjustModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Điều chỉnh điểm cho {selectedUser.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điểm (dương để cộng, âm để trừ)
                </label>
                <Input
                  type="number"
                  value={adjustPoints}
                  onChange={(e) => {
                    const value = e.target.value
                    setAdjustPoints(value === '' ? 0 : parseInt(value) || 0)
                  }}
                  placeholder="Ví dụ: 100 hoặc -50"
                  step="1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Điểm hiện tại: {selectedUser.loyalty_points}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lý do điều chỉnh
                </label>
                <textarea
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={3}
                  placeholder="Nhập lý do..."
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAdjustModal(false)
                    setAdjustPoints(0)
                    setAdjustReason('')
                  }}
                  className="flex-1"
                >
                  Hủy
                </Button>
                <Button
                  onClick={handleAdjustPoints}
                  className="flex-1"
                >
                  Xác nhận
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
