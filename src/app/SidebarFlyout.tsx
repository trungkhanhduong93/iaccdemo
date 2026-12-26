import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { ModuleDef } from '../modules/types'
import { useSession, goiChinhGanNhan } from './session'
import { goiMoi } from './trai-nghiem'
import { hienMan, maKhoa, moDuoc, timMan } from './registry'
import { GOI, minGoi } from './plan'
import { Icon } from '../ui/Icon'
import { Pk } from '../ui/Page'
import { heSoZoom } from '../ui/zoom'
import { useThaoTacNhanh } from './thaoTacNhanh'
import { TuyChinhThaoTac } from './TuyChinhThaoTac'

export interface FlyoutItem {
  ten: string
  di: string
  icon?: string
  khoa?: boolean
  ma?: string
  /** Hiện kể cả khi màn bị ẩn khỏi thanh tab của phân hệ gốc */
  hienDu?: boolean
}

export interface FlyoutData {
  trai: { tieuDe: string; items: FlyoutItem[] }
  phai: { tieuDe: string; items: FlyoutItem[] }
}

export const FLYOUT_CONFIG: Record<string, FlyoutData> = {
  'home': {
    trai: {
      tieuDe: 'Nghiệp vụ thường dùng',
      items: [
        { ten: 'Bán hàng', di: '/app/ban-hang/3-1-1' },
        { ten: 'Mua hàng', di: '/app/mua-hang/4-1-1' },
        { ten: 'Thu chi', di: '/app/tien/2-1-1' },
        { ten: 'Nhập, xuất kho', di: '/app/kho/5-1-1' },
        { ten: 'Kê khai thuế', di: '/app/thue/6-1-1' },
      ],
    },
    phai: {
      tieuDe: 'Báo cáo & Sổ sách',
      items: [
        { ten: 'Sổ quỹ tiền mặt', di: '/app/tien/2-2-1' },
        { ten: 'Sổ doanh thu bán hàng', di: '/app/ban-hang/3-2-5' },
        { ten: 'Báo cáo tài chính', di: '/app/tong-hop/10-2-2' },
        { ten: 'Cảnh báo số liệu', di: '/app/tien-ich/11-6' },
      ],
    },
  },
  'mua-hang': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Đơn mua hàng', di: '/app/mua-hang/4-1-1/moi' },
        { ten: 'Phiếu mua hàng', di: '/app/mua-hang/4-1-1' },
        { ten: 'Hoá đơn mua hàng', di: '/app/mua-hang/4-1-2' },
        { ten: 'Mua hàng qua sơ chế', di: '/app/mua-hang/4-1-3' },
        { ten: 'Mua hàng nội bộ', di: '/app/mua-hang/4-1-7' },
        { ten: 'Trả lại hàng mua', di: '/app/mua-hang/4-1-4' },
        // Tạm ẩn Chi phí mua hàng (4-1-5), Bổ sung hoá đơn (4-1-6)
        { ten: 'Đối chiếu công nợ', di: '/app/tien/2-1-2' },
        { ten: 'Sơ đồ quy trình', di: '/app/mua-hang/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Nhập từ iPOS Inventory', di: '/app/tien-ich/11-3' },
        { ten: 'Nhận hoá đơn đầu vào', di: '/app/tien-ich/11-4' },
        { ten: 'Bảng kê mua hàng', di: '/app/mua-hang/4-2-1' },
        { ten: 'Sổ công nợ phải trả', di: '/app/mua-hang/4-2-2' },
        { ten: 'Nhà cung cấp', di: '/app/danh-muc/1-5' },
        { ten: 'Hàng hoá, vật tư', di: '/app/danh-muc/1-2' },
        { ten: 'Bảng giá mua', di: '/app/danh-muc/1-14' },
        { ten: 'Báo cáo mua hàng', di: '/app/mua-hang/bao-cao' },
      ],
    },
  },
  'ban-hang': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Chứng từ bán hàng', di: '/app/ban-hang/3-1-1' },
        { ten: 'Hoá đơn bán hàng', di: '/app/ban-hang/3-1-2' },
        { ten: 'Bán hàng nội bộ', di: '/app/ban-hang/3-1-3' },
        { ten: 'Hàng bán trả lại', di: '/app/ban-hang/3-1-4' },
        { ten: 'Đối soát với POS', di: '/app/ban-hang/3-2-2' },
        { ten: 'Sơ đồ quy trình', di: '/app/ban-hang/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Khách hàng', di: '/app/danh-muc/1-5' },
        { ten: 'Hàng hoá, món ăn', di: '/app/danh-muc/1-2' },
        { ten: 'Bảng giá bán', di: '/app/danh-muc/1-14' },
        { ten: 'Sổ doanh thu bán hàng', di: '/app/ban-hang/3-2-5' },
        { ten: 'Báo cáo bán hàng', di: '/app/ban-hang/bao-cao' },
      ],
    },
  },
  'tien': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Thu tiền mặt', di: '/app/tien/2-1-1/moi?loai=thu' },
        { ten: 'Chi tiền mặt', di: '/app/tien/2-1-1/moi?loai=chi' },
        { ten: 'Thu ngân hàng', di: '/app/tien/2-1-1/moi?loai=bc' },
        { ten: 'Chi ngân hàng', di: '/app/tien/2-1-1/moi?loai=unc' },
        { ten: 'Chuyển quỹ nội bộ', di: '/app/tien/2-1-1/moi?loai=cq' },
        { ten: 'Thu, chi tiền tổng hợp', di: '/app/tien/2-1-1' },
        { ten: 'Sơ đồ quy trình', di: '/app/tien/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Sổ quỹ tiền mặt', di: '/app/tien/2-2-1' },
        { ten: 'Sổ tiền gửi ngân hàng', di: '/app/tien/2-2-3' },
        { ten: 'Sổ công nợ tổng hợp', di: '/app/tien/2-2-5' },
        { ten: 'Sổ nhật ký chung', di: '/app/tien/2-2-4' },
        { ten: 'Khớp giao dịch ngân hàng', di: '/app/tien-ich/11-8' },
        { ten: 'Quỹ tiền & Tài khoản NH', di: '/app/danh-muc/1-12' },
        { ten: 'Khách hàng, nhà cung cấp', di: '/app/danh-muc/1-5' },
        { ten: 'Báo cáo tiền & ngân hàng', di: '/app/tien/bao-cao' },
      ],
    },
  },
  'kho': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Phiếu nhập kho', di: '/app/kho/5-1-1' },
        { ten: 'Phiếu xuất kho', di: '/app/ban-hang/5-1-2' },
        { ten: 'Phiếu chế biến', di: '/app/kho/5-1-3' },
        { ten: 'Xuất điều chuyển', di: '/app/kho/5-1-4' },
        { ten: 'Nhập điều chuyển', di: '/app/kho/5-1-4-2' },
        { ten: 'Xuất chuyển kho', di: '/app/kho/5-1-4-3' },
        { ten: 'Phiếu sơ chế', di: '/app/kho/5-1-6' },
        { ten: 'Kiểm kê kho', di: '/app/kho/5-1-10' },
        { ten: 'Tính giá vốn xuất kho', di: '/app/kho/5-1-7' },
        { ten: 'Công thức chế biến', di: '/app/kho/9-1-3' },
        { ten: 'Sơ đồ quy trình', di: '/app/kho/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Đồng bộ kho iPOS Inventory', di: '/app/tien-ich/11-3' },
        { ten: 'Thẻ kho chi tiết', di: '/app/kho/5-2-1' },
        { ten: 'Định mức tồn kho', di: '/app/kho/5-1-13' },
        { ten: 'Danh mục kho hàng', di: '/app/danh-muc/1-8' },
        { ten: 'Hàng hoá, nguyên vật liệu', di: '/app/danh-muc/1-2' },
        { ten: 'Báo cáo kho', di: '/app/kho/bao-cao' },
      ],
    },
  },
  'hoa-don': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Hoá đơn điện tử', di: '/app/hoa-don/hddt' },
        { ten: 'Điều chỉnh, thay thế', di: '/app/hoa-don/dieu-chinh' },
        { ten: 'Thông báo sai sót', di: '/app/hoa-don/sai-sot' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Chứng từ bán hàng', di: '/app/ban-hang/3-1-1' },
        { ten: 'Khai báo hoá đơn điện tử', di: '/app/he-thong/cau-hinh' },
        { ten: 'Bảng kê hoá đơn bán ra', di: '/app/thue/6-2-2' },
      ],
    },
  },
  'thue': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Kê khai thuế mua vào', di: '/app/thue/6-1-1' },
        { ten: 'Kê khai thuế bán ra', di: '/app/thue/6-1-2' },
        { ten: 'Bảng kê hoá đơn mua vào', di: '/app/thue/6-2-1' },
        { ten: 'Bảng kê hoá đơn bán ra', di: '/app/thue/6-2-2' },
        { ten: 'Tờ khai thuế GTGT', di: '/app/thue/6-2-3' },
        { ten: 'Sơ đồ quy trình', di: '/app/thue/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Nhận hoá đơn đầu vào', di: '/app/tien-ich/11-4' },
        { ten: 'Nộp tờ khai qua mạng', di: '/app/tien-ich/11-9' },
        { ten: 'Danh mục loại thuế suất', di: '/app/danh-muc/1-11' },
        { ten: 'Báo cáo thuế GTGT', di: '/app/thue/bao-cao' },
      ],
    },
  },
  'tscd': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Danh sách TSCĐ', di: '/app/tscd/7-1-1' },
        { ten: 'Ghi tăng TSCĐ', di: '/app/tscd/7-1-1/moi' },
        { ten: 'Tăng, giảm TSCĐ', di: '/app/tscd/7-1-2' },
        { ten: 'Tính khấu hao TSCĐ', di: '/app/tscd/7-1-3' },
        { ten: 'Đánh giá lại TSCĐ', di: '/app/tscd/7-1-1?viec=dg' },
        { ten: 'Điều chuyển TSCĐ', di: '/app/tscd/7-1-1?viec=dc' },
        { ten: 'Ngừng khấu hao', di: '/app/tscd/7-1-1?viec=ngung' },
        { ten: 'Thanh lý TSCĐ', di: '/app/tscd/7-1-1?viec=tl' },
        { ten: 'Sơ đồ quy trình', di: '/app/tscd/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Sổ tài sản cố định', di: '/app/tscd/7-2-1' },
        { ten: 'Tăng, giảm TSCĐ', di: '/app/tscd/7-2-2' },
        { ten: 'Bảng tính và phân bổ khấu hao', di: '/app/tscd/7-2-5' },
        { ten: 'Danh mục loại TSCĐ', di: '/app/tscd/1-13' },
        { ten: 'Báo cáo tài sản', di: '/app/tscd/bao-cao' },
      ],
    },
  },
  'ccdc': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Danh sách CCDC', di: '/app/ccdc/8-1-1' },
        { ten: 'Ghi tăng CCDC', di: '/app/ccdc/8-1-2/moi?loai=tang' },
        { ten: 'Phân bổ CCDC hằng tháng', di: '/app/ccdc/8-2-3' },
        { ten: 'Điều chuyển CCDC', di: '/app/ccdc/8-1-2/moi?loai=dc' },
        { ten: 'Ghi giảm CCDC', di: '/app/ccdc/8-1-2/moi?loai=giam' },
        { ten: 'Kiểm kê CCDC', di: '/app/ccdc/8-1-3' },
        { ten: 'Sơ đồ quy trình', di: '/app/ccdc/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Bảng phân bổ CCDC', di: '/app/ccdc/8-2-3' },
        { ten: 'Sổ theo dõi CCDC', di: '/app/ccdc/8-2-1' },
        { ten: 'Báo cáo CCDC', di: '/app/ccdc/bao-cao' },
      ],
    },
  },
  'gia-thanh': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Công thức chế biến món', di: '/app/kho/9-1-3' },
        { ten: 'Tính giá vốn NVL', di: '/app/kho/5-1-7' },
        { ten: 'Xuất sản xuất', di: '/app/kho/5-1-3', hienDu: true },
        { ten: 'Nhập sản phẩm', di: '/app/kho/5-1-3-2', hienDu: true },
        { ten: 'Tập hợp chi phí sản xuất', di: '/app/gia-thanh/9-2-1' },
        { ten: 'Phân bổ chi phí chung', di: '/app/gia-thanh/9-1-1' },
        { ten: 'Tính giá thành nhiều cấp', di: '/app/gia-thanh/9-1-2' },
        { ten: 'Quy trình giá thành', di: '/app/gia-thanh/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Báo cáo giá thành món ăn', di: '/app/gia-thanh/9-2-2' },
        { ten: 'Thẻ tính giá thành', di: '/app/kho/5-2-6' },
        { ten: 'Công việc, đơn đoạn', di: '/app/danh-muc/1-7' },
        { ten: 'Báo cáo giá thành', di: '/app/gia-thanh/bao-cao' },
      ],
    },
  },
  'tong-hop': {
    trai: {
      tieuDe: 'Nghiệp vụ',
      items: [
        { ten: 'Chứng từ tổng hợp', di: '/app/tong-hop/10-1-1' },
        { ten: 'Kiểm tra cuối kỳ', di: '/app/tong-hop/10-1-4' },
        { ten: 'Kết chuyển cuối kỳ', di: '/app/tong-hop/10-1-5' },
        { ten: 'Số dư ban đầu', di: '/app/tong-hop/10-1-3' },
        { ten: 'Sơ đồ quy trình', di: '/app/tong-hop/quy-trinh' },
      ],
    },
    phai: {
      tieuDe: 'Tiện ích',
      items: [
        { ten: 'Hệ thống tài khoản', di: '/app/danh-muc/1-1' },
        { ten: 'Cảnh báo số liệu', di: '/app/tien-ich/11-6' },
        { ten: 'Báo cáo tài chính', di: '/app/tong-hop/10-2-2' },
        { ten: 'Bảng cân đối tài khoản', di: '/app/tong-hop/10-2-1' },
        { ten: 'Báo cáo quản trị F&B', di: '/app/tong-hop/10-3-1' },
        { ten: 'Báo cáo tổng hợp', di: '/app/tong-hop/bao-cao' },
      ],
    },
  },
  'bao-cao': {
    trai: {
      tieuDe: 'Báo cáo hay dùng',
      items: [
        { ten: 'Báo cáo tình hình tài chính', di: '/app/bao-cao/10-2-2' },
        { ten: 'Kết quả kinh doanh', di: '/app/bao-cao/10-2-3' },
        { ten: 'Sổ doanh thu bán hàng', di: '/app/bao-cao/3-2-5' },
        { ten: 'Xuất nhập tồn', di: '/app/bao-cao/5-2-3' },
        { ten: 'Sổ quỹ tiền mặt', di: '/app/bao-cao/2-2-1' },
        { ten: 'Sổ công nợ', di: '/app/bao-cao/2-2-5' },
      ],
    },
    phai: {
      tieuDe: 'Theo phân hệ',
      items: [
        { ten: 'Thu chi', di: '/app/bao-cao/nhom-tien' },
        { ten: 'Bán hàng', di: '/app/bao-cao/nhom-ban-hang' },
        { ten: 'Mua hàng', di: '/app/bao-cao/nhom-mua-hang' },
        { ten: 'Công nợ', di: '/app/bao-cao/nhom-cong-no' },   // nhóm Công nợ riêng (T217)
        { ten: 'Kho', di: '/app/bao-cao/nhom-kho' },
        { ten: 'Kê khai thuế', di: '/app/bao-cao/nhom-thue' },
        { ten: 'Tài sản cố định', di: '/app/bao-cao/nhom-tscd' },
        { ten: 'Chi phí phân bổ', di: '/app/bao-cao/nhom-ccdc' },
        { ten: 'Giá thành', di: '/app/bao-cao/nhom-gia-thanh' },
        { ten: 'Tổng hợp', di: '/app/bao-cao/nhom-tong-hop' },
      ],
    },
  },
  'danh-muc': {
    trai: {
      tieuDe: 'Đối tượng & Hàng hoá',
      items: [
        { ten: 'Hàng hoá, món ăn', di: '/app/danh-muc/1-2' },
        { ten: 'Đơn vị tính', di: '/app/danh-muc/1-3' },
        { ten: 'Quy đổi đơn vị tính', di: '/app/danh-muc/1-4' },
        { ten: 'Công thức chế biến', di: '/app/danh-muc/cong-thuc-che-bien' },   // chỉ gói Plus (T719)
        { ten: 'Khách hàng, NCC, nhân viên', di: '/app/danh-muc/1-5' },
        { ten: 'Kho hàng', di: '/app/danh-muc/1-8' },
        { ten: 'Cửa hàng làm việc', di: '/app/danh-muc/cua-hang' },
        { ten: 'Bảng giá bán & mua', di: '/app/danh-muc/1-14' },
        // Sơ đồ danh mục tạm ẩn cùng tab Quy trình của Danh mục (T225)
      ],
    },
    phai: {
      tieuDe: 'Tài chính & Khác',
      items: [
        { ten: 'Hệ thống tài khoản', di: '/app/danh-muc/1-1' },
        { ten: 'Quỹ tiền & Tài khoản NH', di: '/app/danh-muc/1-12' },
        { ten: 'Công việc, đơn đoạn', di: '/app/danh-muc/1-7' },
        { ten: 'Tiền tệ & Tỷ giá', di: '/app/danh-muc/1-9' },
        { ten: 'Loại thuế suất', di: '/app/danh-muc/1-11' },
        { ten: 'Danh mục loại TSCĐ', di: '/app/tscd/1-13' },
      ],
    },
  },
  'tien-ich': {
    trai: {
      tieuDe: 'Tích hợp & Đồng bộ',
      items: [
        { ten: 'Đặt lịch đồng bộ', di: '/app/tien-ich/11-3' },
        { ten: 'Nhận hoá đơn đầu vào', di: '/app/tien-ich/11-4' },
        { ten: 'Duyệt chứng từ nhiều cấp', di: '/app/tien-ich/11-5' },
      ],
    },
    phai: {
      tieuDe: 'Kiểm tra & Tiện ích khác',
      items: [
        { ten: 'Cảnh báo sai lệch số liệu', di: '/app/tien-ich/11-6' },
        { ten: 'Đối soát đơn hàng & doanh thu', di: '/app/tien-ich/11-7' },
        { ten: 'Khớp giao dịch ngân hàng', di: '/app/tien-ich/11-8' },
        { ten: 'Kết nối cơ quan thuế', di: '/app/tien-ich/11-9' },
        { ten: 'AI gợi ý định khoản', di: '/app/tien-ich/11-10' },
        { ten: 'Thiết kế mẫu in chứng từ', di: '/app/tien-ich/11-11' },
        { ten: 'Báo cáo tự khai báo', di: '/app/tien-ich/11-12' },
      ],
    },
  },
  'he-thong': {
    trai: {
      tieuDe: 'Quản trị & Người sử dụng',
      items: [
        { ten: 'Người sử dụng', di: '/app/he-thong/nguoi-dung' },
        { ten: 'Chức vụ & phân quyền', di: '/app/he-thong/phan-quyen' },
        { ten: 'Gói thuê bao & bản quyền', di: '/app/he-thong/goi-thue-bao' },
        { ten: 'Nhật ký thao tác', di: '/app/he-thong/nhat-ky' },
      ],
    },
    phai: {
      tieuDe: 'Cấu hình & Cài đặt',
      items: [
        { ten: 'Thông tin doanh nghiệp', di: '/app/he-thong/thong-tin' },
        { ten: 'Cấu hình kế toán', di: '/app/he-thong/cau-hinh' },
        { ten: 'Danh mục cửa hàng', di: '/app/danh-muc/cua-hang' },
      ],
    },
  },
}

