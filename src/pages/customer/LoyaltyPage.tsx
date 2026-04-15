import { useState, useEffect } from 'react';
import { Award, TrendingUp, Gift, Star, Crown, Medal, Sparkles, History } from 'lucide-react';
import { loyaltyAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

interface LoyaltyProfile {
  user_id: number;
  name: string;
  loyalty_points: number;
  loyalty_tier: string;
  total_spent: number;
  next_tier: string | null;
  amount_to_next_tier: number;
  points_value_vnd: number;
}

interface Transaction {
  id: number;
  points: number;
  transaction_type: string;
  description: string;
  balance_after: number;
  created_at: string;
}

const LoyaltyPage = () => {
  const [profile, setProfile] = useState<LoyaltyProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileRes, transactionsRes] = await Promise.all([
        loyaltyAPI.getProfile(),
        loyaltyAPI.getTransactions()
      ]);
      setProfile(profileRes.data);
      setTransactions(transactionsRes.data);
    } catch (error: any) {
      toast.error('Không thể tải thông tin tích điểm');
    } finally {
      setLoading(false);
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return <Medal className="h-8 w-8 text-orange-700" />;
      case 'silver': return <Medal className="h-8 w-8 text-gray-400" />;
      case 'gold': return <Award className="h-8 w-8 text-yellow-500" />;
      case 'platinum': return <Crown className="h-8 w-8 text-purple-500" />;
      default: return <Star className="h-8 w-8" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'from-orange-100 to-orange-50 border-orange-300';
      case 'silver': return 'from-gray-100 to-gray-50 border-gray-300';
      case 'gold': return 'from-yellow-100 to-yellow-50 border-yellow-300';
      case 'platinum': return 'from-purple-100 to-purple-50 border-purple-300';
      default: return 'from-gray-100 to-gray-50 border-gray-300';
    }
  };

  const getTierName = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'Đồng';
      case 'silver': return 'Bạc';
      case 'gold': return 'Vàng';
      case 'platinum': return 'Bạch Kim';
      default: return tier;
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earn_order': return '🎁';
      case 'spend_discount': return '💰';
      case 'admin_adjust': return '⚙️';
      case 'bonus': return '🎉';
      default: return '📝';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Không thể tải thông tin tích điểm</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="h-8 w-8 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-800">Khách Hàng Thân Thiết</h1>
          </div>
          <p className="text-gray-600">Tích điểm và nhận ưu đãi</p>
        </div>

      {/* Tier Card */}
      <div className={`bg-gradient-to-br ${getTierColor(profile.loyalty_tier)} border-2 rounded-2xl p-8 mb-8 relative overflow-hidden`}>
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -mr-32 -mt-32 opacity-30"></div>
        
        <div className="relative">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {getTierIcon(profile.loyalty_tier)}
                <h2 className="text-2xl font-bold text-gray-800">Hạng {getTierName(profile.loyalty_tier)}</h2>
              </div>
              <p className="text-gray-600">Xin chào, {profile.name}!</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Tổng chi tiêu</p>
              <p className="text-2xl font-bold text-gray-800">{profile.total_spent.toLocaleString('vi-VN')}đ</p>
            </div>
          </div>

          {/* Points Display */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-600">Điểm hiện có</p>
                <Gift className="h-5 w-5 text-orange-500" />
              </div>
              <p className="text-4xl font-bold text-orange-600">{profile.loyalty_points}</p>
              <p className="text-sm text-gray-500 mt-1">
                ≈ {profile.points_value_vnd.toLocaleString('vi-VN')}đ
              </p>
            </div>

            {profile.next_tier && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-600">Đến hạng {getTierName(profile.next_tier)}</p>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {profile.amount_to_next_tier.toLocaleString('vi-VN')}đ
                </p>
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          (profile.total_spent / (profile.total_spent + profile.amount_to_next_tier)) * 100,
                          100
                        )}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Benefits */}
          <div className="bg-white bg-opacity-70 rounded-xl p-4">
            <p className="font-semibold text-gray-700 mb-2">🎁 Quyền lợi của bạn:</p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
              <li>• Tích 1 điểm cho mỗi 1,000đ chi tiêu</li>
              <li>• Tích 20 điểm/khách khi đặt bàn hoàn thành</li>
              <li>• Đổi điểm lấy giảm giá (1 điểm = 1,000đ)</li>
              {profile.loyalty_tier === 'gold' && <li>• Giảm 10% tất cả đơn hàng</li>}
              {profile.loyalty_tier === 'platinum' && <li>• Giảm 15% + Ưu tiên phục vụ</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* Transaction History Toggle */}
      <div className="mb-4">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-semibold"
        >
          <History className="h-5 w-5" />
          {showHistory ? 'Ẩn lịch sử giao dịch' : 'Xem lịch sử giao dịch'}
        </button>
      </div>

      {/* Transaction History */}
      {showHistory && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <h3 className="font-bold text-gray-800">Lịch sử tích điểm</h3>
          </div>
          
          {transactions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Chưa có giao dịch nào
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {transactions.map((trans) => (
                <div key={trans.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="text-2xl">{getTransactionIcon(trans.transaction_type)}</span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{trans.description}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(trans.created_at).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${trans.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trans.points > 0 ? '+' : ''}{trans.points}
                      </p>
                      <p className="text-xs text-gray-500">Số dư: {trans.balance_after}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-bold text-gray-800 mb-3">💡 Cách tích điểm</h3>
        <ul className="space-y-2 text-gray-700 text-sm">
          <li>• Tích 1 điểm cho mỗi 10,000đ chi tiêu qua đơn hàng</li>
          <li>• Điểm sẽ được cộng tự động sau khi hoàn thành đơn hàng</li>
          <li>• Sử dụng điểm để đổi lấy giảm giá: 1 điểm = 10,000đ</li>
          <li>• Hạng thành viên được nâng cấp dựa trên tổng chi tiêu</li>
          <li>• Điểm không có hạn sử dụng</li>
        </ul>
      </div>
      </div>
    </div>
  );
};

export default LoyaltyPage;
