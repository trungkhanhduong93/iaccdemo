// Sơ đồ thuế GTGT: hoá đơn vào, ra; kê khai; bảng kê; tờ khai; nộp tờ khai và nộp tiền thuế. Hàng trên là mua vào, hàng dưới là bán ra
import type { QuyTrinhDef } from '../types'

export const quyTrinh: QuyTrinhDef = {
  ten: 'Nghiệp vụ thuế GTGT',
  buoc: [
    { chinh: { ten: 'Nhận hoá đơn đầu vào', icon: 'mail', di: 'tien-ich/11-4', tone: 'hd' },
      duoi: [{ ten: 'Xuất hoá đơn điện tử', icon: 'receipt', di: 'hoa-don/hddt', tone: 'hd' }] },
    { chinh: { ten: 'Kê khai thuế mua vào', icon: 'filein', di: 'thue/6-1-1/moi' },
      duoi: [{ ten: 'Kê khai thuế bán ra', icon: 'filein', di: 'thue/6-1-2/moi' }] },
    { chinh: { ten: 'Bảng kê mua vào', icon: 'doc', di: 'thue/6-2-1' },
      duoi: [{ ten: 'Bảng kê bán ra', icon: 'doc', di: 'thue/6-2-2' }] },
    { chinh: { ten: 'Tờ khai thuế GTGT', icon: 'percent', di: 'thue/6-2-3' } },
    { chinh: { ten: 'Nộp tờ khai', icon: 'send', di: 'tien-ich/11-9' } },
    { chinh: { ten: 'Nộp tiền thuế', icon: 'cashout', di: 'tien/2-1-1/moi?loai=unc' } },
  ],
  // Gói Free: sơ đồ ngang 4 bước của hộp tờ khai (ToKhaiHKD.tsx) như iFaster, ô mở tờ khai chưa nộp mới nhất đúng bước đó;
  // khung Báo cáo là sổ sách TT152 của hộ kinh doanh, chỉ hiện sổ đơn vị mở được (T261)
  tenStandard: 'Quy trình lập tờ khai thuế',
  moTaStandard: 'Tờ khai lấy doanh thu từ FABi, tính GTGT, TNCN theo tỷ lệ của ngành nghề.',
  anDuoiStandard: true,   // bỏ Danh mục liên quan, PhuongXT chốt 15/10/2026
  // Gói Free (T369): sơ đồ bước theo kỳ (mẫu C), ưu tiên trên hoiTuStandard
  buocKyStandard: [
    {
      ten: 'Khởi tạo thông tin',
      moTa: 'Khai báo thông tin hộ kinh doanh, người đại diện và danh sách điểm bán hàng.',
      nut: [
        {
          ten: 'Thông tin hộ kinh doanh',
          icon: 'user',
          di: 'thue/to-khai?buoc=1',
          moTa: 'Mã số thuế, chủ hộ và địa chỉ điểm bán',
        },
      ],
      ghiChu: 'Kiểm tra thông tin trước khi lập tờ khai.',
    },
    {
      ten: 'Kê khai doanh thu',
      moTa: 'Hệ thống tự lấy doanh thu bán hàng từ FABi để tính thuế theo ngành nghề.',
      nut: [
        {
          ten: 'Kê khai doanh thu',
          icon: 'cashin',
          di: 'thue/to-khai?buoc=2',
          moTa: 'Doanh thu tính thuế GTGT và thuế TNCN',
        },
      ],
      ghiChu: 'Doanh thu được tổng hợp theo ngành nghề kinh doanh để tính thuế.',
    },
    {
      ten: 'Khai phụ lục',
      moTa: 'Khai báo các tài khoản ngân hàng của quán dùng để nhận tiền và thanh toán.',
      nut: [
        {
          ten: 'Khai phụ lục',
          icon: 'doc',
          di: 'thue/to-khai?buoc=3',
          moTa: 'Bảng kê tài khoản ngân hàng kinh doanh',
        },
      ],
      ghiChu: 'Mẫu 01/BK-STK gửi kèm tờ khai.',
    },
    {
      ten: 'Xem và nộp tờ khai',
      moTa: 'Kiểm tra toàn bộ tờ khai hoàn chỉnh rồi ký gửi lên cơ quan thuế.',
      nut: [
        {
          ten: 'Xem và nộp tờ khai',
          icon: 'send',
          di: 'thue/to-khai?buoc=4',
          moTa: 'Kiểm tra tờ khai và gửi điện tử',
        },
      ],
      ghiChu: 'Nộp tờ khai định kỳ theo từng kỳ tính thuế.',
    },
  ],
  // Gói Plus, Pro: sơ đồ bước theo kỳ (T1040)
  buocKyPlus: [
    {
      ten: 'Hoá đơn vào, ra',
      moTa: 'Nhận hoá đơn mua hàng từ nhà cung cấp và xuất hoá đơn cho khách.',
      nut: [
        { ten: 'Nhận hoá đơn đầu vào', icon: 'mail', di: 'tien-ich/11-4', tone: 'hd', moTa: 'Lấy hoá đơn mua hàng vào máy' },
        { ten: 'Xuất hoá đơn điện tử', icon: 'receipt', di: 'hoa-don/hddt', tone: 'hd', moTa: 'Phát hành hoá đơn bán cho khách' },
      ],
    },
    {
      ten: 'Kê khai thuế',
      moTa: 'Ghi nhận thuế đầu vào được khấu trừ và thuế đầu ra phải nộp.',
      nut: [
        { ten: 'Kê khai thuế mua vào', icon: 'filein', di: 'thue/6-1-1/moi', taoMoi: 'thue/6-1-1/moi', moTa: 'Nhập hoá đơn mua được khấu trừ' },
        { ten: 'Kê khai thuế bán ra', icon: 'filein', di: 'thue/6-1-2/moi', taoMoi: 'thue/6-1-2/moi', moTa: 'Ghi nhận hoá đơn bán tính thuế' },
      ],
    },
    {
      ten: 'Lập tờ khai GTGT',
      moTa: 'Kiểm tra bảng kê hoá đơn rồi tổng hợp lên tờ khai thuế.',
      nut: [
        { ten: 'Bảng kê mua vào', icon: 'doc', di: 'thue/6-2-1', moTa: 'Tổng hợp hoá đơn đầu vào' },
        { ten: 'Bảng kê bán ra', icon: 'doc', di: 'thue/6-2-2', moTa: 'Tổng hợp hoá đơn bán ra' },
        { ten: 'Tờ khai thuế GTGT', icon: 'percent', di: 'thue/6-2-3', moTa: 'Lập tờ khai theo tháng hoặc quý' },
      ],
    },
    {
      ten: 'Nộp tờ khai và thuế',
      moTa: 'Gửi tờ khai điện tử lên cơ quan thuế và chuyển tiền thuế.',
      nut: [
        { ten: 'Nộp tờ khai', icon: 'send', di: 'tien-ich/11-9', moTa: 'Gửi tờ khai lên cơ quan thuế' },
        { ten: 'Nộp tiền thuế', icon: 'cashout', di: 'tien/2-1-1/moi?loai=unc', taoMoi: 'tien/2-1-1/moi?loai=unc', chieu: 'ra', moTa: 'Chuyển khoản nộp thuế qua ngân hàng' },
      ],
    },
    {
      ten: 'Sổ sách, báo cáo',
      moTa: 'Xem lại tờ khai và các bảng kê hoá đơn đã lập.',
      baoCao: true,
      nut: [
        { ten: 'Tờ khai thuế GTGT', icon: 'percent', di: 'thue/6-2-3' },
        { ten: 'Bảng kê mua vào', icon: 'doc', di: 'thue/6-2-1' },
        { ten: 'Bảng kê bán ra', icon: 'doc', di: 'thue/6-2-2' },
      ],
    },
  ],
  // Gói Free (T267): sơ đồ hội tụ như Thu chi, Mua hàng; các làn nghiệp vụ đổ về Sổ sách, báo cáo
  hoiTuStandard: {
    lan: [
      { ten: 'Lập tờ khai', tone: 'ok', nut: [
        { ten: 'Thông tin hộ kinh doanh', icon: 'user', di: 'thue/to-khai?buoc=1' },
        { ten: 'Kê khai doanh thu', icon: 'cashin', di: 'thue/to-khai?buoc=2' },
        { ten: 'Khai phụ lục', icon: 'doc', di: 'thue/to-khai?buoc=3' },
        { ten: 'Xem và nộp tờ khai', icon: 'send', di: 'thue/to-khai?buoc=4' },
      ] },
    ],
    ra: { ten: 'Sổ sách, báo cáo', nut: [
      { ten: 'Sổ doanh thu bán hàng', icon: 'book', di: 'ban-hang/3-2-5' },
      { ten: 'Sổ chi tiết doanh thu, chi phí', icon: 'doc', di: 'tong-hop/10-4-1' },
      { ten: 'Sổ chi tiết vật liệu, dụng cụ, hàng hoá', icon: 'box', di: 'kho/5-2-8' },
      { ten: 'Sổ chi tiết tiền', icon: 'wallet', di: 'tien/2-2-7' },
      { ten: 'Sổ theo dõi nghĩa vụ thuế khác', icon: 'percent', di: 'thue/6-2-5' },
    ] },
  },
  baoCao: ['6-2-3', '6-2-1', '6-2-2'],
  danhMuc: ['danh-muc/1-11', 'danh-muc/1-5'],
  tienIch: ['tien-ich/11-4', 'tien-ich/11-9'],
}