export function SidebarFlyout({
  mod,
  top,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  mod: ModuleDef
  top: number
  onClose: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
}) {
  const { s } = useSession()
  const flyoutRef = useRef<HTMLDivElement>(null)

  // Điều chỉnh top để không tràn màn hình bên dưới
  const adjustedTop = (() => {
    const z = heSoZoom()
    const winH = typeof window !== 'undefined' ? window.innerHeight / z : 800
    // Ước tính chiều cao flyout khoảng 380px
    const maxTop = Math.max(12, winH - 420)
    return Math.max(8, Math.min(top, maxTop))
  })()

  const data = FLYOUT_CONFIG[mod.key]
  if (!data) return null

  // Lọc theo quyền gói
  const chinh = goiChinhGanNhan(s)
  const locItems = (items: FlyoutItem[]) => {
    return items
      .map(it => {
        const parts = it.di.replace(/^\/app\//, '').split('?')[0].split('/')
        const modK = parts[0]
        const slug = parts[1]
        const { sc } = timMan(modK, slug)
        if (sc) {
          if ((!it.hienDu && sc.anTab?.includes(s.goi)) || !hienMan(sc, s.goi, s.cheDo, s)) return null
          const khoa = !moDuoc(sc, s.goi)
          const ma = maKhoa(sc)
          const moi = chinh && mod ? goiMoi(timMan(modK, slug).mod!, sc, chinh, new URLSearchParams(it.di.split('?')[1]).get(sc.chiaTab?.q ?? '') ?? undefined) : null   // nhãn gói lúc trải nghiệm (T1146)
          return { ...it, khoa, ma, moi }
        }
        return { ...it, khoa: false, moi: null }
      })
      .filter((it): it is NonNullable<typeof it> => it !== null)
  }

  const itemsTrai = locItems(data.trai.items)
  const itemsPhai = locItems(data.phai.items)

  return (
    <div
      ref={flyoutRef}
      className="sb-flyout"
      style={{ top: `${adjustedTop}px` }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="sb-flyout-bridge" />
      <div className="sb-flyout-grid">
        <div className="sb-flyout-col">
          <div className="sb-flyout-title">{data.trai.tieuDe}</div>
          <div className="sb-flyout-list">
            {itemsTrai.map(it => (
              <Link
                key={it.di}
                to={it.di}
                className={`sb-flyout-item${it.khoa ? ' lock' : ''}`}
                onClick={onClose}
              >
                <span>{it.ten}</span>
                {it.khoa && it.ma && <Pk g={minGoi(it.ma)} />}
                {it.moi && <Pk g={s.goi} />}
              </Link>
            ))}
          </div>
        </div>
        <div className="sb-flyout-col">
          <div className="sb-flyout-title">{data.phai.tieuDe}</div>
          <div className="sb-flyout-list">
            {itemsPhai.map(it => (
              <Link
                key={it.di}
                to={it.di}
                className={`sb-flyout-item${it.khoa ? ' lock' : ''}`}
                onClick={onClose}
              >
                <span>{it.ten}</span>
                {it.khoa && it.ma && <Pk g={minGoi(it.ma)} />}
                {it.moi && <Pk g={s.goi} />}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Bảng nổi Thao tác nhanh bên cạnh sidebar (T273) */
export function ThaoTacNhanhFlyout({
  top,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  top: number
  onClose: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
}) {
  const { s } = useSession()
  const { ds } = useThaoTacNhanh(s)
  const flyoutRef = useRef<HTMLDivElement>(null)
  const [moTuyChinh, setMoTuyChinh] = useState(false)

  // Esc và bấm ra ngoài đóng (T273)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (moTuyChinh) return
      if (e.key === 'Escape') onClose()
    }
    const onMouseDown = (e: MouseEvent) => {
      if (moTuyChinh) return
      if (flyoutRef.current && !flyoutRef.current.contains(e.target as Node)) {
        const el = e.target as HTMLElement
        if (el.closest('.sb-item-btn') || el.closest('.overlay')) return
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onMouseDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onMouseDown)
    }
  }, [onClose, moTuyChinh])

  const adjustedTop = (() => {
    const z = heSoZoom()
    const winH = typeof window !== 'undefined' ? window.innerHeight / z : 800
    const maxTop = Math.max(12, winH - 360)
    return Math.max(8, Math.min(top, maxTop))
  })()

  return (
    <div
      ref={flyoutRef}
      className="sb-flyout sb-flyout-ttn"
      style={{ top: `${adjustedTop}px` }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="sb-flyout-bridge" />
      <div className="sb-flyout-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Thao tác nhanh</span>
        <button
          type="button"
          className="sb-flyout-x"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng (Esc)"
        >
          <Icon n="x" className="ic sm" />
        </button>
      </div>
      <div className="sb-flyout-list sb-ttn-list">
        {ds.map(it => (
          <Link
            key={it.id}
            to={it.to}
            className={`sb-flyout-item${it.khoa ? ' lock' : ''}`}
            onClick={onClose}
            title={it.khoa && it.ma ? `${it.ten}: chưa có trong gói ${GOI[s.goi].ten}` : it.ten}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon n={it.icon} kieu="hai" />
              <span>{it.ten}</span>
            </div>
            {it.khoa && it.ma && <Pk g={minGoi(it.ma)} />}
          </Link>
        ))}
      </div>
      <div className="sb-ttn-chan">
        <button
          type="button"
          className="sb-ttn-tuy-chinh"
          onClick={() => setMoTuyChinh(true)}
        >
          Tuỳ chỉnh
        </button>
      </div>
      {moTuyChinh && (
        <TuyChinhThaoTac
          onClose={() => {
            setMoTuyChinh(false)
            onClose()
          }}
        />
      )}
    </div>
  )
}
