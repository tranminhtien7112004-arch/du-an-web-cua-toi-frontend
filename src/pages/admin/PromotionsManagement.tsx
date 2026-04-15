import { useState, useEffect } from 'react';
import { Tag, Plus, Edit, Trash2, BarChart3 } from 'lucide-react';
import { promotionsAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

interface Promotion {
  id: number;
  code: string;
  name: string;
  description: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  usage_count: number;
  start_date: string;
  end_date: string;
  status: string;
}

const PromotionsManagement = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 0,
    min_order_amount: 0,
    max_discount_amount: '',
    usage_limit: '',
    start_date: '',
    end_date: '',
    status: 'active'
  });

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    try {
      const response = await promotionsAPI.getAll();
      setPromotions(response.data);
    } catch (error: any) {
      toast.error('Không thể tải danh sách khuyến mãi');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data = {
        ...formData,
        discount_value: parseFloat(formData.discount_value.toString()),
        min_order_amount: parseFloat(formData.min_order_amount.toString()),
        max_discount_amount: formData.max_discount_amount ? parseFloat(formData.max_discount_amount) : null,
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
      };

      if (editing) {
        await promotionsAPI.update(editing.id, data);
        toast.success('Cập nhật khuyến mãi thành công');
      } else {
        await promotionsAPI.create(data);
        toast.success('Tạo khuyến mãi thành công');
      }
      
      setShowForm(false);
      setEditing(null);
      resetForm();
      loadPromotions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (promo: Promotion) => {
    setEditing(promo);
    setFormData({
      code: promo.code,
      name: promo.name,
      description: promo.description,
      discount_type: promo.discount_type,
      discount_value: promo.discount_value,
      min_order_amount: promo.min_order_amount,
      max_discount_amount: promo.max_discount_amount?.toString() || '',
      usage_limit: promo.usage_limit?.toString() || '',
      start_date: promo.start_date.slice(0, 16),
      end_date: promo.end_date.slice(0, 16),
      status: promo.status
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa khuyến mãi này?')) return;
    
    try {
      await promotionsAPI.delete(id);
      toast.success('Xóa thành công');
      loadPromotions();
    } catch (error: any) {
      toast.error('Không thể xóa');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      discount_type: 'percentage',
      discount_value: 0,
      min_order_amount: 0,
      max_discount_amount: '',
      usage_limit: '',
      start_date: '',
      end_date: '',
      status: 'active'
    });
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      expired: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100';
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
    </div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Tag className="h-7 w-7 text-orange-500" />
            Quản Lý Khuyến Mãi
          </h1>
          <p className="text-gray-600 mt-1">Tạo và quản lý mã giảm giá</p>
        </div>
        
        <button
          onClick={() => { setShowForm(!showForm); setEditing(null); resetForm(); }}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
        >
          <Plus className="h-5 w-5" />
          Tạo khuyến mãi
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">{editing ? 'Sửa' : 'Tạo'} Khuyến Mãi</h2>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Mã khuyến mãi *</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border rounded-lg"
                required
                disabled={!!editing}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Tên khuyến mãi *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Mô tả</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                rows={2}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Loại giảm giá *</label>
              <select
                value={formData.discount_type}
                onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="percentage">Phần trăm (%)</option>
                <option value="fixed_amount">Số tiền cố định (đ)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Giá trị giảm * {formData.discount_type === 'percentage' ? '(%)' : '(đ)'}
              </label>
              <input
                type="number"
                value={formData.discount_value}
                onChange={(e) => setFormData({ ...formData, discount_value: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Đơn hàng tối thiểu (đ)</label>
              <input
                type="number"
                value={formData.min_order_amount}
                onChange={(e) => setFormData({ ...formData, min_order_amount: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Giảm tối đa (đ)</label>
              <input
                type="number"
                value={formData.max_discount_amount}
                onChange={(e) => setFormData({ ...formData, max_discount_amount: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Số lần sử dụng (để trống = không giới hạn)</label>
              <input
                type="number"
                value={formData.usage_limit}
                onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Ngày bắt đầu *</label>
              <input
                type="datetime-local"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Ngày kết thúc *</label>
              <input
                type="datetime-local"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Trạng thái</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="active">Kích hoạt</option>
                <option value="inactive">Tạm dừng</option>
              </select>
            </div>

            <div className="col-span-2 flex gap-3">
              <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg">
                {editing ? 'Cập nhật' : 'Tạo mới'}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setEditing(null); resetForm(); }}
                className="border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">Mã</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Tên</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Giảm giá</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Đơn tối thiểu</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Sử dụng</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Trạng thái</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {promotions.map((promo) => (
              <tr key={promo.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <code className="bg-orange-100 text-orange-800 px-2 py-1 rounded font-mono text-sm">
                    {promo.code}
                  </code>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <div className="font-medium">{promo.name}</div>
                    <div className="text-xs text-gray-500">{promo.description}</div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {promo.discount_type === 'percentage' 
                    ? `${promo.discount_value}%`
                    : `${promo.discount_value.toLocaleString('vi-VN')}đ`
                  }
                </td>
                <td className="px-4 py-3">{promo.min_order_amount.toLocaleString('vi-VN')}đ</td>
                <td className="px-4 py-3">
                  {promo.usage_count} / {promo.usage_limit || '∞'}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadge(promo.status)}`}>
                    {promo.status === 'active' ? 'Kích hoạt' : promo.status === 'inactive' ? 'Tạm dừng' : 'Hết hạn'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleEdit(promo)}
                      className="p-1 hover:bg-blue-100 rounded"
                    >
                      <Edit className="h-4 w-4 text-blue-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(promo.id)}
                      className="p-1 hover:bg-red-100 rounded"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {promotions.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Chưa có khuyến mãi nào
          </div>
        )}
      </div>
    </div>
  );
};

export default PromotionsManagement;
