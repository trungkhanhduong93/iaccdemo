// Hướng dẫn nhanh các màn Bán hàng (T673, QD86), soạn cho chủ quán gói Standard. Khung đọc ở src/ui/HuongDanNhanh.tsx
import type { HuongDanMan } from '../../ui/HuongDanNhanh'

export const huongDan: Record<string, HuongDanMan> = {
  '3-1-1': {
    goi: ['S'],
    muc: 'Mỗi hoá đơn bán trên máy POS FABi tự về đây thành một chứng từ, không cần nhập tay.',
    buoc: [
      { chu: 'Chọn thời gian, bấm Lọc để xem hoá đơn trong khoảng đó.', o: 'loc', dt: 'Chọn thời gian ở hàng lọc để xem hoá đơn trong khoảng đó.' },
      { chu: 'Bấm số chứng từ để xem từng món đã bán, in phiếu.', o: 'bang', dt: 'Chạm vào hoá đơn để xem từng món đã bán, in phiếu.' },
      { chu: 'Số Tổng cộng dưới bảng là tổng tiền các hoá đơn đang lọc. Đối chiếu với báo cáo bán hàng trên máy POS.', o: 'tong', dt: 'Thẻ Tổng cộng phía trên là tổng tiền các hoá đơn đang lọc. Đối chiếu với báo cáo bán hàng trên máy POS.' },
      // Gói Standard bỏ nút Đồng bộ (T1001, QD125): hoá đơn tự về, kế toán tích chọn rồi tạo phiếu xuất kho bán hàng (T1007, T1009)
      { chu: 'Tích ô đầu dòng các hoá đơn cần trừ kho.', o: 'bang', web: true },
      { chu: 'Bấm Tạo xuất kho BH. Máy lập phiếu xuất kho cho hàng có theo dõi tồn kho trong các hoá đơn đã tích.', o: 'xkbh', web: true },
      { chu: 'Xem phiếu vừa lập ở tab Xuất kho bán hàng, sổ doanh thu ở tab Báo cáo.', o: 'tab' },
    ],
    luuY: [
      'Số chứng từ là số kế toán dãy XB, vd XB2610-0001. Mã hoá đơn là mã trên FABi, dùng để tra lại trên máy POS.',
      'Còn hoá đơn chưa xuất kho thì trên bảng hiện dòng cảnh báo nền vàng. Bấm vào để xem hoá đơn nào, vì sao chưa xuất.',
      'Tích cả hoá đơn đã xuất kho thì máy hỏi lại. Đồng ý thì máy lập lại phiếu xuất kho, giữ số phiếu cũ.',
    ],
    soDo: [
      [{ k: 'tab', ten: 'Bán hàng POS · Xuất kho bán hàng · Báo cáo', kieu: 'tab' }],
      [{ k: 'loc', ten: 'Thời gian, Lọc', rong: 3 }, { k: 'xkbh', ten: 'Tạo xuất kho BH, Excel', kieu: 'nut' }],
      [{ k: 'bang', ten: 'Hoá đơn bán từ FABi', kieu: 'bang' }],
      [{ k: 'tong', ten: 'Tổng tiền, chuyển trang' }],
    ],
  },
}
