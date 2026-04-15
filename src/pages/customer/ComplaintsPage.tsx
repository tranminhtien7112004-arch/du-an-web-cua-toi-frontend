import { useState, useEffect } from 'react';
import { MessageSquare, Send, AlertCircle, CheckCircle, Clock, XCircle, Plus } from 'lucide-react';
import { complaintsAPI, customerAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

interface Complaint {
  id: number;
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

const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    order_id: '',
    priority: 'medium'
  });

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    try {
      const [complaintsRes, ordersRes] = await Promise.all([
        complaintsAPI.getMy(statusFilter || undefined),
        customerAPI.getOrders()
      ]);
      setComplaints(Array.isArray(complaintsRes.data) ? complaintsRes.data : complaintsRes.data.complaints || []);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : ordersRes.data.orders || []);
    } catch {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subject.trim() || !formData.description.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      await complaintsAPI.create({
        subject: formData.subject,
        description: formData.description,
        order_id: formData.order_id ? parseInt(formData.order_id) : undefined,
        priority: formData.priority
      });
      
      toast.success('Gửi khiếu nại thành công');
      setShowForm(false);
      setFormData({ subject: '', description: '', order_id: '', priority: 'medium' });
      loadData();
    } catch {
      toast.error('Không thể gửi khiếu nại');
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
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <MessageSquare className="h-8 w-8 text-orange-500" />
              <h1 className="text-3xl font-bold text-gray-800">Liên Hệ & Khiếu Nại</h1>
            </div>
            <p className="text-gray-600">Gửi phản hồi hoặc khiếu nại của bạn</p>
          </div>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="h-5 w-5" />
          Gửi khiếu nại mới
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Gửi khiếu nại mới</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tiêu đề <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Vấn đề bạn gặp phải..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Liên quan đến đơn hàng (tùy chọn)
              </label>
              <select
                value={formData.order_id}
                onChange={(e) => setFormData({ ...formData, order_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Không liên quan đến đơn hàng cụ thể</option>
                {orders.map((order) => (
                  <option key={order.id} value={order.id}>
                    Đơn #{order.id} - {new Date(order.created_at).toLocaleDateString('vi-VN')} ({order.total_amount.toLocaleString('vi-VN')}đ)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mức độ ưu tiên
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
                <option value="urgent">Khẩn cấp</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mô tả chi tiết <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Mô tả chi tiết vấn đề của bạn..."
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg transition-colors"
              >
                <Send className="h-4 w-4" />
                Gửi khiếu nại
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {['', 'pending', 'in_progress', 'resolved', 'closed'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              statusFilter === status
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {status === '' ? 'Tất cả' : getStatusBadge(status).props.children[1]}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      {complaints.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Chưa có khiếu nại nào</p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((complaint) => (
            <div
              key={complaint.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-800">{complaint.subject}</h3>
                    {getStatusBadge(complaint.status)}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>#{complaint.id}</span>
                    <span>{new Date(complaint.created_at).toLocaleString('vi-VN')}</span>
                    {complaint.order_id && <span>Đơn hàng #{complaint.order_id}</span>}
                    <span className={`font-medium ${getPriorityColor(complaint.priority)}`}>
                      {complaint.priority === 'low' && '🔵 Thấp'}
                      {complaint.priority === 'medium' && '🟡 Trung bình'}
                      {complaint.priority === 'high' && '🟠 Cao'}
                      {complaint.priority === 'urgent' && '🔴 Khẩn cấp'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-gray-700 whitespace-pre-wrap">{complaint.description}</p>
              </div>

              {/* Response */}
              {complaint.response && (
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">
                        <strong>Phản hồi từ {complaint.resolver_name || 'Nhân viên'}</strong>
                        {complaint.resolved_at && (
                          <span className="ml-2">• {new Date(complaint.resolved_at).toLocaleString('vi-VN')}</span>
                        )}
                      </p>
                      <p className="text-gray-700 whitespace-pre-wrap">{complaint.response}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};

export default ComplaintsPage;
