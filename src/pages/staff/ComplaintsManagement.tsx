import { useState, useEffect } from 'react';
import { MessageSquare, Send, AlertCircle, CheckCircle, Clock, XCircle, Filter } from 'lucide-react';
import { complaintsAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

interface Complaint {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  user_phone: string;
  order_id: number | null;
  subject: string;
  description: string;
  status: string;
  priority: string;
  response: string | null;
  resolved_by: number | null;
  resolver_name: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

const ComplaintsManagement = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [responseText, setResponseText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  useEffect(() => {
    loadData();
  }, [statusFilter, priorityFilter]);

  const loadData = async () => {
    try {
      const [complaintsRes, statsRes] = await Promise.all([
        complaintsAPI.getAll({ status: statusFilter || undefined, priority: priorityFilter || undefined }),
        complaintsAPI.getStats()
      ]);
      setComplaints(complaintsRes.data);
      setStats(statsRes.data);
    } catch (error: any) {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (complaintId: number) => {
    if (!responseText.trim()) {
      toast.error('Vui lòng nhập nội dung phản hồi');
      return;
    }

    try {
      await complaintsAPI.respond(complaintId, { response: responseText });
      toast.success('Đã gửi phản hồi');
      setResponseText('');
      setSelectedComplaint(null);
      loadData();
    } catch (error: any) {
      toast.error('Không thể gửi phản hồi');
    }
  };

  const handleResolve = async (complaintId: number) => {
    try {
      await complaintsAPI.resolve(complaintId, responseText ? { response: responseText } : undefined);
      toast.success('Đã giải quyết khiếu nại');
      setResponseText('');
      setSelectedComplaint(null);
      loadData();
    } catch (error: any) {
      toast.error('Không thể giải quyết');
    }
  };

  const handleClose = async (complaintId: number) => {
    if (!confirm('Đóng khiếu nại này?')) return;
    
    try {
      await complaintsAPI.close(complaintId);
      toast.success('Đã đóng khiếu nại');
      setSelectedComplaint(null);
      loadData();
    } catch (error: any) {
      toast.error('Không thể đóng');
    }
  };

  const handlePriorityChange = async (complaintId: number, priority: string) => {
    try {
      await complaintsAPI.updatePriority(complaintId, { priority });
      toast.success('Đã cập nhật mức độ ưu tiên');
      loadData();
    } catch (error: any) {
      toast.error('Không thể cập nhật');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800', text: 'Chờ xử lý' },
      in_progress: { icon: AlertCircle, color: 'bg-blue-100 text-blue-800', text: 'Đang xử lý' },
      resolved: { icon: CheckCircle, color: 'bg-green-100 text-green-800', text: 'Đã giải quyết' },
      closed: { icon: XCircle, color: 'bg-gray-100 text-gray-800', text: 'Đã đóng' }
    };
    
    const badge = badges[status as keyof typeof badges] || badges.pending;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {badge.text}
      </span>
    );
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'text-gray-500',
      medium: 'text-blue-500',
      high: 'text-orange-500',
      urgent: 'text-red-500'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-500';
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
    </div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <MessageSquare className="h-7 w-7 text-orange-500" />
          Quản Lý Khiếu Nại
        </h1>
        <p className="text-gray-600 mt-1">Xử lý khiếu nại từ khách hàng</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white border rounded-lg p-4">
            <p className="text-gray-600 text-sm">Tổng số</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-700 text-sm">Chờ xử lý</p>
            <p className="text-2xl font-bold text-yellow-800">{stats.pending}</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-700 text-sm">Đang xử lý</p>
            <p className="text-2xl font-bold text-blue-800">{stats.in_progress}</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700 text-sm">Đã giải quyết</p>
            <p className="text-2xl font-bold text-green-800">{stats.resolved}</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">Khẩn cấp</p>
            <p className="text-2xl font-bold text-red-800">{stats.urgent_pending}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border rounded-lg p-4 mb-6">
        <div className="flex items-center gap-4">
          <Filter className="h-5 w-5 text-gray-400" />
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xử lý</option>
            <option value="in_progress">Đang xử lý</option>
            <option value="resolved">Đã giải quyết</option>
            <option value="closed">Đã đóng</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Tất cả mức độ</option>
            <option value="low">Thấp</option>
            <option value="medium">Trung bình</option>
            <option value="high">Cao</option>
            <option value="urgent">Khẩn cấp</option>
          </select>
        </div>
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {complaints.length === 0 ? (
          <div className="bg-gray-50 rounded-xl text-center py-12 text-gray-500">
            Không có khiếu nại nào
          </div>
        ) : (
          complaints.map((complaint) => (
            <div key={complaint.id} className="bg-white border rounded-xl overflow-hidden">
              {/* Header */}
              <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="font-bold text-gray-800">#{complaint.id}</span>
                  {getStatusBadge(complaint.status)}
                  <select
                    value={complaint.priority}
                    onChange={(e) => handlePriorityChange(complaint.id, e.target.value)}
                    className={`px-2 py-1 border rounded text-sm font-medium ${getPriorityColor(complaint.priority)}`}
                  >
                    <option value="low">🔵 Thấp</option>
                    <option value="medium">🟡 Trung bình</option>
                    <option value="high">🟠 Cao</option>
                    <option value="urgent">🔴 Khẩn cấp</option>
                  </select>
                  <span className="text-sm text-gray-500">
                    {new Date(complaint.created_at).toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-4">
                <h3 className="text-lg font-bold text-gray-800 mb-2">{complaint.subject}</h3>
                
                <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-gray-600">Khách hàng:</span>
                    <p className="font-medium">{complaint.user_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium">{complaint.user_email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">SĐT:</span>
                    <p className="font-medium">{complaint.user_phone}</p>
                  </div>
                </div>

                {complaint.order_id && (
                  <div className="mb-4 text-sm">
                    <span className="text-gray-600">Đơn hàng: </span>
                    <span className="font-medium">#{complaint.order_id}</span>
                  </div>
                )}

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-gray-700 whitespace-pre-wrap">{complaint.description}</p>
                </div>

                {/* Response */}
                {complaint.response && (
                  <div className="border-t pt-4 mb-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Phản hồi từ {complaint.resolver_name}</strong>
                        {complaint.resolved_at && (
                          <span className="ml-2">• {new Date(complaint.resolved_at).toLocaleString('vi-VN')}</span>
                        )}
                      </p>
                      <p className="text-gray-700 whitespace-pre-wrap">{complaint.response}</p>
                    </div>
                  </div>
                )}

                {/* Response Form */}
                {selectedComplaint?.id === complaint.id && complaint.status !== 'closed' && (
                  <div className="border-t pt-4">
                    <textarea
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder="Nhập phản hồi của bạn..."
                      className="w-full px-4 py-2 border rounded-lg mb-3"
                      rows={4}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRespond(complaint.id)}
                        className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                      >
                        <Send className="h-4 w-4" />
                        Gửi phản hồi
                      </button>
                      <button
                        onClick={() => handleResolve(complaint.id)}
                        className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Giải quyết
                      </button>
                      <button
                        onClick={() => { setSelectedComplaint(null); setResponseText(''); }}
                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              {complaint.status !== 'closed' && (
                <div className="bg-gray-50 px-6 py-3 border-t flex gap-2">
                  {!selectedComplaint && (
                    <button
                      onClick={() => setSelectedComplaint(complaint)}
                      className="text-blue-600 hover:underline text-sm font-medium"
                    >
                      Phản hồi
                    </button>
                  )}
                  {complaint.status === 'resolved' && (
                    <button
                      onClick={() => handleClose(complaint.id)}
                      className="text-gray-600 hover:underline text-sm font-medium"
                    >
                      Đóng khiếu nại
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ComplaintsManagement;
