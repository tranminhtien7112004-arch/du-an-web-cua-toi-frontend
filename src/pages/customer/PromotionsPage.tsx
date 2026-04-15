import { useState, useEffect } from 'react';
import { Tag, Percent, Gift, Calendar, Copy, CheckCircle } from 'lucide-react';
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

const PromotionsPage = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    try {
      const response = await promotionsAPI.getAvailable();
      setPromotions(response.data);
    } catch (error: any) {
      toast.error('Không thể tải khuyến mãi');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Đã sao chép mã: ${code}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getDiscountText = (promo: Promotion) => {
    if (promo.discount_type === 'percentage') {
      return `Giảm ${promo.discount_value}%`;
    } else {
      return `Giảm ${promo.discount_value.toLocaleString('vi-VN')}đ`;
    }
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
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Gift className="h-8 w-8 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-800">Khuyến Mãi</h1>
          </div>
          <p className="text-gray-600">Các mã giảm giá đang có hiệu lực</p>
        </div>

        {/* Promotions Grid */}
        {promotions.length === 0 ? (
          <div className="text-center py-20">
            <Gift className="h-24 w-24 text-gray-300 mx-auto mb-6" />
            <p className="text-xl text-gray-500 mb-2">Hiện chưa có khuyến mãi nào</p>
            <p className="text-gray-400">Các chương trình khuyến mãi sẽ được cập nhật sớm</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promotions.map((promo) => (
              <div
                key={promo.id}
                className="bg-gradient-to-br from-orange-50 to-white border-2 border-orange-200 rounded-xl p-6 hover:shadow-lg transition-shadow relative overflow-hidden"
              >
                {/* Background decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
                
                {/* Discount Badge */}
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {getDiscountText(promo)}
                </div>

                {/* Content */}
                <div className="relative">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 pr-20">{promo.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{promo.description}</p>

                  {/* Code */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex-1 bg-white border-2 border-dashed border-orange-400 rounded-lg p-3 flex items-center justify-between">
                      <code className="text-orange-600 font-bold text-lg">{promo.code}</code>
                      <button
                        onClick={() => copyCode(promo.code)}
                        className="p-1 hover:bg-orange-100 rounded"
                      >
                        {copiedCode === promo.code ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <Copy className="h-5 w-5 text-orange-500" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Tag className="h-4 w-4" />
                      <span>Đơn tối thiểu: {promo.min_order_amount.toLocaleString('vi-VN')}đ</span>
                    </div>

                    {promo.max_discount_amount && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Percent className="h-4 w-4" />
                        <span>Giảm tối đa: {promo.max_discount_amount.toLocaleString('vi-VN')}đ</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>HSD: {formatDate(promo.end_date)}</span>
                    </div>
                  </div>

                  {/* Usage stats */}
                  {promo.usage_limit && (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Đã dùng: {promo.usage_count} / {promo.usage_limit}</span>
                        <span>{Math.round((promo.usage_count / promo.usage_limit) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full"
                          style={{ width: `${Math.min((promo.usage_count / promo.usage_limit) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* CTA Button */}
                  <button
                    onClick={() => copyCode(promo.code)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition-colors"
                  >
                    Sao chép mã
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How to use section */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Cách sử dụng mã khuyến mãi</h2>
          <ol className="space-y-2 text-gray-700">
            <li>1. Sao chép mã khuyến mãi bạn muốn sử dụng</li>
            <li>2. Thêm món ăn vào giỏ hàng và tiến hành đặt hàng</li>
            <li>3. Nhập mã khuyến mãi vào ô "Mã giảm giá" trước khi thanh toán</li>
            <li>4. Nhấn "Áp dụng" để giảm giá cho đơn hàng</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default PromotionsPage;
