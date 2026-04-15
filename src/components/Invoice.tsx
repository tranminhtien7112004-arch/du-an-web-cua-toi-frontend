import React from 'react';
import { FileText, Printer } from 'lucide-react';

interface InvoiceProps {
  order: any;
  restaurant?: {
    name: string;
    address: string;
    phone: string;
    tax_code?: string;
  };
}

const Invoice: React.FC<InvoiceProps> = ({ 
  order,
  restaurant = {
    name: 'Nhà Hàng Đặc Sản',
    address: '123 Đường ABC, Quận 1, TP.HCM',
    phone: '0123 456 789',
    tax_code: '0123456789'
  }
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto bg-white">
      {/* Print Button */}
      <div className="no-print mb-4 flex justify-end">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Printer className="h-5 w-5" />
          In hóa đơn
        </button>
      </div>

      {/* Invoice Content */}
      <div className="invoice-content p-8 border border-gray-300">
        {/* Header */}
        <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
          <h1 className="text-3xl font-bold text-gray-800">{restaurant.name}</h1>
          <p className="text-sm text-gray-600">{restaurant.address}</p>
          <p className="text-sm text-gray-600">ĐT: {restaurant.phone}</p>
          {restaurant.tax_code && (
            <p className="text-sm text-gray-600">Mã số thuế: {restaurant.tax_code}</p>
          )}
        </div>

        {/* Invoice Title */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <FileText className="h-6 w-6" />
            <h2 className="text-2xl font-bold">HÓA ĐƠN BÁN HÀNG</h2>
          </div>
          {order.invoice_number && (
            <p className="text-sm text-gray-600">Số hóa đơn: {order.invoice_number}</p>
          )}
          <p className="text-sm text-gray-600">
            Ngày: {new Date(order.created_at).toLocaleString('vi-VN')}
          </p>
        </div>

        {/* Customer Info */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm"><strong>Khách hàng:</strong> {order.delivery_name || order.user_name}</p>
            <p className="text-sm"><strong>Điện thoại:</strong> {order.delivery_phone || order.customer_phone}</p>
          </div>
          <div>
            {order.delivery_address && (
              <p className="text-sm"><strong>Địa chỉ giao hàng:</strong><br />{order.delivery_address}</p>
            )}
          </div>
        </div>

        {/* Order Items Table */}
        <table className="w-full mb-6 border-collapse">
          <thead>
            <tr className="border-y-2 border-gray-800">
              <th className="text-left py-2 px-2">STT</th>
              <th className="text-left py-2 px-2">Tên món</th>
              <th className="text-center py-2 px-2">SL</th>
              <th className="text-right py-2 px-2">Đơn giá</th>
              <th className="text-right py-2 px-2">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item: any, index: number) => (
              <tr key={item.id} className="border-b border-gray-300">
                <td className="py-2 px-2">{index + 1}</td>
                <td className="py-2 px-2">{item.dish_name}</td>
                <td className="text-center py-2 px-2">{item.quantity}</td>
                <td className="text-right py-2 px-2">{item.price.toLocaleString('vi-VN')}đ</td>
                <td className="text-right py-2 px-2">{item.subtotal.toLocaleString('vi-VN')}đ</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary */}
        <div className="flex justify-end mb-6">
          <div className="w-1/2">
            <div className="flex justify-between py-1">
              <span>Tạm tính:</span>
              <span className="font-semibold">{(order.subtotal || order.total_amount).toLocaleString('vi-VN')}đ</span>
            </div>
            
            {order.promotion_discount > 0 && (
              <div className="flex justify-between py-1 text-green-600">
                <span>Giảm giá ({order.promotion_code}):</span>
                <span className="font-semibold">-{order.promotion_discount.toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            
            {order.loyalty_points_used > 0 && (
              <div className="flex justify-between py-1 text-green-600">
                <span>Điểm thưởng ({order.loyalty_points_used} điểm):</span>
                <span className="font-semibold">-{(order.loyalty_points_used * 1000).toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            
            {order.tax > 0 && (
              <div className="flex justify-between py-1">
                <span>Thuế VAT:</span>
                <span className="font-semibold">{order.tax.toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            
            <div className="flex justify-between py-2 border-t-2 border-gray-800 text-lg font-bold">
              <span>Tổng cộng:</span>
              <span className="text-red-600">{(order.final_amount || order.total_amount).toLocaleString('vi-VN')}đ</span>
            </div>
            
            <div className="flex justify-between py-1 text-sm">
              <span>Phương thức thanh toán:</span>
              <span>{order.payment_method === 'vnpay' ? 'VNPay' : order.payment_method === 'cash' ? 'Tiền mặt' : 'Khác'}</span>
            </div>
            
            <div className="flex justify-between py-1 text-sm">
              <span>Trạng thái thanh toán:</span>
              <span className={order.payment_status === 'paid' ? 'text-green-600 font-semibold' : 'text-orange-600'}>
                {order.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="mb-6 p-3 bg-gray-50 rounded">
            <p className="text-sm"><strong>Ghi chú:</strong> {order.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-gray-300">
          <div className="grid grid-cols-2 gap-8 text-center">
            <div>
              <p className="font-semibold mb-8">Người bán hàng</p>
              <p className="text-sm text-gray-500">(Ký, ghi rõ họ tên)</p>
            </div>
            <div>
              <p className="font-semibold mb-8">Khách hàng</p>
              <p className="text-sm text-gray-500">(Ký, ghi rõ họ tên)</p>
            </div>
          </div>
        </div>

        {/* Thank you message */}
        <div className="text-center mt-8 text-sm text-gray-600">
          <p>Cảm ơn quý khách! Hẹn gặp lại!</p>
          {order.loyalty_points_earned > 0 && (
            <p className="text-green-600 font-semibold mt-2">
              🎁 Bạn đã nhận {order.loyalty_points_earned} điểm thưởng từ đơn hàng này!
            </p>
          )}
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .invoice-content, .invoice-content * {
            visibility: visible;
          }
          .invoice-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Invoice;
