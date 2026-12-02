import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/index.js';
import { useAction, useOne } from '../hooks/index.js';
import { money } from '../lib/format.js';
import { Alert, Button, Card, ErrorState, KeyValue, Loading, StatusBadge } from '../components/ui/index.jsx';

/** Trang thanh toán mô phỏng (dev): khách xác nhận để chuyển PENDING → SUCCEEDED. */
export default function PaymentCheckout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, isLoading, error, refetch } = useOne(['payments', id], () => api.payments.get(id), Boolean(id));
  const confirm = useAction(api.payments.confirmMock, {
    invalidate: ['payments', 'bookings', 'invoices', 'billing', 'dashboard'],
    success: 'Đã xác nhận thanh toán',
    onSuccess: () => refetch(),
  });

  if (isLoading) return <div className="p-10"><Loading /></div>;
  if (error) return <div className="p-10"><ErrorState error={error} onRetry={refetch} /></div>;

  const paid = p.status === 'SUCCEEDED';
  const failed = p.status === 'FAILED' || p.status === 'CANCELLED';

  return (
    <div className="mx-auto max-w-md p-6">
      <Card>
        <div className="space-y-4 p-6">
          <h1 className="text-lg font-semibold">Thanh toán đơn hàng</h1>
          {paid
            ? <Alert tone="success">Thanh toán đã thành công. Số dư đã được cập nhật.</Alert>
            : failed
              ? <Alert tone="danger">Thanh toán thất bại hoặc đã hủy.</Alert>
              : <Alert tone="info">Vui lòng xác nhận để hoàn tất thanh toán (bản mô phỏng).</Alert>}
          <KeyValue cols={1} items={[
            ['Mã giao dịch', p.transactionReference],
            ['Số tiền', money(p.amountMinor, p.currency)],
            ['Trạng thái', <StatusBadge key="s" status={p.status} />],
          ]} />
          {!paid && !failed && <Button loading={confirm.loading} onClick={() => confirm.run(id)}>Xác nhận thanh toán (giả lập)</Button>}
          {paid && <Button variant="secondary" onClick={() => navigate('/my/bookings')}>Về danh sách đặt phòng</Button>}
        </div>
      </Card>
    </div>
  );
}