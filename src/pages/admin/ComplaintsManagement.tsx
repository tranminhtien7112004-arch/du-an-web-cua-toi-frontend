import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageSquare, Eye, CheckCircle, XCircle, Clock } from 'lucide-react'
import { adminAPI } from '@/services/api'
import { toast } from 'react-hot-toast'

interface Complaint {
  id: number
  order_id: number
  user_id: number
  user_name: string
  title: string
  description: string
  status: 'pending' | 'processing' | 'resolved' | 'rejected'
  admin_response: string | null
  created_at: string
  updated_at: string
}

export default function ComplaintsManagement() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [response, setResponse] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    loadComplaints()
  }, [])

  const loadComplaints = async () => {
    try {
      setLoading(true)
      const result = await adminAPI.getComplaints()
      setComplaints(result.data.complaints || [])
    } catch (error) {
      toast.error('Không thể tải danh sách khiếu nại')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = (complaint: Complaint) => {
    setSelectedComplaint(complaint)
    setResponse(complaint.admin_response || '')
    setShowDetail(true)
  }

  const handleUpdateStatus = async (complaintId: number, status: string, adminResponse?: string) => {
    try {
      await adminAPI.updateComplaint(complaintId, {
        status,
        admin_response: adminResponse || response
      })
      toast.success('Cập nhật thành công')
      await loadComplaints()
      setShowDetail(false)
      setSelectedComplaint(null)
      setResponse('')
    } catch (error) {
      toast.error('Không thể cập nhật khiếu nại')
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    }
    const labels = {
      pending: 'Chờ xử lý',
      processing: 'Đang xử lý',
      resolved: 'Đã giải quyết',
      rejected: 'Từ chối'
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  const filteredComplaints = complaints.filter(c => 
    filterStatus === 'all' || c.status === filterStatus
  )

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Khiếu nại</h1>
        <p className="text-gray-600">Xử lý và theo dõi khiếu nại từ khách hàng</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Button
              variant={filterStatus === 'all' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('all')}
            >
              Tất cả ({complaints.length})
            </Button>
            <Button
              variant={filterStatus === 'pending' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('pending')}
            >
              Chờ xử lý ({complaints.filter(c => c.status === 'pending').length})
            </Button>
            <Button
              variant={filterStatus === 'processing' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('processing')}
            >
              Đang xử lý ({complaints.filter(c => c.status === 'processing').length})
            </Button>
            <Button
              variant={filterStatus === 'resolved' ? 'default' : 'outline'}
              onClick={() => setFilterStatus('resolved')}
            >
              Đã giải quyết ({complaints.filter(c => c.status === 'resolved').length})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Complaints List */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách khiếu nại</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredComplaints.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Không có khiếu nại nào</p>
              </div>
            ) : (
              filteredComplaints.map((complaint) => (
                <div key={complaint.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{complaint.title}</h3>
                        {getStatusBadge(complaint.status)}
                      </div>
                      <p className="text-sm text-gray-600">
                        Khách hàng: {complaint.user_name} | Đơn hàng: #{complaint.order_id}
                      </p>
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2">{complaint.description}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(complaint.created_at).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetail(complaint)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Chi tiết
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Detail Modal */}
      {showDetail && selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{selectedComplaint.title}</CardTitle>
                  <div className="mt-2">{getStatusBadge(selectedComplaint.status)}</div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowDetail(false)
                    setSelectedComplaint(null)
                    setResponse('')
                  }}
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Complaint Info */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Khách hàng:</span>
                    <p className="font-semibold">{selectedComplaint.user_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Đơn hàng:</span>
                    <p className="font-semibold">#{selectedComplaint.order_id}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Ngày tạo:</span>
                    <p>{new Date(selectedComplaint.created_at).toLocaleString('vi-VN')}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Cập nhật:</span>
                    <p>{new Date(selectedComplaint.updated_at).toLocaleString('vi-VN')}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nội dung khiếu nại
                </label>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm whitespace-pre-wrap">{selectedComplaint.description}</p>
                </div>
              </div>

              {/* Admin Response */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phản hồi của Admin
                </label>
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={4}
                  placeholder="Nhập phản hồi..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4">
                {selectedComplaint.status === 'pending' && (
                  <Button
                    onClick={() => handleUpdateStatus(selectedComplaint.id, 'processing')}
                    className="flex-1"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Bắt đầu xử lý
                  </Button>
                )}
                {(selectedComplaint.status === 'pending' || selectedComplaint.status === 'processing') && (
                  <>
                    <Button
                      onClick={() => handleUpdateStatus(selectedComplaint.id, 'resolved', response)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Giải quyết
                    </Button>
                    <Button
                      onClick={() => handleUpdateStatus(selectedComplaint.id, 'rejected', response)}
                      variant="destructive"
                      className="flex-1"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Từ chối
                    </Button>
                  </>
                )}
                {(selectedComplaint.status === 'resolved' || selectedComplaint.status === 'rejected') && (
                  <Button
                    onClick={() => handleUpdateStatus(selectedComplaint.id, 'processing')}
                    variant="outline"
                    className="flex-1"
                  >
                    Mở lại
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
