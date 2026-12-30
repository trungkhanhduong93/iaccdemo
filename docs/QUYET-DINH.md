# Quyết định đã chốt

Ghi những điều Trum đã chốt về bố cục, nghiệp vụ, thư viện, cách làm việc, kèm lý do nếu có. Đọc trước khi đổi những thứ này.

Mỗi quyết định một mục, mã QDxx không dùng lại. Muốn đổi quyết định cũ thì thêm mục mới ghi "thay QDxx", không xoá mục cũ.

## QD01. Concept và trang chủ (07/10/2026)

Concept lai B + C. Ô tìm nhanh Ctrl+K. Trang chủ đổi theo vai trò: chủ doanh nghiệp vào Tổng quan, kế toán vào Bàn làm việc. Bố cục thanh biểu tượng + menu dọc ban đầu đã thay bằng bố cục AMIS ở QD08.

## QD02. Thư viện (07/10/2026)

React 19 + Vite 8 + TypeScript 7, react-router-dom 7 (HashRouter). CSS tự viết, không dùng thư viện UI. Biểu đồ vẽ bằng SVG.

## QD03. Không sửa bộ trình chiếu gói (07/10/2026)

Không sửa gì trong `D:\IACC-CLOUD\Present\` trên máy Trum. Đó là bộ trình chiếu gói IACC Cloud, project riêng. Repo này chỉ đọc cấu hình gói từ đó khi sinh `features.json` (xem `docs/TRIEN-KHAI.md`).

## QD04. Dữ liệu giả (07/10/2026)

Công ty TNHH Ẩm thực Phố Mây, 3 chi nhánh, kỳ đang mở 10/2026, kỳ đang khoá sổ 9/2026, mặc định gói Medium (TT133).

## QD05. Mục ngoài gói (07/10/2026)

Mục ngoài gói vẫn hiện trên menu, kèm khoá và nhãn gói thấp nhất có nó. Bấm vào ra trang Nâng cấp gói.

## QD06. Chỉ làm web (07/10/2026)

Đã thay bằng QD54 từ 12/10/2026.

Chỉ làm giao diện web. Không làm bản điện thoại, không làm app.

## QD07. Đưa lên GitHub và Cloudflare (07/10/2026 tối)

Ban đầu chỉ chạy trên máy. Tối 07/10/2026 Trum yêu cầu đưa lên GitHub `trungkhanhduong93/iaccdemo` (riêng tư) và Cloudflare Pages tại https://iaccdemo.pages.dev.

## QD08. Bố cục kiểu AMIS (07/10/2026 chiều)

Tham khảo actapp.misa.vn, chỉ xem, không sửa dữ liệu AMIS.

- Sidebar tối chỉ chứa phân hệ lớn: 11 phân hệ Excel, Trang chủ, Hệ thống. Không tách Tiền mặt, Tiền gửi như AMIS. Nút "Thêm nhanh" đầu sidebar, nút thu gọn cuối sidebar.
- Màn trong phân hệ trải thành tab ngang. Tab không đủ chỗ dồn vào "Khác". Tab đang mở luôn hiện.
- Phân hệ có sơ đồ thì tab đầu là Quy trình: sơ đồ nghiệp vụ, khung Báo cáo bên phải (5 báo cáo và "Tất cả báo cáo"), hàng dưới gồm danh mục liên quan, Tiện ích, Tuỳ chọn. Giá thành vẽ theo bước đánh số. Thuế cũng có Quy trình dù AMIS không có.
- Bấm ô trên sơ đồ mở thẳng form chứng từ mới đúng loại. Một dòng Excel nhiều loại phiếu thì tách nhiều ô, vd 2.1.1 tách Phiếu thu, Phiếu chi, Nộp tiền vào ngân hàng, Thu qua ngân hàng, Chi qua ngân hàng.
- Báo cáo không thành tab riêng từng cái. Tab "Báo cáo" cuối thanh liệt kê đủ báo cáo của phân hệ.
- Form chứng từ mở toàn màn hình, che sidebar và thanh tab. Chân form: Huỷ, Lưu, Lưu và thêm. Đóng (Huỷ, X, Esc) thì về đúng màn trước.
- Mục ngoài gói trên sidebar, tab, sơ đồ, khung Báo cáo vẫn hiện, làm mờ, có khoá và nhãn gói. Bấm vào ra trang Nâng cấp.
- Cố ý chưa làm: ghim tính năng ("HAY DÙNG" của AMIS), tab Biểu đồ từng phân hệ. Mục Báo cáo chung trên sidebar đã làm theo QD31.

## QD09. Menu thả xuống dùng chung (07/10/2026 tối)

Mọi menu và ô chọn dùng chung `src/ui/Dropdown.tsx`. Bấm để mở, bấm ra ngoài hoặc Esc để đóng. Không dùng thẻ `<select>` gốc của trình duyệt. Biểu tượng Hệ thống là bánh răng.

Lý do: Trum báo mở "Xem thử" rồi không bấm được gói. Menu cũ đóng khi chuột rời nút, mà giữa nút và menu có khe 6px. Menu mới không đóng theo chuột rời nữa.

## QD10. Cách làm việc nhóm (07/10/2026 tối)

- Ba người: Trum giao việc, chốt quyết định. PhuongXT và dinhlanphuongipacc được sửa mọi thứ trong repo.
- Ai cũng tự commit, tự push thẳng `main`. Không mở pull request, không chờ duyệt.
- Theo dõi việc bằng file trong repo (`docs/TIEN-DO.md`, `docs/nhat-ky/`), để agent nào pull về cũng đọc được.
- Nhật ký mỗi phiên một file, để nhiều người cùng ghi không xung đột git.
- KE-HOACH.md cũ đã tách thành bộ tài liệu này. Bản cũ còn trong lịch sử Git (commit 6360856).

Lý do: Trum muốn hai thành viên tự làm, không phải chờ duyệt. GitHub gói Free không khoá được nhánh `main` của repo riêng tư (API trả lỗi 403), nên luật dựa trên `AGENTS.md` và robot kiểm.

## QD11. Robot tự deploy (07/10/2026 tối)

Mỗi lần push lên `main`, GitHub Actions chạy typecheck, build rồi đưa `dist/` lên project Cloudflare Pages `iaccdemo`. Lần push chỉ sửa file `.md` thì robot không chạy. Không ai deploy tay, trừ Trum khi robot hỏng.

Lý do: ai cũng deploy được mà không cần đăng nhập Cloudflare. Bản online luôn khớp code trên `main`.

Rủi ro đã chấp nhận:

- Token Cloudflare lưu trong GitHub Secrets sửa được mọi project Pages trong tài khoản của Trum, vì Cloudflare không giới hạn token theo từng project. Người có quyền ghi repo về lý thuyết dùng được token này.
- Robot không bắt được lỗi trắng trang. Bù bằng luật chạy `tools/kiem_tra.py --nhanh` trước khi push khi sửa `src/`.

## QD12. Giữ ngôn ngữ thiết kế hiện tại (07/10/2026 tối)

Đã thay bằng QD15 từ 08/10/2026. Phần màu, phông, thẻ dưới đây là bản cũ. Luật không chép màu, phông, biểu tượng của sản phẩm ngoài iPOS vẫn giữ.

Tham khảo AMIS hay sản phẩm khác chỉ để học bố cục, luồng thao tác, tính năng. Giao diện vẫn theo ngôn ngữ thiết kế của iaccdemo:

- Phông Be Vietnam Pro, chữ thân 13,5px.
- Màu lấy từ biến `:root` trong `src/styles/app.css`: navy, xanh, cam iPOS, màu 4 gói, màu trạng thái đỏ, vàng, xanh lá.
- Thẻ trắng bo góc 10px, viền mảnh, bóng nhẹ. Chân form chứng từ nền navy.
- Nút, bảng, nhãn trạng thái, nhãn nguồn, menu thả xuống, biểu tượng nét mảnh dùng thành phần có sẵn trong `src/ui/`.

Không chép màu, phông, biểu tượng hay tên tính năng riêng của sản phẩm khác, vd trợ lý "AVA Kế toán" của AMIS.

Lý do: Trum dặn khi giao việc làm lại form chứng từ và màn danh sách theo AMIS (T15).

## QD13. Tên gọi agent và mô hình phối hợp Clau - Anti (07/10/2026 tối)

- Tên gọi tắt trong nhóm: Claude Code gọi là **Clau**, Antigravity gọi là **Anti**.
- Hai agent chạy độc lập, không thông bộ nhớ chat trực tiếp. Mọi thông tin cần agent khác biết phải ghi vào repo (`docs/TIEN-DO.md`, `docs/nhat-ky/`, `docs/QUYET-DINH.md`).
- Phân vai tối ưu token:
  + **Clau** làm Kiến trúc sư & Quản lý (Planner & Reviewer): phân tích logic kế toán, chốt kiến trúc, chia nhỏ task, soát lỗi nghiệp vụ cuối. Không dùng Clau chạy lặp đi lặp lại việc sửa cú pháp/typecheck để tránh tốn token.
  + **Anti** làm Kỹ sư thi công (Builder & Executor): đọc code, viết code, sửa lỗi, chạy typecheck, build, chạy kiểm thử tự động (`tools/kiem_tra.py`).

## QD14. Bố cục form chứng từ và danh sách theo AMIS (07/10/2026 đêm)

- Form chứng từ toàn màn hình:
  + Mở ở chế độ xem mặc định; bấm Sửa (hoặc query `?sua=1`) sang chế độ sửa; phím tắt Ctrl+S (lưu), Ctrl+Shift+S (lưu và thêm), Ctrl+E (sửa), Esc (đóng).
  + Chân form: nút trước/sau; nút bật cột tài khoản (gói Medium/Advance); In, Tiện ích, Sửa, Ghi sổ hoặc Bỏ ghi sổ.
  + Nhóm mua/bán: có chọn hình thức thanh toán (chưa thanh toán, tiền mặt ngay, chuyển khoản ngay); nếu thanh toán ngay thì tự đổi TK công nợ thành 1111 hoặc 1121; tab Hoá đơn, điều khoản thanh toán, đính kèm, khối tổng tiền góc dưới phải.
  + Bảng dòng gõ trực tiếp (`BangSua`): ô số hiện số thô khi gõ, định dạng khi rời ô; chọn mã hàng tự điền tên, ĐVT, giá, thuế; tự tính chiết khấu và thuế.
- Màn danh sách chứng từ:
  + Chọn kỳ nhanh: Tháng này, Tháng trước, Quý này, Năm nay, Tất cả.
  + Cột Ngày, Số chứng từ đứng yên bên trái (`dinh: 'trai'`); cột Chức năng (Xem và menu thao tác) đứng yên bên phải (`dinh: 'phai'`).
  + Cột TT thanh toán và TT hoá đơn cho nhóm mua, bán.
  + Dòng chưa ghi sổ có vạch vàng bên trái; tick chọn nhiều dòng hiện thanh thao tác hàng loạt.
  + Bấm dòng hiện khung chi tiết `.ct-panel` bên dưới (thu gọn được); bấm đúp dòng hoặc nút Xem để mở form toàn màn hình.

## QD15. Ngôn ngữ thiết kế theo iFaster (08/10/2026)

iFaster (ifaster.ipos.vn) là sản phẩm của iPOS nên được dùng màu và cách trình bày. Thay phần thiết kế của QD12. Bố cục, màn hình, luồng thao tác giữ nguyên.

- Màu chính xanh `#0560a6`: nút chính, tab đang chọn, viền ô đang nhập.
- Sidebar nền xám đen `#2a3042`, chân sidebar `#1d2231`. Mục đang chọn là khối xanh sáng `#0090ff` bo 12px, chữ trắng.
- Nền vùng nội dung `#f5f5f5`. Thẻ trắng bo 12px, không viền, không bóng.
- Nút cao 34px, bo 8px. Đầu bảng nền xanh nhạt `#e6eff7`, chữ 13px đậm, không viết hoa.
- Phông vẫn là Be Vietnam Pro, chữ thân 14px. iFaster dùng SF Pro nhưng giấy phép của SF Pro không cho nhúng lên web.
- Giữ cam iPOS, màu 4 gói, màu trạng thái đỏ, vàng, xanh lá.
- Logo "Accounting Powered by iPOS.vn". Sidebar và nền tối dùng bản chữ trắng, sidebar thu gọn dùng chữ A. Xuất lại bằng `python tools/xuat_logo_acc.py`.
- Không đem sang: trợ lý iOne, nút Tải ứng dụng, ô chọn mã số thuế của iFaster.

Lý do: Trum giao việc T26, chốt các mặc định trên ngày 08/10/2026.

## QD16. Kiểm bản mới trên GitHub trước mỗi lần push (08/10/2026)

Trước mỗi lần push, kể cả push chỉ sửa tài liệu, agent fetch và so `HEAD..origin/main`. Có commit mới của người khác thì báo người dùng, pull về, chạy lại các bước kiểm nếu commit mới có sửa code, rồi mới push. Các bước cụ thể ở `AGENTS.md`, mục "Ngay trước lệnh git push".

Lý do: ba người cùng push thẳng `main`, không ai duyệt. Bước kiểm chạy trên bản cũ không chứng minh được bản sau khi gộp còn chạy đúng.

## QD17. Thanh trên chọn chi nhánh, tìm kiếm sang sidebar (08/10/2026)

Thay một phần QD01 và QD08: ô tìm nhanh không còn ở thanh trên, thanh trên không còn ô kỳ và trạng thái đồng bộ FABi.

- Ô tìm nhanh (Ctrl K) nằm trên cùng sidebar, trên nút Thêm nhanh. Sidebar thu gọn còn biểu tượng kính lúp.
- Kỳ chọn ở bộ lọc của từng màn, không đặt trên thanh trên.
- Thanh trên có ô chọn chi nhánh làm việc. Một mã số thuế có nhiều chi nhánh, lấy từ Danh mục chi nhánh (màn mới trong phân hệ Danh mục, gói nào cũng mở).
- Có lựa chọn "Tất cả chi nhánh" chỉ để xem gộp. Danh sách chứng từ lọc theo chi nhánh đang chọn; cột Chi nhánh chỉ hiện khi xem tất cả.
- Chứng từ mới lập cho chi nhánh chọn trên thanh trên, hiện thành nhãn trên đầu form, không sửa trên form. Đang xem tất cả mà lập chứng từ thì form bắt chọn một chi nhánh trước.
- Đổi đơn vị kế toán thì chi nhánh về "Tất cả".

Lý do: PhuongXT chốt khi làm T25, T32. Trum chưa xem lại.

## QD18. Thu chi gói Free và sơ đồ Quy trình tiền (08/10/2026)

- Phạm vi gói Free lấy theo sheet Roadmap trong file "Dự kiến tính năng IACC Cloud.xlsx" trên Google Drive.
- Phiếu thu, chi có ô Lý do thu, Lý do chi ở đầu phiếu, lấy từ Danh mục lý do nghiệp vụ 1.16. Gói Free không hạch toán nên dòng chi tiết không có cột Khoản mục, Công việc.
- Khối tổng của phiếu thu, chi chỉ có một dòng Tổng tiền.
- Loại phiếu "Nộp tiền vào ngân hàng" thay bằng "Chuyển quỹ" (số `CQ…`): chọn Từ quỹ, Đến quỹ trong các quỹ tiền mặt từng chi nhánh và tài khoản ngân hàng. Phiếu chuyển quỹ không có đối tượng.
- Sơ đồ Quy trình phân hệ Tiền vẽ kiểu hội tụ (`hoiTu` trong `quy-trinh.ts`). Năm làn Thu tiền, Chi tiền, Chuyển quỹ, Đối chiếu công nợ, Phân bổ chi phí chuỗi cùng đổ về khối Sổ sách quỹ. Thu tiền, Chi tiền đều gồm tiền mặt và ngân hàng. Bỏ ô Tiền bán hàng từ FABi và Khớp sao kê ngân hàng. Sơ đồ phải nằm gọn một trang ở màn 1366×768.

Lý do: PhuongXT chốt khi làm T25.

## QD19. Bổ sung gói theo Roadmap trong code khi Excel chưa cập nhật (08/10/2026)

`features.json` sinh từ Excel và không sửa tay. Khi sheet Roadmap đã đổi gói mà Excel chưa sinh lại, ghi mã và gói mới vào `THEO_ROADMAP` trong `src/app/plan.ts`. Danh sách này đè lên `features.json` lúc chạy. Excel cập nhật xong (việc T33) thì xoá dòng tương ứng.

Đang có: 1.12 Danh mục quỹ tiền và 2.2.3 Sổ ngân hàng mở cho gói Free.

Lý do: PhuongXT cần mở hai mục này cho gói Free ngay, không chờ chạy lại script trên máy Trum.

## QD20. Thanh lọc và chọn khoảng ngày theo iFaster (08/10/2026)

- Mọi màn danh mục, danh sách, báo cáo dùng `ThanhLoc` (`src/ui/ThanhLoc.tsx`). Trên thanh có ô tìm, khoảng ngày, nút phễu mở khung Bộ lọc, nút tải lại. Bên phải là các nút biểu tượng vuông.
- Ô lọc phụ (trạng thái, nhóm, kho, quỹ) nằm trong khung Bộ lọc, mỗi ô là một `LocO`. Đang lọc khác mặc định thì nút phễu có chấm xanh. Danh sách chứng từ không có ô Chi nhánh trong khung Bộ lọc, vì chi nhánh chọn trên thanh trên (QD17).
- Khoảng ngày (`src/ui/ChonNgay.tsx`) hiện lịch 2 tháng, có 3 chế độ ngày, tháng, quý, và các nút chọn nhanh. Bấm Xác nhận mới áp dụng. Hôm nay của app là `HOM_NAY` (07/10/2026).
- Ngày viết `dd/mm/yyyy`, không theo kiểu `dd-mm-yyyy` của iFaster.
- Danh sách chứng từ mở mặc định ở tháng này. Báo cáo, sổ vẫn mở ở tháng 9 và lấy tháng của ngày bắt đầu làm kỳ, vì dữ liệu mẫu tính theo tháng.

Lý do: Trum giao việc T34, chốt các mặc định trên ngày 08/10/2026.

## QD21. Phối hợp để không trùng mã, không đè việc nhau (08/10/2026)

Ngày 08/10 trùng mã ba lần: T30 dùng cho hai việc, T32 và T33 bị lấy hai lần, QD16 và QD17 cũng vậy. `VoucherScreen.tsx` bị hai việc cùng sửa khối lọc. Từ nay:

- Nhận việc là push ngay commit chỉ sửa `docs/TIEN-DO.md`, `docs/QUYET-DINH.md`, kể cả khi người dùng dặn agent chỉ push khi được bảo.
- Lấy mã việc kế tiếp sau `git fetch origin`, đọc bảng trên `origin/main`.
- Việc có thể sinh quyết định mới thì giữ chỗ dòng `## QDxx (đang soạn)` ngay lúc nhận việc.
- Mỗi phiên agent một bản clone riêng. Trên một máy mỗi lúc chỉ một bản chạy `npm run dev` (cổng 5180 cố định).
- Ghi file dùng chung sẽ sửa vào cột Ghi chú của `docs/TIEN-DO.md`.
- CSS mới gom thành một mục riêng có mã việc ở cuối `app.css`.

Lý do: Trum chốt sau khi gộp T34 với T32 của PhuongXT.

## QD22. Gói Free ẩn tính năng ngoài gói, thanh trên, vai trò theo tài khoản (08/10/2026)

Thay một phần QD05 và QD08 cho riêng gói Free.

- Gói Free ẩn hẳn mọi thứ ngoài gói: phân hệ trên sidebar, tab, ô sơ đồ Quy trình, khung và tab Báo cáo, danh mục, tiện ích, mục Thêm nhanh, kết quả Ctrl K. Không hiện dòng đếm "mở x/y". Hàm dùng chung: `anNgoaiGoi()` trong `plan.ts`, `hienMan()`, `hienPhanHe()` trong `registry.ts`.
- Gói Starter, Medium, Advance giữ cách cũ: mục ngoài gói hiện mờ, có khoá và nhãn gói để mời nâng cấp.
- Phân hệ có màn không gắn gói (Hệ thống: Người dùng, Gói thuê bao) không bị coi là khoá.
- Thanh trên: nút đơn vị hiện đủ tên, dòng nhỏ "Công ty · MST". Ô chi nhánh có dòng nhỏ "Chi nhánh". Nút "Trải nghiệm gói" màu cam nổi bật, chỉ đổi gói.
- Bỏ chọn vai trò trên thanh trên. Vai trò và tên lấy theo tài khoản đăng nhập trong danh sách người dùng mẫu; email lạ vào vai trò kế toán trưởng.
- Sơ đồ hội tụ không có khung Báo cáo bên phải. Khối cuối sơ đồ là "Sổ sách, báo cáo", có link Tất cả báo cáo.

Lý do: PhuongXT chốt khi làm T36.

## QD23. Biểu tượng theo iFaster (08/10/2026)

Đã thay bằng QD63 từ 15/10/2026.

Thay phần biểu tượng của QD12. Tên gọi trong `src/ui/Icon.tsx` giữ nguyên, màn nào cũng gọi như cũ.

- Biểu tượng phân hệ (9) dùng bộ khối đặc `menu_*` của iFaster. iFaster là sản phẩm iPOS nên được dùng, như QD15.
- Biểu tượng đồ vật (45) dùng Solar bản đặc (bold) của 480 Design, giấy phép CC BY 4.0. Nguồn ghi ở đầu `src/ui/icon-dac.ts`, không được xoá.
- Biểu tượng thao tác (18: mũi tên, dấu cộng, đóng, tích, tìm, lọc, tải lại, tải lên, tải xuống, lịch...) giữ nét mảnh, như iFaster dùng nét mảnh cho các nút này.
- Sidebar: biểu tượng mục thường màu xám `#8197a8`, mục đang chọn và khi rê chuột màu trắng.
- Màn có thể có biểu tượng riêng qua trường `icon` của `ScreenDef` (T40). 17 màn danh mục đã có, khai báo trong bảng `BIEU_TUONG` của `src/modules/danh-muc/index.ts`. Biểu tượng riêng hiện ở menu Khác, ô tìm Ctrl K, hàng Danh mục dưới sơ đồ. Thanh tab ngang vẫn chỉ có chữ.
- Biểu tượng khối đặc nằm trong `src/ui/icon-dac.ts`, sinh bởi `python tools/xuat_bieu_tuong.py`, không sửa tay. Thêm hoặc đổi biểu tượng thì sửa bảng `IFASTER`, `SOLAR` trong script rồi chạy lại. Tên Solar tra ở https://icon-sets.iconify.design/solar/.

Lý do: Trum giao việc T37 ngày 08/10/2026.

## QD24. Danh sách chứng từ lọc từng cột, công cụ dạng biểu tượng (08/10/2026)

Thay một phần QD14 và QD20 cho danh sách chứng từ dùng chung (`VoucherScreen`). Màn Bán hàng 3.1.1 làm riêng chưa đổi.

- Bỏ chia đôi 50/50 của T24. Danh sách chiếm phần còn lại, khung chi tiết bên dưới cao vừa nội dung, tối đa 38% chiều cao.
- Đầu trang: ô chọn kỳ, nút biểu tượng Excel (Nhập Excel, Xuất Excel), nút Tuỳ chỉnh giao diện (ẩn hiện cột), nút Thêm. Không có nút In. Theo mẫu iPOS Inventory.
- Bỏ thanh lọc dưới (ô tìm, phễu Bộ lọc, tải lại). Thay bằng cột STT và hàng lọc từng cột dưới tiêu đề bảng.
- Mỗi ô lọc có phễu chọn điều kiện theo kiểu cột: chữ (chứa, không chứa, bằng, bắt đầu, kết thúc), số (=, ≠, >, <, ≥, ≤), ngày (đúng ngày, trước, sau, từ, đến), phân loại (tick giá trị có sẵn). Code ở `src/ui/LocCot.tsx`, bảng bật bằng prop `loc` của `Table`.
- Tiêu đề mọi màn không còn dòng mã tính năng, giai đoạn, nhãn gói. Gói đang dùng hiện dưới logo sidebar ("Phiên bản").
- Loại phiếu 2.1.1 đổi tên: Thu tiền mặt, Chi tiền mặt, Thu ngân hàng, Chi ngân hàng, Chuyển quỹ đứng cuối.

Lý do: PhuongXT chốt khi làm T25, T39. Trum chưa xem lại.

## QD25. Danh sách chứng từ theo iFaster: lọc, cột, thao tác hàng loạt (08/10/2026)

Áp cho danh sách chứng từ dùng chung (`VoucherScreen`) và màn Bán hàng 3.1.1. Giữ lọc từng cột của QD24. Thành phần dùng chung ở `src/ui/LocNangCao.tsx`.

- Chip trạng thái bên trái: Tất cả, Chưa ghi sổ, Đã ghi sổ, Lỗi hạch toán, kèm số phiếu. Gói Free: Nháp, Đã lưu. Mặc định Tất cả. Bấm chip áp dụng ngay.
- Ô lọc ngoài có nhãn nằm trên viền. Mặc định 3 ô Thời gian, Tìm kiếm, Đối tượng (3.1.1 là Chi nhánh), tối đa 4 ô. Các ô khác nằm trong khung "Bộ lọc nâng cao" mở từ nút phễu. Trong khung có phần cấu hình bật ô ra ngoài và kéo đổi thứ tự.
- Ô lọc ngoài và Bộ lọc nâng cao chỉ áp dụng khi bấm Lọc hoặc Enter trong ô tìm. Chip trạng thái và lọc từng cột áp dụng ngay.
- Lịch chọn ngày ở thanh lọc căn mép phải với ô ngày.
- Hộp "Tuỳ chỉnh cột hiển thị": tìm cột, bật tắt, kéo đổi thứ tự, nút Mặc định. Cột cố định không tắt được: ô tick, STT, Ngày, Số chứng từ, Chức năng. Chỉ áp dụng khi bấm Lưu lại.
- Bảng có kẻ dọc giữa cột, kéo mép phải tiêu đề để giãn cột, rộng tối thiểu 60px.
- Nút "Thao tác hàng loạt" chỉ bấm được khi đã tick phiếu: Ghi sổ, Bỏ ghi sổ (gói có ghi sổ), In, Xuất Excel, Xoá (có hỏi lại), Bỏ chọn. Thay cho thanh thao tác hàng loạt cũ.
- Thứ tự, ẩn hiện, độ rộng cột và cấu hình ô lọc ngoài lưu trên trình duyệt theo từng màn.
- Màn rộng dưới 1900px: thanh công cụ chia 2 hàng. Hàng trên là chip và các nút, hàng dưới là ô lọc căn phải. Từ 1900px gộp một hàng.

Lý do: Trum giao việc T41 ngày 08/10/2026, theo mẫu iFaster và iPOS Inventory.

## QD26. Giao diện gọn cho màn nhỏ, công cụ danh sách gom vào nút Thêm mới (08/10/2026)

- Màn rộng dưới 1700px thu nhỏ toàn bộ còn 90%, dưới 1450px còn 85%, bằng `zoom` trên `html` (`src/styles/scale.css`). Code đo vị trí bằng JS (khung bật ra, đường nối sơ đồ, kéo giãn cột) quy đổi theo `heSoZoom()` trong `src/ui/zoom.ts`. Khung app bù chiều cao để vẫn lấp đầy cửa sổ.
- Mọi màn bỏ dòng đường dẫn trên tiêu đề.
- Nút thêm chính ở danh sách, danh mục và các màn khác ghi "Thêm mới". Tiêu đề form vẫn giữ tên riêng (vd "Thêm phiếu thu, chi").
- Danh sách chứng từ: nút "Thêm mới" liền một nút xổ. Menu xổ có các nhóm Thêm theo loại, Dữ liệu (Tải từ nguồn, Nhập Excel, Xuất Excel), Hàng loạt (Ghi sổ, Bỏ ghi sổ, In, Xuất Excel, Xoá, Bỏ chọn). Không còn nút Excel và nút Thao tác hàng loạt riêng. Nút Tuỳ chỉnh cột vẫn đứng riêng.
- Số đếm trong chip trạng thái là viên tròn màu theo trạng thái. Chip đang chọn có viên nền xanh, chữ trắng.
- Dòng tổng dính đáy vùng bảng, ngay trên thanh cuộn ngang. Chân phân trang gọn một hàng: Tổng, số dòng mỗi trang, ‹ số trang ›.
- Hàng lọc dưới tiêu đề chỉ hiện biểu tượng phễu, cột ngày có thêm ô ngày. Bấm phễu mở khung lọc theo kiểu cột: chữ chọn điều kiện, số chọn so sánh, ngày chọn mốc, phân loại tick giá trị. Khung nào cũng có nút "Thiết lập lại".

Thay một phần QD24, QD25. Lý do: Trum giao việc T42 ngày 08/10/2026, theo mẫu iPOS Inventory.

## QD27. Gói Free/Standard/Plus/Pro, mã F/S/PL/PR và đợt chỉnh danh sách (09/10/2026)

Gói:
- Bốn gói đổi tên: Free, Standard (trước là Starter), Plus (trước là Medium), Pro (trước là Advance). Thay phần tên gói trong các quyết định trước.
- Mã nội bộ đổi: F, S, PL, PR (trước là F, S, M, A). Lớp CSS màu gói (`fr`, `st`, `md`, `ad`, biến `--md`, `--ad`) giữ tên cũ.
- `src/app/features.json` vẫn ghi mã 1 ký tự (vd "SMA") vì sinh từ Excel trên máy Trum. `plan.ts` đổi M thành PL, A thành PR khi đọc. Phiên cũ lưu trên trình duyệt có mã M, A cũng tự đổi.

Giao diện chung:
- Khối mục đang chọn ở sidebar dùng màu nút Lọc (`--blue`). Cam (`--orange`) đổi sang #f28020 cho khớp logo Accounting.
- Các màn không còn giới hạn rộng 1480px. Riêng báo cáo dạng mẫu in vẫn để giữa.
- Danh sách chứng từ, Bán hàng 3.1.1 và danh mục bỏ dòng tiêu đề màn, vì tên màn đã hiện ở tab. Thẻ `h1` vẫn giữ nhưng ẩn (`sr-only`) cho trình đọc màn hình và script kiểm.

Danh sách chứng từ (thay một phần QD25, QD26):
- Chip trạng thái và mọi nút nằm một hàng. Số đếm trong chip là ô vuông nền xám, chip đang chọn nền xanh nhạt.
- Bỏ cột Trạng thái. Dòng chưa ghi sổ có vạch vàng đầu dòng, dòng lỗi có nền đỏ nhạt.
- Nút Excel và nút Hàng loạt dạng biểu tượng nằm ngoài. Menu Thêm mới chỉ còn Thêm theo loại và Tải từ nguồn.
- Nút Hàng loạt chỉ hiện thao tác hợp trạng thái phiếu đã chọn: ghi sổ phiếu chưa ghi, bỏ ghi sổ phiếu đã ghi, xem lỗi, xoá chỉ phiếu chưa ghi, còn In và Xuất Excel luôn có. Gói Free không có ghi sổ. Bấm ô chọn tất cả thì menu tự mở.
- Ghi chú FABi ở 3.1.1 thu thành biểu tượng ⓘ.
- Ô lọc cột: xem QD28 (gõ lọc trực tiếp ở mọi ô, phễu cho điều kiện nâng cao).
- Dòng tổng luôn thấy ở đáy vùng bảng. Bảng chi tiết có cột tiền hoặc số lượng đều có dòng tổng. Ô nhãn dòng tổng trải sang các ô trống liền sau.

Dữ liệu mẫu: Mua hàng 4.1.1 có 80 phiếu trong tháng 9 và 10, qua trường `soPhieu` của cấu hình chứng từ.

Lý do: Trum giao việc T43 ngày 08/10/2026, chốt các mặc định cùng ngày.

## QD28. Giao diện gọn 85% cho màn 14 inch, tìm kiếm thanh trên và lọc bảng (09/10/2026)

- Màn hình Full HD và máy tính xách tay 14 inch thu nhỏ mặc định 90% qua CSS zoom (`src/styles/scale.css`), dưới 1280px thu 85%. Màn hình lớn hơn 1920px giữ 100%.
- Bỏ nút "Thêm nhanh" trên sidebar. Nút tìm kiếm Ctrl K chuyển từ sidebar lên thanh trên, nằm cạnh ô Chi nhánh.
- Badge phiên bản ở logo sidebar thiết kế theo mẫu iPOS Inventory: viên thuốc bo tròn góc, màu vàng đồng `#b1852b` cho gói Pro. Bỏ chữ "Phiên bản".
- Hàng lọc từng cột dưới tiêu đề bảng: cho phép bấm vào ô để gõ tìm kiếm trực tiếp cho mọi cột (chữ, số, phân loại, ngày). Phễu chọn điều kiện nâng cao vẫn giữ ở mép phải ô.
- Khắc phục khoảng hở giữa hàng tiêu đề và hàng lọc: đo chiều cao tiêu đề bằng JS rồi gán vào top hàng lọc. Bù thêm bóng đổ bên trong, không còn lộ chữ phía dưới.

Lý do: Trum giao việc T44 ngày 09/10/2026.

## QD29. Bảng flyout sidebar, thu gọn chi tiết chứng từ và liền mạch bảng (09/10/2026)

- Rê chuột vào phân hệ trên sidebar hiện bảng flyout menu 2 cột (Nghiệp vụ và Tiện ích). Bấm vào mục để truy cập nhanh đến chứng từ, quy trình, danh mục.
- Áp dụng cho cả hai trạng thái sidebar (mở rộng 216px và thu gọn 64px).
- Vị trí top bám theo mục đang hover, chia tỷ lệ `heSoZoom()` và giới hạn không tràn đáy màn hình.
- Có cầu nối hit-test trong suốt và độ trễ đóng 180ms giúp rê chuột mượt mà không nhấp nháy. Tự đóng khi click chọn mục hoặc chuyển route.
- Kiểm tra quyền theo gói: ẩn mục ngoài gói ở gói Free (QD22), hiện biểu tượng khoá ở các gói khác.
- Thêm nút thu gọn và mở rộng màn hình chi tiết chứng từ tại mọi màn hình danh sách chứng từ: nút trên thanh tiêu đề chi tiết và nút toggle trên thanh công cụ. Khi thu gọn, danh sách mở rộng tối đa màn hình.
- Bịt kín khe hở giữa hàng tiêu đề và hàng lọc: hàng lọc đè lên 1.5px mép dưới hàng tiêu đề kèm lớp phủ `::before` 4px.
- Xử lý liền mạch dòng tổng cộng và footer: bỏ `tbl-spacer`, thẻ `tfoot` static, ô `td` dòng tổng cộng sticky dính chặt đáy kèm lớp phủ che chân, nối liền mạch vào thanh phân trang.

Lý do: Trum giao việc T45 ngày 09/10/2026, theo mẫu MISA AMIS và phản hồi thực tế.

## QD31. Phân hệ Báo cáo, chế độ kế toán tách khỏi gói, mẫu in theo thông tư (09/10/2026)

Kế hoạch đầy đủ ở `docs/ke-hoach-bao-cao.md`. Trum duyệt làm theo mặc định cả 17 điểm ở mục 14.

- Có phân hệ Báo cáo trên sidebar, ngay dưới Tổng hợp. QD08 từng ghi "cố ý chưa làm mục Báo cáo chung", nay bỏ ý đó.
- Mọi sổ, báo cáo mở ở `/app/bao-cao/<mã>`. Đường dẫn cũ `/app/<phân hệ>/<mã>` và tab Báo cáo của từng phân hệ tự chuyển sang. Tờ khai 6.2.3 vẫn là tab trong phân hệ Thuế.
- Gói quyết định mở tính năng nào. Chế độ kế toán (TT152, TT58, TT133, TT99) quyết định mẫu sổ, báo cáo, chứng từ, mẫu in, số hiệu tài khoản. Nguồn duy nhất: `src/app/che-do.ts`. Cặp hợp lệ: Free chỉ TT152, Standard chỉ TT58, Plus mặc định TT133 chọn được TT99, Pro mặc định TT99 chọn được TT133. Đổi gói thì chế độ về mặc định của gói.
- Đổi chế độ ở Cấu hình kế toán có hộp cảnh báo. Bản mẫu áp ngay. Bản thật chỉ cho đổi từ đầu năm tài chính.
- Ký hiệu mẫu từng báo cáo khai ở `src/modules/bao-cao/danh-sach.ts`, mẫu in chứng từ ở `src/app/mau-in.ts`. Ký hiệu chưa đối chiếu văn bản gốc, gắn nhãn "chờ kế toán trưởng duyệt" tới khi xong T04. TT58, TT152 mới tra qua bài tổng hợp.
- Báo cáo tài chính và tờ khai giữ bố cục pháp định: không cho ẩn, đổi thứ tự cột, chỉ sửa người ký và cỡ chữ.
- Thêm 10 sổ theo thông tư khai tạm trong `BO_SUNG` của `plan.ts` (cùng cách QD19) chờ Trum cập nhật Excel (T33). Báo cáo TSCĐ 7.2.x mở cho gói Plus.
- Màn chỉ gói thấp hơn mới có (sổ riêng của hộ kinh doanh, DN siêu nhỏ) ẩn ở gói cao hơn, không hiện khoá mời nâng cấp.
- Thêm thư viện `exceljs` để xuất Excel giữ khung mẫu, nạp muộn thành gói JS riêng. PDF dùng hộp in của trình duyệt, không thêm thư viện.
- Tuỳ chỉnh báo cáo và mẫu in riêng lưu localStorage theo đơn vị (chưa có backend). Người ký dùng chung cả đơn vị.
- Bộ lọc, gom nhóm, ẩn hiện cột làm một lớp chung ở `ReportPaper` trên các bảng `RptTable`, không viết lại dữ liệu từng báo cáo như kế hoạch ban đầu. Sổ có số dư chạy và báo cáo tài chính không lọc, không gom nhóm dòng.

Lý do: Trum giao việc T47 ngày 09/10/2026.
## QD32. Danh sách chứng từ: gói Free bỏ chip trạng thái, tổng trang và tổng cộng, chi tiết mặc định đóng (09/10/2026)

- Gói Free: chứng từ lưu là được duyệt luôn, nên danh sách không có chip trạng thái, không có vạch vàng dòng chưa ghi, luôn hiện tất cả (bỏ chip Nháp, Đã lưu của QD25). Các gói khác giữ chip Tất cả, Chưa ghi sổ, Đã ghi sổ, Lỗi hạch toán.
- Dòng tổng dưới bảng là Tổng trang: chỉ cộng các phiếu trên trang đang xem.
- Tổng cộng mọi trang (theo bộ lọc đang áp dụng) nằm trên hàng phân trang, số đặt thẳng cột tiền của bảng ngay trên. Cột khuất bên phải thì số bám mép phải.
- Cột Tổng tiền là cột cuối. Bỏ cột Chức năng (nút Xem và menu ⋯ từng dòng): xem phiếu bằng đúp chuột hoặc khung chi tiết; ghi sổ, in, xoá dùng nút Hàng loạt hoặc trong form.
- Khung chi tiết phiếu dưới danh sách mặc định đóng, bấm Mở chi tiết mới hiện.
- Xoá chứng từ (nút Hàng loạt, mục Xoá chứng từ trong menu Tiện ích của form) luôn hỏi lại trước khi xoá. Gói Free xoá được mọi phiếu; gói có ghi sổ chỉ xoá phiếu chưa ghi. Phiếu thuộc kỳ đã khoá sổ không xoá được ở mọi gói. Bản mẫu coi kỳ đã khoá là đến hết tháng 8/2026 (`KHOA_SO_DEN` trong `data/mock.ts`). Bản mẫu chưa có backend: phiếu xoá được ẩn đến khi tải lại trang (`generic/daXoa.ts`).

Lý do: PhuongXT chốt ngày 09/10/2026 theo ảnh góp ý trên màn Thu, chi tiền, áp cho mọi phân hệ (T48).

## QD33. Form phiếu thu chi: đối tượng từ danh mục, lý do lên trên, tháng hạch toán lãi lỗ gói Free (09/10/2026)

- Áp cho 5 loại phiếu ở Thu, chi tiền. Đầu form không còn chip Số phiếu, chip tên màn, ô Loại phiếu, Tổng tiền (tổng ở cuối form). Loại phiếu chọn từ nút Thêm mới.
- Chính giữa đầu form hiện trạng thái: Thêm mới; Đang chỉnh sửa <số phiếu>; Chi tiết phiếu <số phiếu>. Từ T61 đầu form mọi phiếu ở mọi phân hệ làm như vậy: tiêu đề chỉ tên phiếu, không chip Chưa lưu, Số, tên màn, không ô Loại phiếu, không Tổng tiền góc phải. Gói Free không hiện chip trạng thái ghi sổ khi xem phiếu.
- Ô Đối tượng chọn từ danh mục đối tượng (khách hàng, nhà cung cấp, nhân viên), chọn xong điền Mã số thuế. Người giao, nhận và Nhân viên thực hiện gộp thành Người giao dịch.
- Lý do thu, chi đứng trên Diễn giải. Chọn lý do thì Diễn giải và lý do mọi dòng chi tiết đổi theo; sửa lại được từng ô, từng dòng.
- Ngày chứng từ gõ được hoặc chọn bằng lịch.
- Ô quỹ đứng đầu phiếu (T51): phiếu thu, chi tiền mặt có ô Quỹ tiền mặt, chỉ chọn quỹ tiền mặt của chi nhánh lập phiếu; phiếu thu, chi ngân hàng có ô Tài khoản ngân hàng, chỉ chọn tài khoản ngân hàng. Phiếu chuyển quỹ giữ Từ quỹ, Đến quỹ.
- Lưu phiếu mới (nút Lưu, Ctrl+S) thì ở lại form, chuyển sang Chi tiết phiếu vừa lưu; bấm đóng (X, Esc) mới về danh sách. Lưu và thêm vẫn mở phiếu mới tiếp theo (T51).
- Tab Lịch sử (nhật ký từng phiếu) có ở mọi gói, kể cả Free (T51). Màn Nhật ký thao tác chung (X2) vẫn theo gói trong Excel tính năng.
- Nhật ký ghi Thêm mới, Sửa (kèm ô đã đổi, tổng tiền cũ → mới), Xoá chứng từ, người làm, thời điểm. Tab Lịch sử của phiếu hiện các dòng này; thao tác xoá xem ở màn Nhật ký thao tác chung vì phiếu đã xoá không mở lại được (T51).
- Tiêu đề form phiếu thu chi chỉ là tên loại phiếu (Thu tiền mặt, Chi tiền mặt...), không có chữ "mới", không có số phiếu.
- Đối tượng đầu phiếu đổi thì đối tượng mọi dòng chi tiết đổi theo, sửa lại được từng dòng. Đầu mọi phiếu không có ô Diễn giải, Ghi chú chép sang diễn giải (thu chi, chuyển quỹ từ T77, phiếu khác từ T78). Người dùng tự ẩn ô ở Tuỳ chỉnh giao diện phiếu thì không giữ luật đều hàng (T89). Mặc định hai cột trái đầu phiếu đều hàng, không để ô trống: phiếu phân hệ khác Thu chi có Địa chỉ ở cột trái, Ghi chú ở cột giữa cùng hàng Địa chỉ; biên bản đối chiếu công nợ xếp như phiếu thu chi (T78). Phiếu mua, bán (T90): không có ô Nhân viên thực hiện; hàng 1 Đối tượng, Mã số thuế cùng Hạn thanh toán; hàng 2 Địa chỉ, Người giao dịch; Ghi chú kéo qua hai cột trái. Phiếu thu chi: Địa chỉ ở cột giữa dưới Lý do, Ghi chú một hàng riêng kéo qua hai cột trái; thu, chi ngân hàng ghi nhãn Quỹ ngân hàng thay Tài khoản ngân hàng (T78). Chuyển quỹ: hàng 1 Từ quỹ, Đến quỹ; hàng 2 Người thực hiện, Ghi chú (T77). Từ T69 mọi phiếu có ô Ghi chú. Phiếu có ô Lý do: Ghi chú mặc định theo lý do; phiếu khác: mặc định là diễn giải (T78). Gõ Ghi chú thì Diễn giải chép theo; diễn giải từng dòng chi tiết vẫn sửa riêng.
- Tuỳ chỉnh giao diện phiếu (T89), mọi phiếu dùng form chung, có ba khối. Đầu phiếu: bật tắt ô không bắt buộc (người giao dịch, địa chỉ, nhân viên, mã số thuế, hạn thanh toán, ghi chú), ô sau dồn lên; ô có dấu *, ngày, số phiếu luôn hiện. Bảng chi tiết: bật tắt từng cột, trừ Tên hàng hoặc Diễn giải (T86). Chân phiếu: dòng Tổng cộng cuối bảng, khối tổng tiền dưới bảng (phiếu thu chi là Tổng tiền ở dải đáy). Lựa chọn nhớ theo từng màn trên máy người dùng.
- Form phiếu (T105): đầu phiếu (hàng Thanh toán, khung thông tin chung) đứng yên, chỉ vùng bảng chi tiết và các tab cuộn, tiêu đề cột dính. Phần tổng nằm ở dải cố định ngay trên thanh nút (`DaiTong`), khoản bằng 0 hiện mờ; phiếu thu chi giữ Tổng tiền ở dải như cũ.
- Phiếu thu chi bỏ tab Hạch toán (Ghi sổ ở gói Free) trong form. Gói Free không có tab Ghi sổ ở mọi phiếu (T62).
- Form Mua hàng tích Nhận kèm hoá đơn, form Bán hàng tích Lập kèm hoá đơn thì Mẫu số, Ký hiệu, Số, Ngày hoá đơn thành một cột riêng trước cột Ngày chứng từ, Số phiếu. Cột này ba hàng đều với hai cột trái: Mẫu số và Ký hiệu, Số hoá đơn, Ngày hoá đơn, cả bốn ô bắt buộc (T83, thay cách xếp ở cột phải của T68). Mua, bán không có tab Hoá đơn (T62, T83). Phiếu mua, bán có kho: gói dưới Pro chọn một kho ở cột phải đầu phiếu, dưới số phiếu, bỏ cột Kho trên dòng. Mua ghi Kho nhập, trả lại hàng mua ghi Kho xuất; hoá đơn bán hàng ghi Kho xuất, trả lại hàng bán ghi Kho nhập. Lập hoá đơn 3.1.5, hoá đơn điều chỉnh 3.1.6 không có kho; gói Pro chọn kho trên từng dòng. Chi nhánh chỉ có một kho thì phiếu mới điền sẵn kho đó (T83). Số lô, Hạn dùng trên dòng chỉ có ở gói Pro (T68). Mua, bán chọn Tiền mặt ngay thì chọn quỹ tiền mặt của chi nhánh, Chuyển khoản ngay thì chọn quỹ ngân hàng, ngay trên hàng Thanh toán (T78). Nhật ký thêm mới, sửa, xoá áp cho mọi phiếu dùng form chung.
- Phiếu thu chi không có dòng Tổng cộng trong bảng chi tiết vì trùng Tổng tiền. Tổng tiền (kèm số dòng) nằm ở dải cố định đáy form, số thẳng cột Thành tiền.
- Mọi phiếu: menu Tiện ích ghi Sao chép (thay Nhân bản), thêm Tuỳ chỉnh giao diện phiếu để ẩn hiện cột bảng chi tiết; lựa chọn nhớ theo màn trên máy người dùng.
- Bản mẫu chưa có backend: phiếu mới lưu hiện lên đầu danh sách, số phiếu tăng dần; phiếu đã có sửa rồi lưu thì danh sách hiện nội dung mới; giữ tới khi tải lại trang (`generic/daXoa.ts`).
- Gói Free có ô Tháng hạch toán lãi lỗ: mặc định tháng của ngày chứng từ, chọn được các tháng trước chưa khoá sổ. Phiếu chuyển quỹ không có ô này vì không ảnh hưởng lãi lỗ.

Lý do: PhuongXT chốt ngày 09/10/2026 theo ảnh góp ý trên form Thu tiền mặt mới (T49).

## QD34. Tối ưu bộ khung 1 trang nhìn và dữ liệu lớn theo LedgerStudio (09/10/2026)

- Màn danh sách chứng từ (`.page-voucher`) và màn xem báo cáo (`.page-report`): khoá cứng 100vh theo mô hình Flexbox 3 tầng độc lập, chặn triệt để thanh cuộn ngoài cấp trang trên `.main`.
- Bảng danh sách chứng từ tích hợp Virtual Scrolling (`useVirtualScroll`): tự đo chiều cao dòng thật từ DOM bằng trung vị (median) 16 dòng đầu để tránh hở đáy; chế độ vuốt nhanh flushSync với key vị trí để không huỷ/tạo lại DOM node; thuật toán giữ min-width của tiêu đề cột chống giật rung ngang khi cuộn.
- Bổ sung thanh gom nhóm `GroupZone` trên đầu bảng danh sách chứng từ: cho phép chọn cột để gom nhóm đa cấp, tự động tính tổng con (subtotal) theo từng nhóm, hỗ trợ thu gọn và mở rộng từng nút nhóm (`buildGroupedData`).
- Tối ưu hiệu năng cuộn bảng báo cáo lớn: áp dụng CSS `content-visibility: auto` kèm `contain-intrinsic-size: 0 28px` cho các dòng `<tr>` trên bàn xem tờ giấy (`.bc-ban .rpt`), giữ nguyên khung đo ẩn và in ấn.

Lý do: Trum giao việc T50 ngày 09/10/2026, đúc kết từ kiến trúc của LedgerStudio.

## QD35. Gói Free gọn theo hộ kinh doanh, đổi tên phân hệ, Danh mục xuống dưới (09/10/2026)

- Gói Free không có phân hệ Tổng hợp. Bỏ khỏi gói Free: 3.2.5, 10.4.1. Giữ Báo cáo kết quả kinh doanh 10.2.3, xem ở phân hệ Báo cáo.
- Phân hệ Bán hàng, mọi gói: tab chứng từ 3.1.1 tên Xuất bán POS. Chứng từ chỉ đổ về từ phần mềm bán hàng (nút Tải từ FABi), không lập tay, giống Xuất bán POS của Inventory. Gói Free chỉ có tab này. Từ gói Plus có thêm tab Bán hàng 3.1.7 (lập tay bán ngoài POS: tiệc, khách công ty; màn mới khai ở `BO_SUNG`) và Hoá đơn bán hàng 3.1.2.
- Gói Free có phân hệ Kho chỉ với Kiểm kê 5.1.10 và Báo cáo xuất nhập tồn 5.2.3; bỏ Tồn kho tức thời 5.2.4, Sổ chi tiết vật liệu, dụng cụ, hàng hoá 5.2.8.
- Gói Free có Mua hàng 4.1.1 và Sổ công nợ nhà cung cấp 4.2.3 (màn mới, chưa có trong Excel, khai ở `BO_SUNG` của `plan.ts`).
- Gói Free không có tab Đính kèm trong form chứng từ.
- Đổi tên phân hệ: Kế toán tiền thành Thu chi, Thuế GTGT thành Kê khai thuế, Công cụ dụng cụ thành Chi phí phân bổ. Gói Free giữ Chi phí phân bổ và ô Tháng hạch toán lãi lỗ.
- Danh mục nằm dưới đường kẻ, ngay trên Hệ thống; giữa Danh mục và Hệ thống cũng có đường kẻ (T53). Kê khai thuế nằm ngay dưới Công cụ dụng cụ. Áp ở mọi gói.
- Các thay đổi gói ghi tạm ở `THEO_ROADMAP`, `BO_SUNG` của `src/app/plan.ts`; Trum cập nhật Excel tính năng rồi chạy lại `tools/xuat_tinh_nang.py` thì xoá các dòng đó.

Lý do: PhuongXT chốt ngày 09/10/2026 (T52).

## QD36. Sổ thu chi lọc theo quỹ tiền, màn xem báo cáo một tờ liền (09/10/2026)

- Sổ quỹ tiền mặt, Sổ ngân hàng có bộ lọc Quỹ tiền; Sổ công nợ có bộ lọc Đối tượng. Không có bộ lọc Chi nhánh vì sổ theo chi nhánh chọn trên thanh trên.
- Lọc quỹ thì số liệu sổ tính lại theo quỹ đó, không chỉ ẩn dòng, nên tồn đầu, tồn cuối đúng. Danh sách chọn khai cố định ở `ds` của `LocBC` (`bao-cao/danh-sach.ts`).
- Sổ ngân hàng tách theo tài khoản: xem tất cả quỹ thì có cột Quỹ tiền và mặc định khổ ngang. Khổ người dùng chọn nhớ theo báo cáo và khổ mặc định của trường hợp đang xem (`ToGiay.tsx`).
- Gói Free không có Sổ chi tiết tiền 2.2.7 và Sổ công nợ 2.2.5 ở Thu chi; công nợ xem ở Sổ công nợ nhà cung cấp 4.2.3 của Mua hàng.
- Màn xem báo cáo: hàng trên cùng gồm nút về Tất cả báo cáo, ô chọn báo cáo kiêm tiêu đề, ngày, lọc, in, xuất. Ẩn thanh tab của phân hệ Báo cáo khi đang xem một báo cáo. Khung báo cáo kéo tới đáy màn hình.
- Xem trên màn hình là một tờ liền: không ngắt trang, không dòng cộng chuyển trang, không số trang, không nút Liên tục/Từng trang, không nút In ở thanh dưới. In và xuất file vẫn chia trang theo khổ giấy.

Lý do: PhuongXT chốt ngày 09/10/2026 (T54, T55).

## QD37. Màn xem báo cáo gộp T55 và bản Anti (09/10/2026)

- Trong phân hệ Báo cáo, tên báo cáo chỉ hiện ở ô chọn trên hàng trên cùng. PageHead của màn ẩn đi, trừ màn có nút hành động riêng (vd Tờ khai GTGT có Xuất XML, Nộp tờ khai).
- Thanh công cụ báo cáo dùng nút có chữ: Tuỳ chỉnh, Xuất, In (nút chính). Màn rộng dưới 1360px thì Tuỳ chỉnh, Xuất chỉ còn biểu tượng; In luôn có chữ.
- Thanh dưới tờ giấy có nút Tờ in / Bảng dữ liệu. Tờ in là một tờ liền theo QD36. Bảng dữ liệu hiện bảng đầu tiên của báo cáo dạng lưới, cuộn ảo cho dữ liệu lớn, ẩn Khổ và phóng to thu nhỏ. Lựa chọn nhớ trên máy (`bc-che-xem`). In và xuất file ở chế độ nào cũng ra tờ in chia trang.
- Thanh dưới chỉ hiện số dòng khi đếm được dòng.

Lý do: Trum giao T57 ngày 09/10/2026, gộp nền T55 của PhuongXT với ý tưởng nút có chữ và chế độ lưới trong bản nháp của Anti.

## QD38. Báo cáo mua hàng, nhập hàng cho mọi gói (09/10/2026)

- Phân hệ Mua hàng có 5 báo cáo ở mọi gói, kể cả Free. Tổng hợp mua hàng 4.2.2 gom theo nhà cung cấp, Chi tiết mua hàng 4.2.1 mỗi phiếu một dòng. Tổng hợp nhập 4.2.4 gom theo mặt hàng, Chi tiết nhập 4.2.5 mỗi dòng hàng. Thêm Sổ công nợ nhà cung cấp 4.2.3.
- Số liệu tính từ đúng các phiếu mua hàng 4.1.1 trong danh sách (`mua-hang/bao-cao.ts`), theo chi nhánh trên thanh trên, nên các báo cáo khớp nhau.
- Tên 4.2.1, 4.2.2 trong app đổi theo; 4.2.4, 4.2.5 là màn mới khai ở `BO_SUNG`. Trum cập nhật Excel tính năng.
- Sơ đồ Quy trình Mua hàng kiểu hội tụ như Thu chi: các làn Nhập hàng, Hoá đơn và trả lại, Thanh toán, Đối chiếu công nợ có mũi tên đổ về khối Sổ sách, báo cáo.
- Sổ ngân hàng ở chế độ không dùng tài khoản (gói Free) bỏ cột TK đối ứng, ghi Thu, Chi, Tồn như Sổ quỹ (đóng T25).

Lý do: PhuongXT chốt ngày 09/10/2026 (T63).

## QD39. Ô chọn danh mục trong form chứng từ, nguồn chứng từ Mua hàng (09/10/2026)

- Ô nào trong form chứng từ lấy từ danh mục thì là ô chọn có ô tìm (gõ không dấu cũng tìm được). Cuối danh sách có nút Thêm mới; gõ tên chưa có rồi Enter thì mở hộp thêm nhanh.
- Mục thêm mới được chọn luôn cho ô đó và có trong mọi ô cùng danh mục (`ui/ChonDanhMuc.tsx`). Bản mẫu giữ trong phiên tới khi tải lại trang.
- Hàng hoá thêm tại dòng cần Mã và Tên, đơn vị tính tạm "cái", giá 0, sửa trên dòng.
- Phiếu Mua hàng (mua hàng, mua qua sơ chế, trả lại) có nguồn Thủ công hoặc Excel. Không có Tải từ iPOS Inventory ở nút Thêm mới và sơ đồ Mua hàng.

Lý do: PhuongXT chốt ngày 09/10/2026 (T64, T65).

## QD40. Bộ lọc tự sinh và cột lọc bên trái màn xem báo cáo (09/10/2026)

- Màn xem báo cáo có cột Bộ lọc bên trái, luôn hiện, thu gọn được (nhớ trên máy, khoá `bc-loc-thu`). Báo cáo không có bộ lọc nào ngoài kỳ thì không có cột này. Nút phễu trên thanh công cụ bỏ, không có hai nơi lọc.
- Mọi báo cáo tự có bộ lọc theo cột đang hiện: cột chữ thành ô chọn nhiều giá trị (có ô tìm khi trên 8 giá trị), cột số thành ô Từ – Đến. Không tạo cho cột ngày (kỳ chọn ở thanh trên), cột STT, cột chỉ có một giá trị. Bộ lọc khai tay ở `cfg.loc` (`bao-cao/danh-sach.ts`) đứng trước.
- Không tự sinh bộ lọc cho báo cáo tài chính 10.2.2, 10.2.3, 10.2.4, 10.3.1 và tờ khai thuế, vì lọc dòng làm sai ý nghĩa số tổng. Bảng cân đối số phát sinh 10.2.1 có bộ lọc.
- Lọc xong thì dòng tổng tính lại. Bộ lọc áp cho cả Tờ in và Bảng dữ liệu (QD37).
- Màn Tất cả báo cáo là danh sách gọn theo nhóm, một dòng mỗi báo cáo, hai cột. Trên cùng có Ghim và Mở gần đây (khoá `bc-ghim`, `bc-gan-day`). Biểu tượng theo loại: sổ, bảng kê, tờ khai, báo cáo.
- Bảng danh sách (`ui/Table.tsx`) dính cả khối tiêu đề (`thead` sticky), hàng tiêu đề trên kẻ đường dưới bằng bóng thay viền, không đo chiều cao hàng tiêu đề nữa (T67).

Lý do: Trum chốt ngày 09/10/2026 (T58, T66, T67, T75), chọn hướng cột lọc bên trái và danh sách gọn trong bản phác.

## QD41. Hệ thống tài khoản theo chế độ, panel danh mục (đang soạn)

## QD42. Chia bộ báo cáo theo gói và thông tư (10/10/2026)

- Báo cáo hiện khi gói có tính năng và thông tư đang chọn áp dụng báo cáo đó. Thông tư không áp dụng thì ẩn hẳn, không hiện khoá, không mời nâng cấp.
- Thông tư áp dụng khai ở `cheDo` trong `CAU_HINH_BC` (`src/modules/bao-cao/danh-sach.ts`). Thiếu `cheDo` là mọi thông tư. Hàm `apDung` trong `registry.ts` đọc khai báo này. Báo cáo không còn suy "không áp dụng" qua gói thấp nhất; màn khác báo cáo giữ cách cũ.
- Gói Free (TT152) có bộ báo cáo hộ kinh doanh theo iFaster, gồm 17 báo cáo.
  - Thu chi: 2.2.1, 2.2.3, 2.2.5, 2.2.8, 2.2.9. Gói Free có lại 2.2.5 Sổ công nợ, thay ý T54.
  - Bán hàng, mua hàng, kho: 3.2.5, 4.2.1 tới 4.2.6, 5.2.2, 5.2.3.
  - Báo cáo bán hàng, chi tiết bán hàng, bán hàng theo ngày của iFaster không làm riêng: 3.2.1, 3.2.3 đã bỏ ở mọi gói (T99), dùng Sổ doanh thu 3.2.5.
  - Thuế, tổng hợp: 6.2.5, 10.2.3, 10.4.3.
- Thêm 4 báo cáo cho mọi gói, mọi thông tư: 2.2.8 Tổng hợp quỹ tiền, 2.2.9 Báo cáo dòng tiền, 4.2.6 Mua hàng theo ngày, 10.4.3 Sổ chi phí. Mã chưa có trong Excel, khai ở `BO_SUNG`; gói mở thêm khai ở `THEO_ROADMAP`. Khi cập nhật Excel (T33) thì đưa vào Excel rồi xoá các dòng này.
- Sổ doanh thu 3.2.5 theo TT152 ghi ký hiệu S2a-HKD như iFaster, chờ kế toán trưởng duyệt (T04).
- Chỉ áp dụng TT58: 2.2.7, 10.4.1. Chỉ TT152, TT58: 6.2.5.

Lý do: Trum chốt ngày 10/10/2026 (T97), theo bộ báo cáo hộ kinh doanh của iFaster đọc cùng ngày.

## QD43. Bộ sổ TT58 theo phương pháp thuế

- Chế độ TT58 có thêm hai lựa chọn ở Thông tin đơn vị: phương pháp tính thuế GTGT (tỷ lệ % trên doanh thu, khấu trừ) và TNDN (tỷ lệ % trên doanh thu, trên thu nhập tính thuế). Mặc định trường hợp 2.
- Trường hợp quyết định sổ nào hiện (khai `th` trong `CAU_HINH_BC`): TH1 S1; TH2 S2a, S2b, S2c, S2d; TH3 S3a, S3b; TH4 S2b, S2c, S2d, S3b. S4a, S4b, S4c, S4d hiện mọi trường hợp. B01-DNSN, B02-DNSN chỉ hiện ở TH2, TH4 (nộp TNDN trên thu nhập tính thuế mới phải lập).
- S1, S2a, S3a dùng chung màn 3.2.5, ký hiệu và bố cục đổi theo trường hợp; TH4 ẩn màn này.
- Biểu mẫu dựng theo bộ file `D:\IACC-CLOUD\TT58` (bản dựng lại từ nguồn thứ cấp), kể cả 3 điểm chưa chắc; chờ kế toán trưởng đối chiếu Công báo (T04). Tỷ lệ % nhóm ngành là tỷ lệ mẫu.
- Phiếu thu, chi, nhập, xuất TT58 in đủ ô ký theo biểu mẫu, gồm Kế toán trưởng. Đơn vị không có kế toán trưởng tự xoá ô ở Thiết kế mẫu in.
- Gói Standard mở 7.2.1 (Sổ TSCĐ, S4b-DNSN) để đủ bộ sổ TT58.

Lý do: Trum chốt ngày 10/10/2026 (T108).

## QD44. Thiết kế lại màn hình Gói thuê bao và bộ logo nhận diện 4 gói (10/10/2026)

- Bộ nhận diện logo 4 gói (`src/ui/GoiLogo.tsx`):
  + Giữ nguyên hệ màu gốc: Free xám thép (`--fr`), Standard xanh ngọc (`--st`), Plus xanh dương hoàng gia (`--md`), Pro vàng hổ phách (`--ad`).
  + Phối gradient đa tầng sắc nét, viền specular phản quang ánh gương và bóng đổ màu phát quang (`glow`).
  + Biểu tượng vector SVG riêng biệt mang tính biểu trưng cho từng gói:
    * Free (F): Cánh lá mầm vươn lên, tượng trưng khởi đầu tinh gọn, 0 đ trọn đời, TT152.
    * Standard (S): Chiếc khiên chuẩn hoá 2 nửa vát cạnh kèm checkmark, biểu tượng chuẩn mực DN siêu nhỏ, TT58.
    * Plus (PL): Ngôi sao tăng trưởng 4 cánh kim cương kết hợp dấu cộng, bứt phá chuỗi 1–10 điểm, Nợ/Có, TT133.
    * Pro (PR): Vương miện hoàng gia 5 đỉnh vát cạnh kim cương, đại diện chuỗi lớn không giới hạn, TT99.
  + Nhãn gói `.pk`: nâng cấp gradient rực rỡ và viền kính cho toàn bộ app, có prop `logo` tùy chọn nhúng icon SVG.

- Màn hình Gói thuê bao (`src/modules/he-thong/GoiThueBao.tsx`):
  + Thẻ hiện trạng bản quyền (Hero Status Card): logo gói 52px glow, tên đơn vị, MST, chế độ kế toán, hạn dùng và thanh đếm ngày.
  + Bộ chuyển đổi kỳ thanh toán Năm / Tháng với huy hiệu "Tiết kiệm 20%".
  + 4 Thẻ gói dịch vụ: định vị phân khúc F&B rõ ràng, giá to bản, badge "Đang sử dụng", "Khuyên dùng cho chuỗi". Mỗi thẻ có nút CTA, thanh tiến độ tính năng mini, danh sách 5 tính năng cốt lõi.
  + Bảng so sánh 120 tính năng theo phân hệ: ô tìm kiếm tính năng real-time, checkbox lọc chỉ tính năng khác biệt, nút mở rộng/thu gọn tất cả, highlight cột gói đang dùng.
  + Khối Hỏi đáp thường gặp (FAQ) và modal xác nhận chuyển đổi gói đồng bộ chế độ kế toán.

Lý do: Trum giao việc thiết kế lại màn hình Gói thuê bao và logo 4 gói ngày 10/10/2026 (T119).

## QD45. Ẩn tạm mẫu báo cáo do agent tự dựng (10/10/2026)

- Sổ, báo cáo tài chính, tờ khai chưa có mẫu Trum cung cấp thì ẩn tạm, không xoá. Báo cáo quản trị (loại `baocao`) và mẫu in phiếu giữ nguyên.
- Nguồn được giữ: TT58 theo file ở `D:\IACC-CLOUD\TT58` (T108), TT152 theo bộ báo cáo hộ kinh doanh iFaster (QD42).
- Khai ở trường `anTam` trong `CAU_HINH_BC` (`src/modules/bao-cao/danh-sach.ts`). `apDung` trong `registry.ts` đọc trường này, nên menu, tab, Tất cả báo cáo, sơ đồ Quy trình tự ẩn. Mở thẳng link thì `ScreenRoute` hiện "Báo cáo chưa có mẫu".
- Hiện lại một báo cáo: bỏ chế độ đó khỏi `anTam`. Xoá hẳn chỉ khi Trum bảo.
- Đang ẩn (23 mã):
  - Mọi chế độ: 2.2.2, 2.2.4, 2.2.6, 6.2.3 (tờ khai GTGT), 7.2.3, 7.2.4, 9.2.1, 9.2.2, 10.2.1, 10.2.4, 10.2.5.
  - TT58, TT133, TT99: 2.2.1, 2.2.3.
  - Thẻ kho 5.2.1, Xuất nhập tồn 5.2.3 hiện lại ở mọi chế độ từ 11/10/2026, dạng báo cáo quản trị (QD52).
  - TT133, TT99: 2.2.5, 3.2.5, 10.2.3.
  - TT152, TT133, TT99: 5.2.8, 6.2.4, 7.2.1, 10.2.2, 10.4.2.
- Gói Plus, Pro (TT133, TT99) tạm không còn sổ, báo cáo tài chính. `tools/kiem_tra.py` hạ ngưỡng số màn từ 140 xuống 125.

Lý do: Trum chốt ngày 10/10/2026 (T122). Ký hiệu, bố cục các mẫu này do agent dựng theo hiểu biết, chưa đối chiếu văn bản gốc. Trum sẽ đưa mẫu sau.

## QD46. Màn Tổng quan: chỉ số và bộ lọc (10/10/2026)

- Tổng quan trả lời theo thứ tự: lời hay lỗ, còn bao nhiêu tiền, vận hành có khoẻ không, tiền đi đâu.
- Bộ lọc: Kỳ (Tháng này, Tháng trước, Quý này, Từ đầu năm), So với (Kỳ trước; Kế hoạch để mờ tới khi có dữ liệu kế hoạch), Chi nhánh chọn nhiều. Nút Tuỳ chỉnh ẩn, hiện, sắp xếp khối, lưu theo đơn vị và người dùng.
- Lọc chi nhánh: doanh thu, giá vốn theo chi nhánh; chi phí phân bổ theo tỷ trọng doanh thu; số đọc từ sổ cái (tiền, công nợ, tồn kho, thuế) luôn là toàn doanh nghiệp, có ghi chú.
- 8 chỉ số sức khoẻ, có đèn xanh, vàng, đỏ: chi phí cốt lõi (giá vốn + lương) ≤ 60%, tỷ lệ giá vốn ≤ 35%, chi phí mặt bằng ≤ 10%, doanh thu hoà vốn, số ngày tồn kho, số ngày thu tiền và trả tiền, hệ số thanh toán hiện hành ≥ 1,2, thuế GTGT còn phải nộp. Ngưỡng là ngưỡng ngành F&B thông dụng, chờ Trum chỉnh.
- Mọi số đọc từ `kqkd`, `tongKy`, `chiPhiThang`, `soCai`, `DAILY`, không sinh số mới. Tính ở `src/modules/home/chiSo.ts`.
- Link sang báo cáo gốc chỉ hiện khi báo cáo đó đang hiện ở gói và thông tư (QD45).
- Gói Free: 4 thẻ đầu, Thác nước lợi nhuận, Xu hướng; khối còn lại hiện khoá mời nâng cấp.

Lý do: Trum giao việc T133 ngày 10/10/2026, duyệt các mặc định do agent đề xuất.

## QD47. Nhóm danh mục, đồng ý chia sẻ thông tin cá nhân, phương thức thanh toán (11/10/2026)

- Danh mục có 5 màn nhóm riêng: nhóm hàng hoá, nhóm đối tượng, nhóm mục chi phí, nhóm công việc, nhóm kho. Mỗi màn đứng ngay sau danh mục cha, gói nào cũng mở. Ô Nhóm của danh mục cha chọn từ màn nhóm.
- Nhóm hàng hoá giữ thông tin ngầm định cho hàng hoá: 5 tài khoản, mục chi phí, phương pháp tính giá, thuế suất, tính chất, theo dõi tồn kho, kho mặc định. Hàng hoá chọn nhóm thì ô trống tự điền. Ô đã có giá trị khác thì hỏi trước khi áp.
- Sửa nhóm hàng không tự đổi hàng hoá đã gắn. Nút "Áp cho N hàng hoá trong nhóm" đã bỏ từ 11/10/2026 (T154, QD51).
- Kho có mục chi phí, công việc ngầm định, địa chỉ, số điện thoại, người liên hệ, ghi chú. Phiếu kho tự lấy mục chi phí, công việc theo kho là việc sau, chưa làm.
- Đối tượng và người dùng có ô "Đã đồng ý chia sẻ thông tin cá nhân". Ô bắt buộc với mọi loại, kể cả tổ chức có MST. Thêm mới để trống, chưa tích thì không lưu được.
- Màn Người dùng dùng panel Thêm, Sửa như danh mục.
- Danh mục phương thức thanh toán đứng sau Quỹ tiền: loại chứng từ thu tiền (Thu tiền mặt hoặc Thu ngân hàng), TK Nợ, đối tượng, công việc, mục chi phí ngầm định. Trước mắt chỉ phiếu bán hàng có ô Phương thức thanh toán, hiện khi thu tiền ngay.
- Đồng bộ hoá đơn POS có tích "Tự động hạch toán chứng từ theo phương thức thanh toán". Phiếu thu đi qua 131: Nợ TK của phương thức, Có 131. Bán hàng kéo chi tiết thì mỗi hoá đơn một phiếu thu. Kéo tổng hợp thì mỗi ngày, mỗi phương thức một phiếu.

Lý do: Trum giao T136, T137 ngày 10/10/2026, chốt các mặc định agent đề xuất ngày 11/10/2026.

## QD48. Thứ tự thiết lập danh mục, danh mục theo thông tư (11/10/2026)

- Sơ đồ Khởi tạo danh mục vẽ kiểu làn như Thu chi, 7 làn đánh số theo thứ tự phải làm. Khối cuối là Số dư ban đầu.
  1. Nền tảng: chi nhánh, tài khoản, loại thuế, tiền tệ, tỷ giá.
  2. Chi phí: nhóm mục chi phí, mục chi phí, nhóm công việc, công việc.
  3. Kho: nhóm kho, kho.
  4. Hàng hoá: đơn vị tính, nhóm hàng, hàng hoá, quy đổi, bảng giá.
  5. Đối tượng: nhóm đối tượng, đối tượng.
  6. Tiền: quỹ tiền, phương thức thanh toán.
  7. Hạch toán: lý do, bút toán tự động.
- Thứ tự chỉ đánh số và nối mũi tên, không khoá danh mục sau khi danh mục trước chưa có dữ liệu. Làn trống theo gói hay thông tư thì bỏ, số đánh lại liền nhau.
- Danh mục tài sản cố định (1.13) nằm ở phân hệ Tài sản cố định, không nằm trong Danh mục.
- Gói và thông tư chọn riêng ở Hệ thống. Danh mục lọc theo cả hai: gói quyết định danh mục nào mở; thông tư quyết định phần tài khoản. Thông tư không ghi Nợ/Có (TT152, TT58) ẩn Hệ thống tài khoản, Bút toán tự động, mọi cột và ô tài khoản.
- Danh mục nhóm không có trường Thuộc nhóm. Tài khoản có ô tích Tổng hợp: tích là tài khoản mẹ, bỏ tích là tài khoản hạch toán; tài khoản đang có tài khoản con thì luôn tích.
- Mọi danh mục có nút chọn cột như danh sách chứng từ. Danh sách chọn gồm mọi trường của form Thêm/Sửa còn hiện theo gói, thông tư; trường chưa có cột thì mặc định ẩn.
- Mọi ô một ngày dùng chung ô có lịch `ONgay` (`src/ui/ChonNgay.tsx`), giá trị vẫn là dd/mm/yyyy.

Lý do: Trum giao T146 đến T149 ngày 11/10/2026, chốt các mặc định agent đề xuất cùng ngày.

## QD49. Hàng hoá theo iFaster: thuế ngành nghề, thương hiệu (11/10/2026)

- Hàng hoá ở TT152, TT58 khai thuế theo nhóm ngành nghề con, danh sách 37 ngành nghề lấy từ iFaster. Chọn ngành nghề con thì tự điền nhóm ngành nghề và % GTGT, % TNCN (TT58 ghi là TNDN). Hai ô tỷ lệ chỉ đọc (sửa ở T154, QD51).
- TT133, TT99 giữ thuế suất GTGT 0, 5, 8, 10%, không có khối ngành nghề.
- Nhóm hàng hoá có ngành nghề con ngầm định ở khối Thông tin chung. Hàng chọn nhóm thì tự điền khi ô ngành nghề đang trống.
- ~~Danh mục Thương hiệu đứng sau Chi nhánh, đồng bộ từ FABi.~~ Bỏ danh mục Thương hiệu cho mọi đơn vị (PhuongXT chốt 12/10/2026, T166). Ô Thương hiệu vẫn còn: hàng hoá thuộc một thương hiệu; kho phục vụ nhiều thương hiệu, để trống là mọi thương hiệu. Danh sách chọn lấy từ dữ liệu FABi.
- Form hàng hoá có Kho theo dõi, Nhà cung cấp (để trống là tất cả) và bảng quy đổi ĐVT có hộp thêm, sửa như iFaster.

Lý do: Trum giao T151 ngày 11/10/2026, chốt các đề xuất của agent cùng ngày.

## QD50. Sản xuất ở Kho theo iPOS Inventory (11/10/2026)

- Kho có 4 tab phiếu như iPOS Inventory: Xuất sơ chế, Nhập sơ chế, Xuất chế biến, Nhập chế biến. Phiếu nhập phải chọn phiếu xuất làm tham chiếu.
- Form phiếu dùng form chứng từ chung của IACC Cloud, chỉ lấy cột của iPOS Inventory. Chưa làm số lô.
- Xuất ghi Nợ 154 / Có 152. Nhập ghi Nợ 152 / Có 154.
- Công thức sơ chế, chế biến làm theo iPOS Inventory: chip trạng thái, danh sách gộp ô theo nguyên vật liệu, form chi tiết.

Lý do: Trum giao T152 ngày 11/10/2026, chốt các đề xuất của agent cùng ngày.

## QD51. Danh mục theo iFaster, công thức theo iPOS Inventory (11/10/2026)

- Tài khoản: Cấp chọn 1–5, sửa được. Đổi cấp thì Thuộc tài khoản chỉ liệt kê tài khoản cấp ngay trên. Loại tài khoản chọn trong danh sách Loại 0–9 của hệ thống tài khoản.
- Thuế theo ngành nghề (TT152, TT58): chọn ngành nghề con thì hai ô tỷ lệ tự điền và chỉ đọc.
- Hộp quy đổi trong form hàng hoá làm theo iFaster, chỉ áp cho hàng đang sửa. Áp cho nhiều hàng thì khai ở danh mục Quy đổi ĐVT, ô Hàng hoá áp dụng chọn nhiều, để trống là mọi hàng hoá. Diễn giải tự sinh dạng "1 Thùng = 24 Lon".
- Mọi ô chọn nhiều trong form danh mục, công thức dùng kiểu iFaster: dòng tên và mã, ô tìm, chân có Tất cả, thêm mới, làm mới; mục đã chọn hiện thẻ có dấu ×. Ô lọc ở báo cáo, Tổng quan, màn khởi tạo FABi chưa đổi.
- Nhóm hàng không còn Loại hàng, Theo dõi tồn kho, Kho theo dõi, Kho mặc định và nút Áp cho N hàng hoá.
- Công việc chỉ còn Mã, Tên, Mô tả, Trạng thái.
- Bảng giá: Loại giá (Giá nhập, Giá bán), Hàng hoá, ĐVT, Thời gian áp dụng từ–đến, Đơn giá, VAT, Nhà cung cấp (chỉ với giá nhập), Kho áp dụng.
- Form công thức sơ chế, chế biến theo bố cục iPOS Inventory, không có Mức tăng, giảm tối đa. Tổng chi phí công thức chế biến kèm tỷ lệ chi phí nguyên vật liệu trên giá bán (food cost).

Lý do: Trum giao T154, T156 ngày 11/10/2026, chốt các đề xuất của agent cùng ngày. Tỷ lệ food cost do agent chọn thay con số 100% của iPOS Inventory.

## QD52. Báo cáo bán hàng, kho bổ sung (11/10/2026)

- Bán hàng có thêm Bán hàng theo ngày, Tổng hợp bán hàng, Chi tiết bán hàng, lấy từ chứng từ Xuất bán POS.
- Kho có thêm Tổng hợp nhập, Chi tiết nhập, Tổng hợp xuất, Chi tiết xuất, Tổng hợp hàng trả, Chi tiết hàng trả. Hàng trả gồm khách trả lại và trả nhà cung cấp. Báo cáo 5.2.2 giữ nguyên.
- Thẻ kho, Xuất nhập tồn là báo cáo quản trị kho như iPOS Inventory, hiện ở mọi thông tư, không gắn ký hiệu mẫu sổ. Bấm mã hàng ở Xuất nhập tồn mở Thẻ kho đã lọc mặt hàng, kho, kỳ.
- Báo cáo mới mở ở gói Standard, Plus, Pro, mọi thông tư.
- Báo cáo chi tiết nhiều dòng xem theo trang 100 dòng (khai `phanTrang` trong `CAU_HINH_BC`); in, xuất Excel, HTML vẫn đủ mọi dòng.

Lý do: Trum giao T157 ngày 11/10/2026, chọn phương án hiện Thẻ kho, Xuất nhập tồn dạng báo cáo quản trị.

## QD53. Điều chuyển giữa chi nhánh và chuyển kho (12/10/2026)

- Xuất điều chuyển, Nhập điều chuyển dùng khi chuyển hàng giữa hai chi nhánh. Phiếu nhập phải chọn phiếu xuất đang chờ nhập, hai phiếu tham chiếu nhau. Xuất ghi Nợ 1368 / Có 152, nhập ghi Nợ 152 / Có 3368.
- Chuyển kho dùng khi chuyển giữa các kho trong cùng chi nhánh, không hạch toán.

Lý do: Trum giao T155 ngày 11/10/2026, chọn hạch toán qua 1368, 3368 theo đề xuất của agent.

## QD54. Giao diện điện thoại theo IVT Pro (12/10/2026, cập nhật 13/10/2026)

- iaccdemo có giao diện điện thoại. Thay QD06.
- Giao diện điện thoại làm theo app IVT Pro (iPOS Inventory). IVT Pro là app của iPOS, nên được dùng lại màu, biểu tượng, hình minh hoạ của IVT. Luật QD12 không áp cho app iPOS.
- Làm khung chung trước, rồi tới màn nghiệp vụ. Kho là một phân hệ, các phân hệ khác dùng cùng khung.
- Hỗ trợ iPhone 13 trở lên (bề rộng 375pt tới 440pt), thiết kế theo 390pt của iPhone 13. Trum chốt 13/10/2026.
- Bản điện thoại dùng phông `'Be Vietnam Pro', -apple-system, 'Segoe UI', Roboto, sans-serif` cho mọi máy, giống web. Không dùng phông SF Pro của IVT vì giấy phép Apple.
- Biểu tượng: thanh dưới và hình màn trống vẫn dùng của IVT. Ô phân hệ ở tab Nghiệp vụ dùng biểu tượng khối đặc của bản web (`Icon` theo `m.icon`, như sidebar, QD23).
- Thương hiệu: thanh trên tab Trang chủ hiện logo ACCOUNTING của web thay chữ tiêu đề.
- Kế hoạch chi tiết ở `docs/ke-hoach-mobile-ivt.md`.

Lý do: Trum giao T170 ngày 12/10/2026, duyệt 3 điểm mới ngày 13/10/2026 (T173). Giữ bản điện thoại cùng concept với bản web iaccdemo, IVT chỉ lấy bố cục, thanh dưới, hình minh hoạ.

## QD55. Màn xem báo cáo dạng bảng, tờ in thành xem trước khi in, bộ lọc trong nút phễu (13/10/2026)

- Màn xem báo cáo mặc định là bảng dữ liệu: trên bảng có tên báo cáo và một dòng phụ (chi nhánh hoặc địa điểm kinh doanh, kỳ) căn giữa. Bỏ nút chuyển Tờ in / Bảng dữ liệu và chọn khổ ở màn chính (thay phần Tờ in mặc định của QD37).
- Thanh công cụ nằm đầu khung bảng, dồn phải: phễu lọc, ô Tìm trong báo cáo, Tuỳ chỉnh, Xuất, In. Ô tìm chỉ lọc dòng trên màn xem, không đổi số in.
- Nút In mở bản xem trước khi in toàn màn hình: tờ in theo khổ, chọn Dọc/Ngang, zoom, nút In gọi hộp in, Đóng hoặc Esc để quay lại. Xuất PDF trong menu Xuất vẫn in thẳng. Mẫu in chứng từ và báo cáo không có bảng (tờ khai) vẫn vẽ tờ như cũ.

- Màn xem báo cáo không còn cột Bộ lọc bên trái. Thanh công cụ có nút phễu ghi khoảng ngày đang xem và số bộ lọc đang bật; bấm mở popup gồm Khoảng ngày, các ô lọc (khai tay ở `cfg.loc` và tự sinh theo cột như QD40), Ẩn dòng không phát sinh, nút Xoá lọc, Xem báo cáo. Bấm Xem báo cáo thì đóng popup và vẽ lại báo cáo.
- Điều kiện đang lọc không hiện trên thanh (chỉ số bộ lọc trên nút phễu). Trên tờ in, dưới dòng kỳ ghi điều kiện đang lọc (vd "Kênh bán: Tại quán", không có chữ "Điều kiện lọc:"); bảng dữ liệu có dòng "Điều kiện lọc: …" trên đầu bảng.
- Phần còn lại của QD40 (bộ lọc tự sinh, không tự sinh cho báo cáo tài chính và tờ khai, lọc xong tính lại dòng tổng) giữ nguyên.

Lý do: PhuongXT chốt ngày 13/10/2026 (T179), báo không cần Trum duyệt: cột lọc bên trái chiếm chỗ của tờ báo cáo; đặt ô lọc thẳng trên thanh thì chật khi nhiều bộ lọc; xem báo cáo dạng bảng gọn hơn, tờ in chỉ cần khi in. Thay phần cột lọc trái của QD40 và phần Tờ in mặc định của QD37.

## QD56. Ẩn số thẻ, khối công nợ ở đối tượng và hạn thanh toán với gói Free, Standard (13/10/2026)

- Ở danh mục Đối tượng (1.5): ẩn ô Số thẻ trong khối Ngân hàng và toàn bộ khối Công nợ (Bảng giá, Điều khoản thanh toán, TK công nợ) ở panel Thêm/Sửa đối tượng với gói Free và Standard. Bảng danh mục đối tượng ẩn cột Điều khoản thanh toán và TK công nợ ở gói Free và Standard.
- Ở form chứng từ: ẩn ô Hạn thanh toán ở đầu form và trong danh sách trường tuỳ chỉnh đầu phiếu với gói Free và Standard (vẫn giữ hình thức thanh toán Chưa thanh toán/Công nợ để ghi nhận sổ công nợ đơn giản).
- Ở danh sách chứng từ: ẩn cột Hạn thanh toán và trong hộp tuỳ chỉnh cột với gói Free và Standard. Giữ cột Đã trả/Đã thu và Còn phải trả/Còn phải thu.
- Báo cáo: giữ nguyên các sổ công nợ (2.2.5, 4.2.3) như T52/T141 đã duyệt.

Lý do: Trum chốt ngày 13/10/2026 (T180). Khách hàng dùng gói Free, Standard theo dõi tài chính gọn nhẹ, không dùng bảng giá hay điều khoản thanh toán phức tạp.

## QD57. Trang chủ điện thoại không có thanh trên, thiết kế mẫu in chỉ dùng máy tính (14/10/2026)

- Trang chủ điện thoại (`trang-chu/tong-quan`, `trang-chu/ban-lam-viec`) không hiện thanh trên chung (logo ACCOUNTING, chọn chi nhánh). Chọn chi nhánh nằm ở chip "CN:" trong đầu trang chủ. Thay điểm Thương hiệu của QD54.
- Màn 11.11 Tự thiết kế phiếu in, báo cáo không có bản điện thoại, vẫn ra màn báo dùng máy tính.

Lý do: Trum duyệt ngày 14/10/2026 (T222). Trang chủ giống IVT, đầu trang dành cho số liệu. Kéo thả thiết kế mẫu in trên màn 390px không dùng được.

## QD58. Cách tính chi phí NVL theo chi nhánh (14/10/2026)

- Gói Free có 3 cách tính chi phí NVL, chọn riêng cho từng chi nhánh ở Danh mục chi nhánh. Chưa chọn thì theo Giá thành iPOS Inventory.
  - Giá thành iPOS Inventory: tổng số lượng món bán × giá thành món trên iPOS Inventory, cộng chi phí NVL tiêu hao (xuất huỷ + xuất điều chỉnh − nhập điều chỉnh).
  - Giá thành nhập tay: món có bán trong kỳ, số lượng bán, giá thành người dùng tự nhập (gõ trên bảng hoặc nhập Excel theo mã món). Món chưa có giá tính bằng 0.
  - Tổng chi phí NVL trong tháng: tổng tiền phiếu nhập mua hàng hoá trong tháng, gồm thuế GTGT. Chỉ lấy phiếu nhập mua.
- Đổi cách tính chỉ áp dụng từ tháng đầu chưa khoá sổ; tháng đã khoá giữ cách cũ, số cũ.
- Xem cả đơn vị thì cộng chi phí NVL từng chi nhánh, mỗi chi nhánh theo cách riêng. Trang chủ, Báo cáo kết quả kinh doanh gói Free dùng số này.
- Màn mở từ trang chủ gói Free có nút về Trang chủ và nút Xuất Excel.

Lý do: PhuongXT chốt ngày 14/10/2026 (T232). Chuỗi có chi nhánh chưa dùng iPOS Inventory đủ để có giá thành món, cần cách tính thay thế.

## QD59. Bộ lọc báo cáo theo kiểu danh sách chứng từ (14/10/2026)

- Màn xem báo cáo trên máy tính dùng thanh lọc như danh sách chứng từ (QD25): ô nhãn trên viền, nút Bộ lọc nâng cao, nút Lọc. Bỏ nút phễu mở popup của QD55.
- Ô ngoài mặc định: Khoảng ngày, Tìm trong báo cáo, ô đầu khai tay trong `cfg.loc`. Ô tự sinh theo cột (QD40) và Ẩn dòng không phát sinh nằm trong Bộ lọc nâng cao. Đưa ra ngoài tối đa 4 ô, lưu theo từng báo cáo.
- Lọc, đổi kỳ, ô Tìm chỉ áp khi bấm Lọc hoặc Enter trong ô Tìm. Nút Lọc thay nút Xem báo cáo.
- Báo cáo tài chính, tờ khai không có ô lọc dòng thì chỉ có Khoảng ngày và nút Lọc.
- Giữ nguyên: dòng điều kiện lọc trên tờ in và bảng dữ liệu (QD55), giao diện điện thoại.

Lý do: Trum duyệt ngày 14/10/2026 (T237). Hai loại màn cùng một kiểu lọc, người dùng không phải học hai cách.

## QD60. Phân trang Bảng dữ liệu báo cáo (14/10/2026)

- Màn xem báo cáo trên máy tính, chế độ Bảng dữ liệu: phân trang mặc định 100 dòng/trang, chọn 100, 200, 500. Lựa chọn lưu trên máy, chung mọi báo cáo.
- Thanh phân trang luôn hiện, kể cả khi chỉ có 1 trang. Báo cáo có dòng tổng thì ghim cuối mọi trang 2 dòng: Tổng trang (cộng dòng trên trang đang xem), rồi Tổng báo cáo (tổng cả báo cáo theo bộ lọc). Trum sửa ngày 16/11/2026 (T867). Tổng trang bám ngay dưới dòng dữ liệu cuối; Tổng báo cáo nằm ở chân khung bảng, sát trên thanh phân trang, kể cả khi ít dòng (T868).
- Bấm Lọc, đổi kỳ, tìm, đổi số dòng/trang thì về trang 1.
- Tờ in, bản in, xuất file, giao diện điện thoại giữ nguyên.

Lý do: Trum duyệt ngày 14/10/2026 (T238).

## QD61. Gói Free khai số dư ban đầu quỹ ở Danh mục Quỹ tiền (14/10/2026)

- Gói Free không còn màn Số dư ban đầu riêng ở Thu chi. Số dư ban đầu từng quỹ khai ở Danh mục Quỹ tiền: cột Số dư ban đầu, ô cùng tên trong form thêm, sửa quỹ.
- Đường dẫn cũ (`tien/so-du-ban-dau`, sơ đồ quy trình, khai số dư sau khi thêm chi nhánh từ FABi) chuyển sang Danh mục Quỹ tiền.
- Gói khác vẫn khai số dư ở Tổng hợp 10.1.3.

Lý do: PhuongXT chốt ngày 14/10/2026 (T245). Gói Free chỉ khai số dư tiền, khai ngay lúc tạo quỹ gọn hơn mở màn riêng.

## QD62. Đồng bộ FABi chỉ kéo chi tiết theo hoá đơn (15/10/2026)

- Mọi gói: mỗi hoá đơn FABi là một chứng từ Xuất bán POS. Bỏ cách tổng hợp theo kênh và lựa chọn ở Cấu hình kế toán, khởi tạo đơn vị, điện thoại. Thay điểm cấu hình đồng bộ của T113.
- Danh sách Xuất bán POS không còn nhãn cách đồng bộ, dải Đã/Chưa đồng bộ (T118) và nút Đồng bộ POS (T117). Đồng bộ chạy tự động; tiện ích đồng bộ FABi vẫn giữ.

Lý do: PhuongXT chốt ngày 15/10/2026 (T247). Một cách đồng bộ duy nhất, xem được từng đơn, cách thanh toán; màn danh sách gọn.

## QD63. Bộ biểu tượng Solar nâng cao (15/10/2026)

Thay QD23 phần biểu tượng, web và điện thoại cùng dùng. Tên gọi trong `src/ui/Icon.tsx` giữ nguyên, màn nào cũng gọi như cũ.

- Bỏ bộ iFaster. 9 phân hệ dùng Solar như các biểu tượng khác.
- Đồ vật và phân hệ dùng Solar Bold Duotone: lớp chính đặc, lớp phụ (`class="l2"`) do CSS tô.
- Mỗi biểu tượng thuộc một trong 8 nhóm màu nghiệp vụ, khai trong bảng `NHOM` của `tools/xuat_bieu_tuong.py`: tiền, chi, ngân hàng, thuế, báo cáo, chứng từ, kho, hệ thống. Màu nằm ở biến `--k-*` trong `app.css`.
- Biểu tượng lớn trong thẻ (thẻ số liệu, thẻ nhóm Trung tâm báo cáo) dùng `ONen kieu="dac"`: ô đổ màu nhóm, biểu tượng trắng.
- Biểu tượng nhỏ nằm trong ô nền (Thao tác nhanh, menu Khác, Ctrl K, ô phân hệ điện thoại) dùng `ONen kieu="nhat"`: nền nhạt, biểu tượng màu nhóm.
- Thanh bên: mục thường hiện bản nét Solar Linear màu `#8197a8`. Mục đang chọn hoặc rê chuột hiện bản khối màu trắng, lớp phụ cam nhạt.
- Bảng nổi Thao tác nhanh ở thanh bên dùng icon như thanh bên, không có ô nền.
- Nút thao tác, dòng bảng, form dùng Solar Linear nét 1.8.
- Thanh dưới và hình màn trống điện thoại vẫn của IVT.
- `src/ui/icon-dac.ts` sinh bởi `python tools/xuat_bieu_tuong.py`, không sửa tay. Nguồn Solar (CC BY 4.0) ghi ở đầu file, không được xoá.
- Mẫu đã chốt: https://claude.ai/artifact/X9uknzvG2Bgc26Vgo6GjKm

Lý do: Trum chốt việc T275 ngày 15/10/2026.

## QD64. Ô tích tuỳ chọn thành nút bật tắt

- Ô tích bật hoặc tắt một tuỳ chọn có nhãn đi kèm dùng nút bật tắt: thêm `className="bat-tat"` vào `input type="checkbox"`. Ví dụ: Ẩn thẻ hết phân bổ, các ô trong form tài khoản, Thiết kế mẫu in, ẩn hiện cột, khối trang chủ.
- Giữ ô tích vuông khi chọn nhiều mục. Gồm: ô chọn dòng, ô chọn tất cả, giá trị trong khung lọc cột, phiếu chọn để làm hàng loạt, màn trong hộp Tuỳ chỉnh thao tác nhanh.
- CSS nằm ở mục T276, T280 cuối `src/styles/app.css`. Ô mới thêm sau này theo đúng luật trên.

Lý do: Trum chốt việc T280 ngày 16/10/2026.

## QD65. Điện thoại bỏ sơ đồ quy trình, phiếu nhập liệu 1 màn

- Điện thoại, mọi gói: không còn sơ đồ quy trình. Bấm phân hệ ở tab Nghiệp vụ vào thẳng danh sách chứng từ chính (`manDauMobile` trong `src/ui/mobile/manMobile.ts`). Các loại phiếu của phân hệ là tab chữ trên đầu danh sách.
- Danh mục, báo cáo trước chỉ có trong sơ đồ nằm ở tab "Báo cáo theo dõi" của danh sách.
- Đường dẫn `…/quy-trinh` cũ tự chuyển sang danh sách.
- Phân hệ không có màn nào chạy trên điện thoại thì tab Nghiệp vụ ẩn đi. Vd Kê khai thuế gói Free chỉ có Danh sách tờ khai.
- Web vẫn giữ sơ đồ quy trình.
- Phiếu nhập liệu điện thoại, mọi gói: một màn, bấm "Lưu lại" là xong, không còn 5 bước Tiếp tục. Phiếu tiền có ô Số tiền lớn ở đầu. Phiếu có dòng hàng hiện danh sách hàng ngay trên màn, nút "+ Thêm hàng" mở tấm chọn hàng.
- Gói Free không hiện Nợ, Có. Gói khác có khối "Hạch toán" thu gọn ở cuối màn.
- Phiếu chi lý do Chi phí chờ phân bổ: lưu xong hỏi tạo thẻ, đồng ý thì mở form Ghi tăng điền sẵn, như web.
- Thẻ trong danh sách chứng từ điện thoại hiện số tiền không dấu `+`, `−`, không màu thu chi. Trum chốt 16/10/2026 khi làm T295: T281 bỏ dấu là cố ý. Màn xem phiếu vẫn giữ số tiền có dấu, có màu.

Lý do: Trum chốt việc T281, T282 ngày 16/10/2026.

## QD66. Đổi khái niệm chi nhánh thành Cửa hàng (16/10/2026)

Trum đồng ý, dinhlanphuongipacc làm (T294). Thay phần "chi nhánh" của QD17.

- Mọi chữ "chi nhánh" trên giao diện đổi thành "cửa hàng" (thanh trên Cửa hàng · Tất cả cửa hàng, Danh mục cửa hàng, cột, ô lọc, thông báo, bản điện thoại). Khớp cách gọi của FABi, iPOS.
- Giữ "chi nhánh" khi nói về chi nhánh ngân hàng (vd Vietcombank, chi nhánh Sài Gòn; ô Chi nhánh ngân hàng ở danh mục ngân hàng). Chỗ thuế, pháp lý cần đúng chữ chi nhánh thì giữ.
- Tên trong code đổi theo: `CHI_NHANH` thành `CUA_HANG`, `chiNhanh` thành `cuaHang`, `DanhMucChiNhanh` thành `DanhMucCuaHang`, slug `danh-muc/chi-nhanh` thành `danh-muc/cua-hang`. Giữ tên biểu tượng `chinhanh` (sinh bởi `tools/xuat_bieu_tuong.py`) và trường `chiNhanhNh` (chi nhánh ngân hàng).
- Code mới viết sau QD66 dùng "cửa hàng", `cuaHang`. Script `tools/doi_cua_hang.py` đổi lại được nếu còn sót.

## QD67. Icon màu thương hiệu iPOS, cỡ chuẩn, sidebar xanh đậm (17/10/2026)

Trum chốt trên trang xem trước https://claude.ai/artifact/8bD189Sn5BhvJQXtfUsDLa (T301, T302). Thay phần tô 8 màu nhóm của T275.

- Icon đồ vật, phân hệ vẽ nét 2 màu, không ô nền: thân xanh `--blue` #0560A6, nét nhấn cam `--orange` #F28020. Bộ nét lấy Solar Line Duotone, nét phụ của Solar là nét nhấn.
- Icon thao tác (nút, menu, ô nhập) một màu theo chữ. Màu xanh lá, đỏ chỉ dùng cho số tiền, trạng thái, không dùng cho icon.
- Cỡ icon nét: 16, 20 (mặc định), 24, biến `--ic-sm`, `--ic`, `--ic-lg`. Icon trần thay ô nền: 24, 28, 32. Nét cố định 1.5px ở mọi cỡ. Điện thoại không icon nào dưới 20px.
- Sidebar web nền xanh thương hiệu đậm `#074477` sang `#06365E` (biến `--sb-nen`). Mục đang chọn nền trắng mờ, icon thân trắng nét cam. Không dùng lại navy `#2A3042` cho sidebar.
- Thanh dưới điện thoại dùng icon Solar như phần còn lại, bỏ bộ icon IVT.


## QD68. Màn Nghiệp vụ và bộ lọc báo cáo trên điện thoại (17/10/2026)

Trum giao T311, T312, T313.

- Màn Nghiệp vụ điện thoại: đầu màn là khối Lập nhanh 4 nút (Phiếu thu, Phiếu chi, Bán hàng, Mua hàng). Gói không mở được màn nào thì ẩn nút đó, không thay nút khác.
- Dưới Lập nhanh, mỗi phân hệ một thẻ ngang: icon, tên, mũi tên, hàng chip tối đa 3 màn mở được trên điện thoại. Bấm thẻ mở màn đầu của phân hệ, bấm chip mở thẳng màn đó.
- Báo cáo điện thoại: chọn điều kiện lọc chỉ qua nút lọc góc phải. Hàng chip Thời gian, Kho/CN bên ngoài chỉ hiển thị điều kiện đang lọc, bấm không mở gì. Nút Dạng dòng, Bảng vẫn bấm được vì không phải điều kiện lọc.
- Bộ lọc báo cáo điện thoại chọn kỳ bằng Tháng này, Tháng trước hoặc hai ô Từ ngày, Đến ngày mở bảng chọn ngày của máy. Đến ngày chỉ chọn trong cùng tháng với Từ ngày, vì dữ liệu mẫu tính theo tháng như bản máy tính.

## QD69. Gói Free có chức năng Khoá sổ (đang soạn)

dinhlanphuongipacc yêu cầu 17/10/2026 (T315), đã làm và đưa lên bản online. Chờ Trum duyệt, Trum chốt thì bỏ chữ "đang soạn".

- Gói Free có Khoá sổ bản đơn giản ở Hệ thống › Khoá sổ (tab riêng, chỉ gói Free). Gói khác giữ Khoá sổ 10.1.6 ở Tổng hợp.
- Khoá theo tháng, lần lượt từng tháng; tháng đang mở chưa khoá được. Trước khi khoá có các bước kiểm tra kiểu gói Free, chưa xong vẫn khoá được, có cảnh báo.
- Phiếu thuộc tháng đã khoá chỉ xem, không sửa, không xoá, áp dụng mọi gói.
- Mở khoá tháng đã khoá gần nhất, bắt buộc ghi lý do; lịch sử ghi người làm, thời điểm đủ ngày giờ.

## QD70. Bản phát hành i-accounting (17/10/2026)

Trum chốt 17/10/2026 khi làm T319. (ifinance.pages.dev đã có người khác dùng nên chọn i-accounting.)

- Hai link song song: https://iaccdemo.pages.dev là bản dev (robot đưa lên mỗi lần push `main`), https://i-accounting.pages.dev là bản phát hành (chỉ đổi khi có người gõ release).
- Ai trong 3 người gõ "release" (hoặc "phát hành") cũng phát hành được, không cần hỏi Trum.
- Số phiên bản dạng `vX.Y`, bắt đầu từ `v1.0`. Mỗi lần phát hành tăng số sau dấu chấm lên 1 (`v1.0` lên `v1.1`, `v1.9` lên `v1.10`). Muốn nhảy số (vd `v2.0`) thì người dùng ghi rõ trong lệnh.
- Bản phát hành dùng chung build và dữ liệu demo với bản dev, giữ `noindex` qua `public/_headers` để không bị Google lập chỉ mục.
- Robot ở `.github/workflows/release.yml` tự kiểm, build, đưa lên Cloudflare Pages và báo Telegram mỗi lần phát hành kèm số phiên bản, cả khi thành công lẫn khi hỏng.

## QD71. Bộ icon Solar khối 3D (17/10/2026)

Trum chốt trên trang xem trước https://claude.ai/artifact/H59WiEziF4UvzqSo5nNQAe (bản 4), giao T320. Thay phần kiểu nét 2 màu của QD67, giữ màu thân xanh, nhấn cam.

- Lý do đổi: nét Solar 1.5px nằm lệch nửa điểm ảnh, trên màn FullHD nhìn mờ, răng cưa, rõ nhất ở 16px.
- Icon đồ vật, phân hệ vẽ khối Solar Bold Duotone. Thân chuyển màu xanh `#2a8ad8` xuống `#03457a`, chi tiết chuyển màu cam `#ffb468` xuống `#e86f0c`, đổ bóng nhẹ.
- Icon khối nhỏ nhất 20px. Thao tác nhanh trang chủ, Lập nhanh và thẻ phân hệ trên điện thoại 32px. Dòng danh sách điện thoại 20px.
- Icon thao tác (kính lúp, mũi tên, chevron, nút Thêm mới, In, Lọc, Làm mới) giữ nét Solar 16px.
- Thanh bên dùng khối một màu: thân đậm 42%, chi tiết đậm 100%. Mục chưa chọn màu `#b9cad8`, mục chọn màu trắng.
- Đổi 9 icon sai nghĩa. Mua hàng thành túi mua hàng, Giá thành thành thẻ giá, Chi phí phân bổ thành hình tròn tách miếng, Tiện ích thành lưới có dấu cộng.
- Thẻ chi phí phân bổ thành bảng kê. Nhập kho, Xuất kho thành hộp có mũi tên vào, ra. Kiểm kê thành bảng có dấu tích, Bảng giá thành thẻ trơn.
- Phiếu điều chuyển giữ xe đẩy, Ghi tăng CCDC giữ búa.
- Bộ Solar nét giữ làm dự phòng. Đổi `BO_ICON` trong `src/ui/Icon.tsx` thành `'net'` là quay về, luật CSS của T320 chỉ chạy khi `<html data-ic="khoi">`.

Cập nhật cùng ngày (T332, T340). Trum xem bản online, thấy khối T320 tối trên web, bộ nét 2px dính. Chốt lại trên trang xem trước (bản 8 đến 10):

- Web và điện thoại cùng dùng bộ "Khối đồng màu". Thân chuyển màu xanh `#6cb8f0` xuống `#1673bd`, chuyển màu ở mọi cỡ.
- Lớp phụ của Solar Bold Duotone đo theo diện tích thật. Lớp phụ chiếm dưới 27% là chi tiết, tô cam `#ffc78a` xuống `#f58a2c`.
- Lớp phụ chiếm từ 27% trở lên là mặt khối (xe đẩy, hộp, toà nhà, sổ, thẻ thu chi), tô xanh nhạt `#c2e1fa` xuống `#7fbcee`. Cam chỉ còn ở chi tiết nhỏ.
- Bỏ bóng đổ, chỉ giữ ở Thao tác nhanh trang chủ, Lập nhanh và thẻ phân hệ điện thoại.
- Icon thao tác và giao diện chung (thêm, sửa, xoá, xem, in, tìm, lọc, mũi tên, chuông, đăng xuất, chữ i, trợ giúp, người dùng...) dùng Solar Linear một màu, nét 1.5px. Danh sách ở `THAO_TAC` của `tools/xuat_bieu_tuong.py`.
- Thanh bên một màu: thân đậm 50%, mặt khối 75%, chi tiết 100%.
- Bộ nét dự phòng (`BO_ICON = 'net'`) dày 1.6px, icon 16px giữ 1.5px.

## QD72. Bảng chọn ngày và bộ lọc nâng cao căn theo lề trái (17/10/2026)

Trum chốt 17/10/2026 khi làm T352.

- Bảng chọn ngày (`ChonKhoangNgay`) và hộp Bộ lọc nâng cao (`LocNangCao`) khi mở thả xuống từ thanh công cụ phải căn theo lề trái (`align="start"`), bung tràn sang phía bên phải.
- Lý do: từ T349 và T351, thanh công cụ đưa bộ lọc và ô thời gian về phía bên trái. Nếu giữ `align="end"`, bảng chọn ngày (600px) và hộp lọc nâng cao (720px) sẽ tràn sang phía bên trái, che mất thanh bên (sidebar) và các ô lọc khác. Căn lề trái giúp hộp thả xuống nằm trọn trong vùng nội dung bảng dữ liệu.

## QD73. Điện thoại thiết kế ở bề rộng 360px, thang cỡ chữ chung (18/10/2026)

Trum chốt 18/10/2026 khi làm T426. Thay mốc thiết kế 390pt của QD54.

- Mọi màn hình app điện thoại lấy bề rộng thiết kế cơ sở là 360px (chuẩn phổ biến máy Android phổ thông và iPhone mini), co giãn tốt tới 390–430px, đảm bảo 0 màn bị cuộn ngang ở 360px.
- Thống nhất thang cỡ chữ chung toàn bộ app điện thoại (px):
  - Tiêu đề màn (thanh trên): 17
  - Tiêu đề khối, thẻ, nhóm: 15 đậm
  - Chữ chính (tên dòng, số phiếu, đối tượng, nhãn ô): 14
  - Chữ phụ (ngày, diễn giải, ghi chú, mô tả): 12
  - Số tiền trong dòng danh sách: 14 đậm
  - Số tổng lớn (KPI, tổng phiếu, tồn quỹ): 18–20 đậm
  - Chip, nhãn trạng thái, badge: 10.5
  - Nhãn thanh tab dưới: 10.5
  - Ô nhập, select, textarea: giữ 16 để tránh trình duyệt iOS tự động phóng to.

## QD74. Agent tra repo bằng tools/ban_do.py

Trum chốt 19/10/2026 (T485). Đầu phiên agent từng đọc nguyên `docs/TIEN-DO.md` (160 KB) và hay mở cả `docs/QUYET-DINH.md` (92 KB), mất khoảng 90 nghìn token trước khi sửa dòng đầu tiên. File code lớn như `MLapPhieu.tsx` (106 KB) hay `app.css` (837 KB) cũng bị đọc nguyên file.

- Đầu phiên chạy `python tools/ban_do.py dau-phien <tên>` thay cho đọc TIEN-DO và nhật ký.
- Tìm code bằng `ban_do.py tim`, `file`, `css`, rồi chỉ đọc khúc cần sửa. Luật chi tiết ở mục "Tìm code" của `AGENTS.md`.
- Bảng việc đã xong chuyển sang `docs/luu-tru/TIEN-DO-xong.md`. `docs/TIEN-DO.md` chỉ còn việc chưa xong.
- Không commit file bản đồ sinh sẵn. Ba người cùng push thì file sinh sẵn xung đột mỗi lần. Script chạy dưới 2 giây, luôn khớp code.
- Claude Code có hook `.claude/hooks/chan_doc_lon.py` chặn đọc file trên 20 KB khi không có giới hạn dòng. Hook áp cho mọi người dùng Claude trong repo.
- Skill bản đồ repo dùng cho máy từng người (T487): bản gốc ở `tools/skill-ban-do-repo/`, cài bằng `python tools/cai_skill_ban_do.py`. Đầu phiên agent hỏi một lần, người dùng tự quyết. Sửa skill thì sửa bản gốc trong repo, tăng số `VERSION`.
- Gọi skill bản đồ ở repo nào cũng lên bản mới nhất (T490, Trum chốt 20/10/2026). Bước đầu của skill chạy `cai_skill_ban_do.py --cap-nhat`: GitHub có `VERSION` mới hơn thì pull iaccdemo (chỉ khi đang ở `main`, `--ff-only`) rồi cài lại. Repo đã có `tools/ban_do.py` thì so `BAN_DO_VERSION` với bản mẫu, cũ hơn thì cập nhật phần chung, giữ phần repo chỉnh riêng. Đổi `scripts/ban_do.py` thì tăng `BAN_DO_VERSION` ở cả hai bản, bằng số `VERSION`.

## QD75. Tiết kiệm token trong phiên agent

Trum chốt 20/10/2026 (T493). Phiên của PhuongXT đã có bản đồ repo mà vẫn tốn nhiều token. Lý do: phiên dài khoảng 100 lần gọi, mỗi lỗi đều mở trình duyệt chụp hình, góp ý gửi rải rác nên phải chạy kiểm nhiều lần. Bản đồ chỉ giảm token khâu tìm và đọc code.

- Luật nằm ở mục "Tiết kiệm token" trong `AGENTS.md`: mỗi việc một phiên, kiểm bằng `kiem_tra.py` thay vì chụp hình, gom góp ý rồi kiểm một lần, dò code qua subagent, quá 60 lần gọi thì chia phiên.
- Skill bản đồ repo (bản 4) chép mục này vào file luật của repo khác, mẫu ở `tools/skill-ban-do-repo/scripts/muc-tiet-kiem-token.md`.

## QD76. Bộ lọc nâng cao và ô chọn nhiều trong hàng lọc theo Mẫu A

Trum chốt 21/10/2026 (T535), chọn Mẫu A trong 3 mẫu thiết kế trên artifact https://claude.ai/artifact/NmBxDpyhSGcM7CbcXmTmej.

- Ô chọn nhiều ở hàng lọc rộng cố định 220px, không giãn theo tên dài hay số mục chọn. Chọn 1 hiện tên cắt chữ, rê chuột hiện đủ tên và mã. Chọn nhiều hiện chip tên đầu (tối đa 118px) và chip +N. Có nút × xoá nhanh.
- Bấm vào ô mở hộp hai ngăn Chưa chọn | Đã chọn rộng 600px, mỗi ngăn có ô tìm riêng, hai ngăn cao bằng nhau. Mỗi mục hai dòng: tên, dưới là "Mã: X".
- Bộ lọc nâng cao rộng 760px, lưới 3 cột hiện mọi ô lọc. Mỗi ô có nút ghim đưa ra hàng lọc, tối đa 4 ô. Bỏ khối "Cấu hình tham số lọc", kéo thả đổi thứ tự ngay trên lưới. Chân có Đặt lại, số ô đang lọc, Đóng, Áp dụng.
- Hàng lọc: nút phễu ngoài cùng bên trái, rồi các ô lọc, nút Lọc ngay sau ô lọc cuối, cả cụm căn lề trái.
- Chỉ áp cho ô lọc danh sách (chế độ `chip` của `ChonHaiCot`). Form khác dùng `ChonHaiCot` giữ giao diện cũ.

## QD77. Điện thoại: thẻ tổng danh sách, màn tạo chứng từ thành công, sổ S1a

Trum chốt 21/10/2026 (T551–T555), mẫu trên artifact https://claude.ai/artifact/SfcVrqZv9iukRWQeovc2Dh.

- Danh sách Thu chi không hiện số tổng gộp thu, chi, chuyển quỹ. Thẻ tổng có 2 ô Tổng thu, Tổng chi, ghi đủ số, không viết tắt "tr".
- Danh sách chứng từ mua hàng có thẻ tổng: số chứng từ, khoảng ngày, Tổng cộng. Hàng lọc dùng chung kiểu của danh sách Thu chi.
- Màn Tạo chứng từ thành công là một thành phần chung cho mọi phiếu. Màn có thẻ tóm tắt: số phiếu, số tiền hoặc số mặt hàng, 3 dòng thông tin. Màn có 3 nút: Xem chi tiết, Lập phiếu mới, Đóng.
- Sổ doanh thu 3.2.5 (S1a-HKD, S2a-HKD, S1-DNSN) dùng một khuôn bảng. Trum sửa 08/12/2026 (T1030), mẫu https://claude.ai/artifact/2dHXrCZx69zJmFztdxuWSn, thay cho thẻ Tổng cộng xanh và nút "Xuất báo cáo" ở đáy.
  - Tiêu đề màn ghi ký hiệu sổ, vd "Sổ S1a-HKD". Đầu bảng ghi tên in trên sổ.
  - Hàng lọc có nút Excel bên trái phễu lọc, biểu tượng `IconExcel`. Bấm nút thì xuất file Excel.
  - Bảng 2 cột, không vuốt ngang. Cột trái ghi số chứng từ (S1a ghi ngày), dòng dưới ghi ngày và diễn giải. Cột phải ghi số tiền.
  - Dòng nhóm theo ngành nghề hoặc nhóm thuế, ghi kèm thuế suất. Cuối nhóm có dòng cộng và các dòng thuế. Cuối bảng ghi thuế phải nộp.
  - Thanh đáy chỉ ghi "Tổng doanh thu" và số tiền.
- Phiếu thu chi điện thoại có dòng chi tiết ở mọi gói, kể cả Free. Mỗi dòng gói Free có Diễn giải và Số tiền. Số tiền đầu phiếu là tổng các dòng. Từ 2 dòng trở lên thì ô này khoá. Phiếu chuyển quỹ giữ một số tiền.

## QD78. Xuất nhập tồn gói Free chỉ số lượng, bỏ Tổng hợp nhập xuất tồn 5.2.2

Trum chốt 22/10/2026 (T624).

- Báo cáo xuất nhập tồn 5.2.3 gói Free chỉ hiện số lượng, ở web, bản in và điện thoại. Không cột tiền, không dòng Tổng cộng. Cộng số lượng nhiều mặt hàng khác đơn vị tính không có nghĩa.
- Sửa ngày 16/11/2026 (T865, T866): gói Standard tiêu đề 1 tầng, không có dòng "SL" dưới mỗi nhóm. Có dòng tổng cộng số lượng mọi dòng, Trum chốt dù khác đơn vị tính.
- Gói S, PL, PR hiện cả số lượng và tiền. Điện thoại: mỗi nhóm Đầu kỳ, Nhập, Xuất, Cuối kỳ có số lượng ở trên, tiền ở dưới.
- Tạm bỏ Tổng hợp nhập xuất tồn 5.2.2 vì trùng 5.2.3. Gỡ khỏi sidebar, quy trình, danh sách báo cáo; giữ code.
- Báo cáo điện thoại Bảng kê chi tiết bán hàng, Công nợ nhà cung cấp, Tổng hợp nhập kho, Chi tiết nhập kho, Báo cáo xuất nhập tồn theo mẫu D của Bảng kê chi tiết mua hàng.

## QD79. Doanh nghiệp gói Free dùng TT58, chỉ sổ S1-DNSN

PhuongXT chốt 22/10/2026 (T632). Thay điểm "Free chỉ TT152" của QD31 và ý "doanh nghiệp gói Free quản lý lãi lỗ, không theo thông tư" ở T138.

- Gói Free, loại hình Doanh nghiệp: chế độ kế toán TT58, không sửa được. Hộ kinh doanh gói Free giữ TT152.
- Thuế GTGT, TNDN cố định theo tỷ lệ % doanh thu (trường hợp 1 của TT58). Bộ sổ chỉ có Sổ doanh thu bán hàng hoá, dịch vụ S1-DNSN, hiện ở Báo cáo theo dõi.
- Báo cáo kết quả kinh doanh gói Free giữ bản đơn giản một cột, không ký hiệu B02-DNSN, nằm ở nhóm Kế toán tổng hợp, không vào nhóm Sổ sách kế toán theo TT58.

- Đổi ngày 21/12/2026: doanh nghiệp gói Standard chọn cách tính thuế GTGT, TNDN thì lưu đúng lựa chọn (trước bị trả về tỷ lệ %). Cách tính ngoài trường hợp 1 vẫn cảnh báo chưa hỗ trợ kê khai.

## QD80. Bỏ gói Free, còn 3 gói Standard, Plus, Pro (23/10/2026)

Thay phần gói và mã gói của QD27, phần 4 logo của QD44.

- Gói mới: Standard (mã S) mang tính năng Free cũ, Plus (PL) mang tính năng Standard cũ, Pro (PR) mang tính năng Pro cũ. Plus cũ gộp vào Pro.
- Giá theo tính năng: Standard 0 đ, Plus lấy giá Standard cũ, Pro giữ giá. Logo, màu theo tên: Standard khiên xanh ngọc (`st`), Plus ngôi sao (`md`), Pro vương miện (`ad`). Bỏ logo Free.
- Gói mặc định khi mới vào: Standard.
- `features.json` vẫn ghi mã Excel F, S, M, A. `doiGoiTuExcel` đổi F thành S, S thành PL, M và A thành PR. Sửa Excel xong thì bỏ bước đổi này.
- Phiên lưu trên trình duyệt có `goiBan: 2`. Phiên chưa có trường này là mã cũ, tự đổi theo bảng trên một lần.
- Tên hàm, file, lớp CSS có chữ Free đổi sang Standard. Tiêu đề mục CSS cũ, comment cũ giữ nguyên.

Lý do: Trum giao việc T642 ngày 23/10/2026, chốt các mặc định cùng ngày.

## QD81. Gói nào có ghi sổ (23/10/2026)

Thay phần "chỉ gói Nợ/Có có ghi sổ" của T646.

- Standard: không ghi sổ, kể cả doanh nghiệp chạy TT58 (QD79). Lưu phiếu là xong, không có trạng thái, tab, nút Ghi sổ, không có cột Khoản mục, Công việc.
- ~~Plus doanh nghiệp (TT58): có ghi sổ.~~ Sửa 13/11/2026 (T825): Trum chốt chỉ gói Pro có ghi sổ. Gói Plus, cả doanh nghiệp TT58, không ghi sổ như Standard: không trạng thái, nút, tab Ghi sổ.
- Plus hộ kinh doanh (TT152): không ghi sổ, như Standard.
- Pro (TT99, TT133): có ghi sổ, tab Hạch toán Nợ/Có.
- Code hỏi "có ghi sổ không" bằng `kieuGhiSoDv(s)` trong `src/app/plan.ts`, không gọi thẳng `kieuGhiSo(s.cheDo)`: chế độ TT58 không đủ để biết đơn vị ở gói Standard hay Plus.

Lý do: Trum chốt ngày 23/10/2026 (T648), sau khi T646 bỏ luôn ghi sổ của gói Plus.

## QD82. Danh sách Thu chi điện thoại gọn theo Lịch sử thu chi

Trum chốt 24/10/2026 (T652), mẫu A trên artifact https://claude.ai/artifact/5qmgxtmQshquFoxZdqiet1.

- Từ hàng bộ lọc trở lên giữ nguyên: thanh đầu, hàng tab gạch chân, nút phễu, chip xám chỉ xem.
- Thẻ tổng chỉ ghi số chứng từ, không ghi khoảng ngày vì hàng lọc đã có. Hai ô Tổng thu, Tổng chi nền trắng có viền, chỉ số tiền có màu (vẫn theo QD77).
- Mỗi ngày là một thẻ trắng có viền, đầu thẻ nền xám ghi ngày và số chứng từ.
- Mỗi chứng từ 2 dòng. Dòng trên: diễn giải, số tiền. Dòng dưới: số phiếu · đối tượng · FABi, bên phải là quỹ (Tiền mặt, Ngân hàng, Chuyển quỹ).
- Bỏ vòng tròn mũi tên màu ở đầu dòng. Màu số tiền theo T638: thu xanh lá, chi đỏ, chuyển quỹ đen.

## QD83. Danh sách chứng từ điện thoại một kiểu: cỡ chữ mua hàng, ngày nằm trong thẻ

Trum chốt 24/10/2026 (T653), bản vẽ Đợt 2 trên artifact https://claude.ai/artifact/5qmgxtmQshquFoxZdqiet1.

- Áp cho danh sách Thu chi và mọi màn dùng `MDsChungTuChuan`: Mua hàng, Xuất bán POS, Kiểm kê, Nhập kho, Xuất kho. Thẻ chi phí không nhóm theo ngày (T625) nên chỉ đổi thẻ tổng.
- Cỡ chữ theo danh sách mua hàng: số phiếu hoặc tên món 14px, dòng phụ 12.5px, số tiền 14.5px, ngày 13px.
- Mỗi ngày là một thẻ trắng có viền. Đầu thẻ nền xám ghi ngày, bên phải là tổng tiền ngày, màn không có tiền thì ghi số chứng từ.
- Thẻ tổng không ghi khoảng ngày vì hàng lọc đã có.
- Dòng thu chi theo kiểu mua hàng: số phiếu kèm nhãn xám Tiền mặt, Ngân hàng, Chuyển quỹ, FABi; dòng dưới là đối tượng; số tiền màu theo T638. Mục này thay phần dòng chứng từ ở QD82.
- Xuất bán POS gom theo ngày, dưới mỗi ngày là từng dòng món. Dòng phụ ghi khách và số hoá đơn, bỏ ngày.

## QD84. Danh sách chứng từ điện thoại hết gãy dòng, cỡ chữ mức 2

Trum chốt 24/10/2026 (T654), mức 2 trong bản vẽ Đợt 3 trên artifact https://claude.ai/artifact/5qmgxtmQshquFoxZdqiet1.

- Bề ngang chuẩn để kiểm là 360px, hẹp nhất hay gặp trên Android. Kiểm thêm 375px, 390px.
- Áp cho mọi danh sách kiểu QD83: Thu chi, Mua hàng, Xuất bán POS, Kiểm kê, Nhập kho, Xuất kho.
- Cỡ chữ: số phiếu hoặc tên món 13px, số tiền 13.5px, dòng phụ và số lượng 12px, nhãn 10.5px, đầu thẻ ngày 12.5px. Mục này thay phần cỡ chữ ở QD83.
- Dòng thu chi: dòng trên chỉ còn số phiếu, cộng nhãn FABi nếu có. Quỹ xuống dòng dưới thành chữ thường, vd "Tiền mặt · Bà Nguyễn Thị Hạnh". Mục này thay phần dòng thu chi ở QD83.
- Số phiếu, tên món và chữ trong nhãn không gãy dòng. Dòng dưới dài thì hiện "…".
- Ô Tổng thu, Tổng chi của Thu chi: số tiền nằm một dòng, chữ "đ" không rớt xuống. Màn hẹp hơn 390px thì số tiền 14.5px, lề trong ô 8px.

## QD85. Chatbox Trợ lý IACC bản mẫu (28/10/2026)

Trum chốt cho thêm chatbox trợ lý trên web, học bố cục và luồng của trợ lý iOne trên IVT. Thay dòng "Không đem sang: trợ lý iOne" ở QD15.

- Tên "Trợ lý IACC", không dùng chữ iOne. Màu, phông theo QD15.
- Chỉ bản web: nút nổi góc dưới phải, mọi màn, cả 3 gói. Điện thoại để việc sau.
- Bản mẫu không có AI thật. Bộ tách câu `tachDongHang` trong `src/ui/TroLy.tsx` đọc câu dạng "12 kg thịt bò giá 250k", trả thẻ kết quả kèm nút Lập phiếu mua. Chưa tự lưu phiếu.
- Gọi tổng đài, gửi ảnh, đính kèm file chỉ là kịch bản mẫu.

## QD86. Hướng dẫn nhanh từng màn (29/10/2026)

Trum chốt 29/10/2026 (T673), bản bấm thử trên artifact https://claude.ai/artifact/LP2XYAL9y5KTswcVSAKDdS.

- Hai lớp, làm 3 đợt. Lớp 1 là khung hướng dẫn có ở mọi màn: nút la bàn cuối thanh tab phân hệ, bấm thì khung trượt ra bên phải, không che màn. Lớp 2 là nút "Chỉ cho tôi" trong khung: khoanh từng nút như hướng dẫn Trang chủ (T138), chỉ làm cho màn quan trọng.
- Khung mỗi màn có 4 mục: Màn này để làm gì (1 câu), Làm nhanh (3 đến 5 bước), Lưu ý (khác nhau theo gói, chế độ), Đi tiếp (lấy từ sơ đồ `quy-trinh.ts`, không soạn lại).
- Chỉ dùng chữ và sơ đồ, chưa làm ảnh động, video. Trum dặn phải có sơ đồ để người mới dễ hình dung: sơ đồ khung màn đánh số khớp các bước Làm nhanh, sơ đồ luồng Đi tiếp. Sơ đồ vẽ bằng code, không dùng ảnh chụp.
- Lần đầu mở một màn: nút la bàn nhấp nháy, bấm mới mở khung. Đã bấm thì màn đó thôi nhấp nháy, nhớ theo người dùng và màn.
- Soạn cho chủ quán gói Standard trước. Đợt 1: khung, 4 bộ chung theo kiểu màn (danh sách chứng từ, danh mục, báo cáo, chức năng), soạn riêng 5 màn Thu chi, Quỹ tiền, Kê khai thuế, Xuất bán POS (Bán hàng), Kiểm kê (Kho). Gói Standard không có màn Báo cáo bán hàng riêng, Kho chỉ có Kiểm kê, nên Clau đổi sang 2 màn này. Đợt 2: nút Chỉ cho tôi cho 5 màn đó, máy tự kiểm chỗ khoanh. Đợt 3: phủ từng phân hệ, tìm hướng dẫn bằng Ctrl + K.
- Nội dung viết trong code, mỗi phân hệ một file `src/modules/<phân hệ>/huong-dan.ts`, tra theo slug màn. Agent soạn, người duyệt chữ.
- Chỉ bản web. Điện thoại chưa có nút, làm ở việc riêng.
- Màn mà đầu báo cáo nằm thay thanh tab (phân hệ Báo cáo, báo cáo mở từ tab Báo cáo của phân hệ) đặt nút la bàn ở thanh chọn báo cáo, sau nút In; màn Tất cả báo cáo đặt sau ô Tìm báo cáo. Khung mở sát dưới thanh trên. Mỗi màn đúng một nút (T674).
- Cách hiện hướng dẫn đổi theo QD87 (T679): dải bước dưới thanh tab, số cam trên nút thật, khung đủ nổi bên phải. Nội dung 4 mục giữ như trên.

## QD87. Hướng dẫn nhanh kiểu dải bước (29/10/2026)

Trum chốt 29/10/2026 (T679) kiểu C trên bản bấm thử https://claude.ai/artifact/FuCMVCh9iofH7yD7VxGkeK, sau khi so 5 kiểu trên màn Sổ quỹ tiền mặt và Thu chi. Thay cách hiện khung của QD86, nội dung 4 mục giữ nguyên.

- Bấm nút Hướng dẫn thì hiện dải bước ngay dưới thanh tab, thanh tab ẩn thì dưới thanh trên. Màn chính co lại nhường chỗ cho dải, không che nút nào.
- Nút Hướng dẫn: icon bóng đèn kèm chữ Hướng dẫn, nền cam nhạt, bấm thì cam đặc. Trum chọn thay nút la bàn vì la bàn chìm, khó hiểu (T680).
- Dải hiện một bước mỗi lần, nút Bước trước, Bước kế (bước cuối là Xong), Xem đủ hướng dẫn, nút tắt. Bước có việc làm ngay thì có thêm nút đó, vd Ghi một khoản chi.
- Số cam đánh thẳng lên chỗ thật của màn, bước đang xem có viền cam. Người dùng không phải dò sơ đồ vẽ.
- Bước đang xem có viền cam thì phần còn lại của màn tối đi, kể cả sidebar, thanh trên. Dải, khung đủ vẫn sáng, vẫn bấm được mọi chỗ (T680).
- Xem đủ hướng dẫn mở khung nổi bên phải, dưới dải. Khung đè lên phần phải của màn tới khi đóng. Bấm một bước trong khung thì khung đóng, dải về đúng bước đó.
- Mục Đi tiếp trong khung chỉ hiện bước trước, bước đang ở, bước sau trên sơ đồ Quy trình.
- Chỗ thật tìm theo khuôn chung của màn danh sách chứng từ, danh mục, báo cáo, chức năng. Màn dựng riêng gắn `data-hd="<khoá ô>"`. Màn chưa tìm được chỗ nào thì dải vẫn chạy chữ, khung đủ dùng sơ đồ vẽ như QD86.
- Nơi giữ tiền gọi là Quỹ tiền, không gọi là két.
- Form toàn màn mở khi dải đang chạy thì dải nằm trong form, ngay dưới thanh đầu form; thân form co lại nên dải không che ô nào, không che nút Lưu. Hộp thoại vẫn nằm trên dải (T676).
- Bước nằm trong form chỉ vào khối ô đầu form, bảng chi tiết hoặc nút Lưu. Bấm nút làm ngay hoặc Thêm mới thì dải sang bước đầu trong form. Lưu xong thì form đóng, dải về danh sách ở bước kế. Đóng form không lưu thì dải về bước mở form.
- Bước kế, Bước trước, bấm bước trong khung đủ: giao diện tự tới chỗ của bước. Vào bước trong form thì tự mở form, ra bước ở màn danh sách thì tự đóng form, không hỏi. Nút tắt là bỏ qua: tắt hướng dẫn, đóng luôn form do dải mở. Trum chốt không hỏi vì đây là bản demo (T680).
- Bước trong form được tính riêng nên một màn có thể quá 5 bước: Trum duyệt Thu chi 7 bước, Kiểm kê 5 bước (T676).
- `tools/kiem_tra.py` kiểm số cam đúng bước ở 6 màn gói Standard mỗi lần chạy, cả `--nhanh` (T676).
- Cách hiện đổi theo QD88 (T681): tour như Trang chủ thay cho dải bước. Dải, số cam, khung Xem đủ hướng dẫn không còn dùng. Vẫn giữ nút Hướng dẫn bóng đèn, khoá ô `o`, `data-hd`, bước trong form, cách gọi Quỹ tiền.

## QD88. Hướng dẫn nhanh kiểu tour như Trang chủ (29/10/2026)

Trum chốt 29/10/2026 sau khi dùng thử T680. Thay cách hiện dải bước của QD87, nội dung 4 mục của QD86 và chữ trong `huong-dan.ts` giữ nguyên. Đã làm ở T681.

- Bấm nút Hướng dẫn (bóng đèn, T680) thì chạy tour giống tour Trang chủ (T138): màn tối, khoanh sáng đúng chỗ, bong bóng nằm cạnh chỗ khoanh. Bỏ dải trên đầu màn, bỏ số cam trên các chỗ khác.
- Lớp tối chặn bấm. Bấm vào vùng tối không làm gì, chỉ nút Bỏ qua mới tắt tour.
- Bong bóng có chữ bước, Bước n/N, nút Bỏ qua, Quay lại, Tiếp. Bong bóng đầu nằm giữa màn: Màn này để làm gì, nút Bắt đầu. Bong bóng cuối: Lưu ý, Đi tiếp, nút Xong.
- Bấm Tiếp thì máy tự làm thao tác của bước, giao diện hiện đủ từng bước, không nửa vời:
  - bước Thêm mới: tự mở form phiếu;
  - form hỏi cửa hàng: có bước riêng khoanh ô chọn cửa hàng, Tiếp thì tự chọn cửa hàng đầu tiên;
  - bước Bấm Lưu: tự bấm Lưu, phiếu mẫu điền sẵn được lưu, form đóng, bước sau khoanh phiếu vừa lưu ở đầu danh sách;
  - bước ở màn danh sách mà form đang mở thì tự đóng form, không hỏi.
- Bỏ qua và Xong đều trả lại như ban đầu: đóng form, về đúng màn và tab lúc bấm nút Hướng dẫn, cửa hàng trên thanh trên trả về như cũ, xoá phiếu mẫu tour đã lưu.


## QD89. Hướng dẫn nhanh điện thoại kiểu bong bóng nổi (30/10/2026)

Trum chốt 30/10/2026 kiểu B trên bản bấm thử https://claude.ai/artifact/ACgSeA4b7QqFeLnTBXYZyz (T675), sau khi so với kiểu tấm bước neo ở đáy. Nội dung 4 mục của QD86 và cách chạy tour của QD88 giữ nguyên.

- Nút vào là bóng đèn trên đầu màn. Màn chưa xem có chấm cam đứng yên, không nhấp nháy. Mỗi màn đúng một nút.
- Tour như web: màn tối chặn bấm, khoanh sáng chỗ thật. Bong bóng rộng gần bằng màn, nằm dưới chỗ khoanh, không đủ chỗ thì nằm trên, có mũi nhọn chỉ vào.
- Bong bóng chào và bong bóng cuối nằm giữa màn. Đi tiếp vẽ dọc 3 ô: bước trước, đang ở, bước sau. Bong bóng dài thì cuộn trong bong bóng.
- Tự mở phiếu, tự lưu phiếu mẫu, Bỏ qua và Xong như QD88.
- Bước mà điện thoại thao tác khác web thì ghi thêm trường `dt` trong `huong-dan.ts`. Bước không có `dt` dùng chữ web.
- Chỗ khoanh gắn `data-hd` trên màn `M*.tsx`, cùng khoá ô với web. Màn chưa gắn thì bong bóng nằm giữa màn, chỉ hiện chữ.
- Tour màn đang chạy thì ẩn dải Tiếp tục của tour Trang chủ (T138).
- `tools/kiem_tra.py` kiểm tour 5 màn Standard ở khung 390x844 mỗi lần chạy, cả `--nhanh`.

## QD90. Lý do nghiệp vụ: tích Chi phí phân bổ nhiều kỳ quyết định gợi ý tạo thẻ chi phí (31/10/2026)

dinhlanphuongipacc chốt 31/10/2026 (T700).

- Lý do chi tiền có hai tích: Là chi phí và Chi phí phân bổ nhiều kỳ. Chỉ chọn một trong hai, tích ô này thì bỏ tích ô kia, bỏ cả hai được. Lý do thêm mới mặc định không tích ô nào.
- Phiếu chi có dòng lý do tích Chi phí phân bổ nhiều kỳ thì nhắc dưới ô lý do và lưu xong gợi ý tạo thẻ chi phí, thay cho so tên lý do Chi phí chờ phân bổ.
- Ghi tăng thẻ, Ghi tăng bổ sung, cảnh báo khoản chờ ghi tăng, Khoá sổ lấy mọi dòng phiếu chi có lý do tích Chi phí phân bổ nhiều kỳ.
- Điện thoại chỉ xem danh mục Lý do, hiện hai tích theo giá trị đã sửa trên máy tính; phiếu chi điện thoại gợi ý thẻ theo cùng luật (`laLyPhanBo`, 02/11/2026).
- Lý do mẫu Chi phí chờ phân bổ (CHI35) giữ lại vì chứng từ mẫu đang dùng, tích Chi phí phân bổ nhiều kỳ, bỏ tích Là chi phí. Khoản trả trước vào chi phí dần qua thẻ, không cộng thẳng vào chi phí trong tháng.

## QD91. Tour màn có đồng bộ được dài hơn mức QD86

Trum chốt 31/10/2026 (T703).

- Màn có tiện ích đồng bộ FABi (Thu chi, Xuất bán POS) được dùng tour dài hơn mức 3 đến 5 bước của QD86. Tour Thu chi hiện 18 bước, Xuất bán POS 16 bước.
- Tour tự bấm nút Đồng bộ để mở hộp, mỗi mục trong hộp một bong bóng. Tour không bấm nút Đồng bộ ngay.
- Tour tự bấm chip Chưa đồng bộ. Cột cần giải thích riêng (mã FABi, Nguyên nhân, Xử lý) mỗi cột một bong bóng, các cột còn lại gộp một bong bóng khoanh cả bảng.
- Thu chi lấy lại tiện ích của T691, bỏ chip Chưa đồng bộ (PhuongXT, Trum đồng ý 02/11/2026, T706). Tour Thu chi 14 bước: nút Đồng bộ bên phải thanh tab, các mục hộp Đồng bộ, nhãn phiếu chưa đồng bộ, tự bấm nhãn mở hộp Xem lý do. Xuất bán POS giữ chip.
- Bỏ qua hoặc Xong: tour đóng hộp, chip về như lúc bấm Hướng dẫn.
- Điện thoại bỏ các bước này (bước có `web: true`), vì đồng bộ chỉ làm trên máy tính.

## QD92. Quy định chữ số và dấu phân cách theo đơn vị (02/11/2026)

- Cấu hình kế toán có mục Quy định chữ số và dấu phân cách, 2 kiểu: Việt Nam (chấm ngăn nghìn, phẩy thập phân, 1.234.567,89) và Quốc tế (phẩy ngăn nghìn, chấm thập phân, 1,234,567.89). Mặc định Việt Nam. Lưu theo từng đơn vị (PhuongXT, T710).
- Chọn kiểu nào thì số trên chứng từ, danh sách, báo cáo và cách gõ ở ô nhập số theo kiểu đó, cả web và điện thoại.
- Code hiện số dùng hàm trong `src/ui/format.ts` (`money`, `soLuong`, `locSo()`, `dauThap()`, `docSoChu`), không viết cứng `'vi-VN'`, dấu chấm hay dấu phẩy.

## QD93. Ngành nghề tính thuế doanh nghiệp TT58 tách riêng hộ kinh doanh (03/11/2026)

- Doanh nghiệp gói Standard, Plus (TT58) tính thuế GTGT, TNDN theo tỷ lệ % trên doanh thu của ngành nghề, theo bảng của PhuongXT, bản gốc `docs/NGANH-NGHE-THUE-TT58.xlsx`. Nhóm 1 phân phối hàng hoá: GTGT 1%, TNDN 1%. Nhóm 2 dịch vụ, xây dựng không bao thầu NVL: 5%, 5%. Giáo dục, y tế, biểu diễn nghệ thuật: 5%, 2%. Lãi tiền gửi, tiền vay: không GTGT, TNDN 5%. Nhóm 3 sản xuất, vận tải, ăn uống, xây dựng có bao thầu NVL: 3%, 2%. Nhóm 4 khác: 2%, 2%.
- Danh sách doanh nghiệp nằm ở file riêng `src/modules/danh-muc/nganh-nghe-dn.ts`, mã có tiền tố `DN`. Hộ kinh doanh (TT152) giữ `nganh-nghe.ts` 37 ngành nghề con của iFaster. Hàng hoá, nhóm hàng lưu ở ô riêng: `nganhNghe`, `thueGtgt`, `thueTn` cho hộ kinh doanh; `nganhNgheDn`, `thueGtgtDn`, `thueTndn` cho doanh nghiệp.
- Danh mục hàng hoá TT58 hiện cột Thuế GTGT, Thuế TNDN; form có khối Thông tin thuế riêng. Thuế GTGT theo phương pháp khấu trừ thì ẩn cột, ô Thuế GTGT. Thuế TNDN trên thu nhập tính thuế thì ẩn cột, ô Thuế TNDN. Ô chọn Ngành nghề ở hàng hoá, nhóm hàng luôn hiện, kể cả khi cả hai thuế không theo tỷ lệ, vì vẫn cần để tạm tính thuế TNDN theo tỷ lệ nộp hàng quý (PhuongXT, 03/11/2026). Sổ S1, S2a, S3a-DNSN và tờ khai 04/GTGT lấy tỷ lệ từ bảng này, không ghi cứng.

- Đổi ngày 21/12/2026: doanh nghiệp vừa tính GTGT khấu trừ vừa tính TNDN trên thu nhập tính thuế thì ẩn ngành nghề, chỉ còn Thuế suất GTGT chọn theo danh mục loại thuế. Thay câu "Ô chọn Ngành nghề luôn hiện" ở trên. Ô chọn ngành nghề hiện kèm 2 tỷ lệ thuế.
- Đổi ngày 21/12/2026: gói Standard, ngành nghề và tỷ lệ thuế của hàng hoá lấy theo nhóm hàng hoá, ô Ngành nghề trên hàng hoá chỉ xem. Nhóm chưa khai thì hàng để trống.

Lý do: PhuongXT gửi bảng TT58 ngày 03/11/2026, chọn tách file riêng cho khỏi lẫn với hộ kinh doanh (T720). Bảng cũ dùng nhầm tỷ lệ TNCN của hộ kinh doanh làm TNDN.

## QD94. Lịch sử phiếu bản gọn (04/11/2026)

Trum chốt 04/11/2026 (T732). Thay điều 2 của bản E (T715, `docs/ke-hoach-lich-su-ban-e.md`): Nội dung không còn là câu đầy đủ.

- Dòng đầu thẻ: tên thao tác · người làm · giờ. Bỏ nhãn Thao tác, Người làm, Thời điểm, Nội dung. Thẻ không ghi ngày vì đầu nhóm đã có.
- Dòng dữ kiện ngắn thay câu Nội dung: đối tượng · hoá đơn · kho · số dòng · tổng tiền · ảnh hưởng sổ, lưu ở `duKien`. Câu đầy đủ `noiDung` vẫn giữ, web hiện khi rê chuột. Nhật ký thật trong phiên chưa có `duKien` thì in `noiDung`.
- Thẻ sửa bỏ dòng dữ kiện. Mỗi chỗ sửa một hàng: cũ gạch ngang → mới đậm, số chênh ở mé phải (+ xanh lá, − đỏ). Dòng hàng sửa số lượng chỉ ghi phần đổi. Dòng bị xoá có nhãn "Đã xoá". Hàng cuối Tổng tiền.
- Lý do: một dải vàng, chữ "Lý do" rồi nội dung.
- Thiết kế: `docs/thiet-ke/T732-lich-su-gon.html`.

Lý do: bản E nhiều chữ, cùng 3 thao tác mẫu web 262 chữ, app 260 chữ. Bản gọn còn 132 và 121 chữ, giữ đủ thông tin.

## QD95. Chức vụ thay Vai trò, chọn phân hệ bằng dropdown, thao tác theo tính năng (05/11/2026)

Trum chốt 05/11/2026 (T742).

- Chữ người dùng thấy đổi Vai trò thành Chức vụ. Code giữ `VAI_TRO`, `vaiTro`, slug `phan-quyen`.
- Form Người dùng bỏ ô tự gõ Chức vụ (`cv`), chỉ còn ô chọn Chức vụ gắn với bộ quyền.
- Màn phân quyền web chọn phân hệ bằng dropdown, bảng chỉ hiện tính năng của phân hệ đó. Điện thoại giữ bố cục cũ, dùng chung luật thao tác.
- Tính năng không có thao tác thì công tắc readonly, không ẩn, không ghi dấu gạch.
- Tiện ích bổ sung: Xem, Sửa. Kê khai thuế: Xem, Thêm, Sửa, Xoá. Số dư ban đầu: Xem, Sửa, Ghi sổ. Tính giá vốn: Xem, Ghi sổ. Luật nằm ở `apDungQuyen`.
- Lưu quyền vẫn theo từng màn, không đổi cấu trúc dữ liệu.

## QD96. Người sử dụng thay Người dùng, để trống cửa hàng, kho là xem tất cả (05/11/2026)

Trum chốt 05/11/2026 (T751, T752).

- Tên màn đổi thành Người sử dụng. Code giữ slug `nguoi-dung`, hằng `NGUOI_DUNG`.
- Cửa hàng, Kho của người sử dụng chọn nhiều. Để trống nghĩa là được xem tất cả.
- Nút Thêm mới tạo tài khoản luôn, không gửi thư mời. Bỏ trạng thái Chưa nhận lời mời.
- Trạng thái chỉ còn Đang sử dụng, Không hoạt động. Xác thực là nút bật tắt riêng.
- Bỏ Tên đăng nhập, Bộ phận, Bắt buộc xác thực hai lớp, Hiệu lực từ ngày khỏi form.
- Chỉ bấm icon bút mới mở panel, bấm dòng không mở.
- Panel giữ khung `CatalogPanel` chung. Ô chọn hai cột chỉ dùng trên máy tính, điện thoại dùng `ChonNhieu`.
- Điện thoại chỉ đổi chữ và form, không có bộ lọc nâng cao, chọn cột.

## QD97. Giảm thuế GTGT theo nghị quyết ở Cấu hình kế toán (06/11/2026)

PhuongXT yêu cầu, T754.

- Hộ kinh doanh, doanh nghiệp tính GTGT theo % doanh thu khai ở Cấu hình kế toán: có giảm thuế GTGT không, theo nghị quyết nào, % giảm mức tỷ lệ. Chưa khai thì hiểu là giảm 20% theo nghị quyết mới nhất.
- Thẻ Giảm thuế GTGT: nút bật tắt trên cùng, dưới là một dòng 3 cột Giảm theo nghị quyết, % giảm, Hiệu lực (từ ngày, đến ngày chọn được). Chọn nghị quyết thì điền sẵn % giảm, hiệu lực. Không có nút thêm, xoá dòng: có nghị quyết mới thì dev thêm vào `NGHI_QUYET_GIAM_VAT` trong `giam-thue.ts`. Hết hiệu lực thì không tính giảm.
- Bật giảm thì Danh mục hàng hoá có ô tích Giảm thuế theo quy định, không bắt buộc tích. Tắt thì ô ẩn, không tính giảm.
- Tiền giảm của một dòng bán = doanh thu tính thuế × tỷ lệ % GTGT ngầm định của hàng (theo ngành nghề) × % giảm. Hàng không tích thì 0.
- Chỉ gói Plus, Pro có bật tắt và chọn nghị quyết. Gói Standard giảm thuế GTGT theo cấu hình trên FABi, thẻ chỉ có ghi chú (Trum chốt 25/11/2026, T937).

## QD98. Công thức không hỏi cửa hàng trước khi thêm (06/11/2026)

Trum chốt khi nghiệm thu T756.

- Công thức sơ chế 5.1.5, chế biến 9.1.3 là danh mục, có ô Cửa hàng áp dụng riêng, để trống là áp dụng toàn bộ. Đang xem Tất cả cửa hàng thì vào thêm mới không hỏi chọn cửa hàng, cả web lẫn điện thoại.
- Các màn chứng từ khác vẫn hỏi như T526.

## QD99. Công thức chế biến web gói Plus theo itax (06/11/2026)

Trum chốt khi làm T759:

- Chỉ đổi màn `danh-muc/cong-thuc-che-bien` của gói Plus. Gói Pro giữ `CongThucScreen`.
- Giữ tên "Công thức chế biến", không đổi sang "Công thức định lượng" như itax.
- Giữ ô Cửa hàng áp dụng, Kênh áp dụng, không đổi sang Kho áp dụng.
- Học bố cục, luồng thao tác của itax. Màu, phông, icon lấy của repo (QD12).
- Chưa làm nút Xoá ở form dù itax có, vì T756 cấm nút Xoá công thức.

## QD100. Công thức chế biến: danh sách theo nguyên vật liệu, form mẫu B, bỏ Nháp (06/11/2026)

Trum chốt khi làm T760, chọn trên artifact https://claude.ai/artifact/6uTUETgK1SJvzGEqD45Mxq. Bổ sung QD99.

- Danh sách web gói Plus: mỗi nguyên vật liệu một dòng, cột khác gộp ô theo công thức. Số đếm và phân trang vẫn tính theo công thức.
- Thanh lọc theo danh mục hàng hoá: hàng 1 là phễu, ô tìm, Áp dụng từ ngày, Lọc, Thêm mới; hàng 2 là chip trạng thái, số đếm, Excel, Tuỳ chỉnh cột. Giữ ô ngày dù danh mục hàng hoá không có. Phễu mở Bộ lọc nâng cao dùng chung `BoLoc`, không tự viết hộp riêng. Sản phẩm, Nguyên vật liệu, Cửa hàng áp dụng, Kênh áp dụng dùng ô chọn nhiều có tìm kiếm (QD76).
- Form theo mẫu B: hai khối, mỗi khối 3 dòng. Trái: Mã công thức và Trạng thái, Cửa hàng áp dụng, Kênh áp dụng. Phải: Sản phẩm; Đơn vị tính và Ngày áp dụng; Mô tả. Loại mẫu A hai cột.
- Công thức chỉ còn 2 trạng thái Đang hoạt động, Không hoạt động, ở mọi gói và điện thoại. Công thức Nháp cũ thành Không hoạt động. Nháp của chứng từ giữ nguyên.
- Đổi đơn vị tính nguyên vật liệu trong form giữ nguyên số lượng, không tự quy đổi. Đã cân nhắc tự quy đổi theo danh mục Quy đổi ĐVT và loại: người dùng tự nhập lại số.
- Trong form, đơn vị tính sản phẩm và nguyên vật liệu hiện cả mã và tên, ở ô và khi thả xuống. Hàng chỉ có 1 đơn vị, không có quy đổi, vẫn là ô chọn, không khoá.
- Phiếu sản xuất vẫn đọc dữ liệu mẫu theo đơn vị chính, chưa dùng đơn vị đổi trong form.

## QD101. Bảng giá gom theo lần khai giá (07/11/2026, chờ Trum duyệt)

PhuongXT chọn khi làm T761, chưa hỏi Trum. Bổ sung T723, T724.

- Mỗi lần khai giá là một bảng giá: mã tự sinh `BGxxxx`, tên (để trống thì lấy "<Loại giá> <thời gian>"), loại giá, thời gian áp dụng, cửa hàng áp dụng chung; bên trong nhiều dòng nhà cung cấp hoặc khách hàng, mặt hàng, ĐVT, đơn giá, VAT.
- Danh sách hiện chi tiết, mỗi mặt hàng một dòng: Mã bảng giá, Tên bảng giá, Hàng hoá, ĐVT, Thời gian, Đơn giá, VAT, Nhà cung cấp hoặc Khách hàng, Cửa hàng. Không gộp mỗi bảng giá một dòng (PhuongXT chốt).
- Thêm mới và sửa dùng chung một form toàn màn. Bấm một dòng mở form với mọi dòng cùng mã bảng giá, dòng dưới chuột tô nhẹ, không tô cố định dòng vừa bấm (T862). Sửa không đổi được loại giá. Xoá xoá cả bảng giá.
- Lưới Chi tiết giá có phễu lọc dòng như bảng chi tiết phiếu mua hàng (T383): bấm phễu hiện hàng ô lọc dưới tiêu đề cột, tắt phễu thì bỏ lọc.
- Một mặt hàng đã có giá ở bảng giá khác đang dùng, cùng loại, cùng nhà cung cấp hoặc khách hàng, cùng ĐVT, giao thời gian và cửa hàng: hỏi lại, vẫn cho lưu. Khi lấy giá, bảng bắt đầu muộn hơn được ưu tiên. Điểm này chờ Trum chốt.
- T812 (dinhlanphuongipacc, 13/11/2026, chờ Trum duyệt): loại giá đổi tên Giá nhập thành Giá mua. Mỗi bảng giá áp dụng cho một nhà cung cấp (giá mua) hoặc một khách hàng (giá bán), hoặc cho mọi đối tượng (giá chung); lưới bỏ cột đối tượng. Bảng giá riêng được ưu tiên hơn giá chung. Một mặt hàng khai nhiều dòng, mỗi dòng một ĐVT; chỉ trùng khi cùng mặt hàng và ĐVT. Đầu form: Loại, Tên, Cửa hàng hàng 1; Áp dụng cho, Nhà cung cấp hoặc Khách hàng hàng 2; góc phải Số bảng giá (chỉ khi xem, sửa) và Thời gian áp dụng hai ô Từ ngày, Đến ngày gõ được. Danh sách lọc Thời gian áp dụng bằng Từ ngày, Đến ngày, giữ bảng giá có khoảng giao khoảng lọc.

## QD102. Xuất hoá đơn điện tử từ chứng từ bán hàng (07/11/2026, chờ Trum duyệt)

PhuongXT chọn khi làm T763, chưa hỏi Trum.

- Thiết lập ở Cấu hình kế toán, thẻ Hoá đơn điện tử, gói Plus, Pro: bật tắt; nhà cung cấp HĐĐT, tài khoản, mật khẩu, nút Kiểm tra kết nối; hoá đơn có mã của cơ quan thuế (bỏ hình thức máy tính tiền); mỗi cửa hàng một ký hiệu 6 ký tự (vd C26TAA); gửi email cho người mua sau khi phát hành.
- Loại hoá đơn tự theo phương pháp thuế: GTGT khấu trừ dùng hoá đơn GTGT mẫu số 1, hộ kinh doanh và doanh nghiệp GTGT theo % doanh thu dùng hoá đơn bán hàng mẫu số 2.
- Chỉ chứng từ bán hàng lập tay, nhập Excel xuất hoá đơn ở phần mềm kế toán. Hoá đơn FABi đã xuất tại máy POS, không có nút xuất.
- Chứng từ bán hàng lập tay chưa phát hành thì không có Số hoá đơn, Ký hiệu, Ngày hoá đơn, bỏ ô tích Lập kèm hoá đơn; phát hành xong mới hiện, chỉ xem.
- Bấm Xuất hoá đơn điện tử mở popup Phát hành hoá đơn điện tử dạng bảng nhãn, ô: Ngày hoá đơn, Ký hiệu hoá đơn; Thông tin khách hàng chọn Cá nhân (CCCD, tên người mua bắt buộc, địa chỉ, SĐT, email, số hộ chiếu) hoặc Công ty (MST/CCCD, tên đơn vị, địa chỉ bắt buộc, tên người mua, SĐT, email, mã đơn vị quan hệ ngân sách). Tên người mua mặc định là Người giao dịch của chứng từ; Ký hiệu hoá đơn là ô gõ tay gồm mẫu số, mặc định theo Cấu hình kế toán. Một chứng từ thì nhập được các ô này; nhiều chứng từ chọn ở danh sách thì mỗi chứng từ một hoá đơn, bỏ qua chứng từ đã có hoá đơn hoặc từ FABi. Bấm Phát hành thì chứng từ có ký hiệu, số hoá đơn, mã cơ quan thuế.
- Bản mẫu chưa có kết nối thật: popup luôn coi như đã kết nối, giữ nhà cung cấp, ký hiệu đã lưu ở Cấu hình kế toán.
- Phát hành xong, ô Số hoá đơn, Ký hiệu (mẫu số + ký hiệu), Ngày hoá đơn ở đầu phiếu đổi theo hoá đơn vừa phát hành; xuất một chứng từ thì MST, địa chỉ người mua cũng đổi theo popup.
- Bản mẫu giả lập đơn vị đã khai báo đủ, đã kết nối (VNPT Invoice, ký hiệu C26TAA, C26TAB, C26TAC); khách công ty có sẵn địa chỉ, email nhận hoá đơn, bấm Xuất hoá đơn điện tử là thấy ngay màn phát hành.

## QD103. Trang đăng nhập theo iFaster (07/11/2026)

Trum chốt trên mẫu https://claude.ai/artifact/2pJtBkB9goLCgmgUwAMnPt (T769).

- Bố cục theo trang đăng nhập iFaster: cột trái 40% là slider, cột phải có thanh logo trên cùng và form ở giữa.
- Slider dùng ảnh chụp màn thật của app trên nền xanh `#06365e`, không dùng ảnh của iFaster.
- Không đem sang: cờ đổi ngôn ngữ, nút Đăng nhập với mã hỗ trợ. Chỗ nút mã hỗ trợ đặt link Thử mở từ FABi.
- Đăng ký sử dụng ngay mở luồng Thử mở từ FABi vì bản mẫu chưa có màn đăng ký.
- Điện thoại ẩn slider, giữ thanh logo.

## QD104. Cột trái trang đăng nhập dùng hình minh hoạ, nền theo video IVT (07/11/2026)

Trum chốt mẫu C2 trên https://claude.ai/artifact/2pJtBkB9goLCgmgUwAMnPt (T772). Thay ý "slider dùng ảnh chụp màn thật trên nền xanh `#06365e`" của QD103.

- Slider dùng hình minh hoạ đã tách nền, đổi tone về xanh `#0560a6` và cam `#f28020`, cùng đứng trên một đường đáy, cao tối đa 300px.
- Nền sáng `#e9f1f9` lấy từ thiết kế video IVT: khối nghiêng góc trên trái, vòng cam góc dưới phải, lưới ô bo góc chỉ hiện ở rìa.
- Không dùng hiệu ứng chuyển động nền (tia quét, chấm chạy, hình nhấp nhô), không ghi nhãn chữ hay số trang trên cột trái.
- Chữ slide canh giữa dưới hình. Nút trước, sau tròn, đặt hai bên các chấm.

## QD105. Nút chọn ngôn ngữ ở trang đăng nhập (07/11/2026)

Trum chốt 07/11/2026 (T774). Thay ý "không đem sang cờ đổi ngôn ngữ" của QD103.

- Góc phải thanh logo trang Đăng nhập, Quên mật khẩu có nút cờ, menu 4 ngôn ngữ: Tiếng Việt, English, 한국어, 中文.
- Bản mẫu chưa có bản dịch: chọn ngôn ngữ chỉ đổi cờ trên nút, chữ trên trang giữ tiếng Việt.
- Cờ vẽ bằng SVG, không dùng emoji cờ.

## QD106. Luồng hoá đơn điện tử: khai báo, chứng từ bán hàng, menu Hoá đơn điện tử (10/11/2026, chờ Trum duyệt)

dinhlanphuongipacc chốt trên mẫu https://claude.ai/artifact/PSzKNtzwTpuy2574UbmwQX, bản lưu `docs/thiet-ke/T784-T786-hoa-don-dien-tu.html` (T784, T785, T786). Thay một phần QD102.

- Khai báo ở Cấu hình kế toán: chỉ kết nối iPOS Invoice, bỏ ô chọn nhà cung cấp (có thêm nhà cung cấp thì thêm lại). Có tài khoản, mật khẩu, Kiểm tra kết nối; tên người mua khi khách không lấy hoá đơn, mặc định "Bán cho người tiêu dùng"; mẫu số, ký hiệu chung; bật tắt áp dụng giảm thuế theo nghị quyết đang khai (NQ 204/2025/QH15), chỉ đơn vị tính GTGT theo % doanh thu; đơn vị khấu trừ ghi thẳng thuế suất đã giảm (vd 8%) trên dòng hàng nên không có công tắc này (dinhlanphuongipacc chốt 10/11/2026); bảng mẫu số, ký hiệu từng cửa hàng, để trống thì theo khai báo chung. Ký hiệu lấy theo thông báo phát hành trên phần mềm hoá đơn điện tử, nhận cả chữ M ở vị trí thứ 4 (máy tính tiền).
- Mẫu số tự lấy theo phương pháp tính thuế, không cho chọn (sửa theo QD107). Trên chứng từ, mẫu số gộp vào ký hiệu (vd 1C26TAA), chọn từ danh sách ký hiệu đã khai báo hoặc gõ tay.
- Form chứng từ bán hàng lập tay giữ bố cục cũ. Ô tích Lập kèm hoá đơn thành công tắc Phát hành HĐĐT cùng chỗ. Bật thì: cột hoá đơn Ngày hoá đơn, Ký hiệu, Số hoá đơn (cấp khi phát hành); ô một dòng "Xuất HĐ cho" dưới Địa chỉ, link Sửa mở popup người mua; ngay dưới là ô tích Người mua không lấy hoá đơn, tự tích với khách lẻ, khách cá nhân; dải tổng có nhóm tạm tính Tiền trước thuế HĐ, Tiền thuế HĐ, Tổng tiền hoá đơn; nút Lưu và phát hành, Lưu, phát hành và thêm.
- Popup người mua: Cá nhân có tên người mua (bắt buộc), địa chỉ, số điện thoại, CCCD, số hộ chiếu, email; Công ty có MST (không bắt buộc), tên đơn vị, địa chỉ (bắt buộc), tên người mua hàng, email, mã QHNS.
- Chứng từ đã xuất HĐĐT không sửa, không xoá; đổi tiền, hàng, người mua thì lập hoá đơn điều chỉnh, thay thế. Màn xem: nhãn "Đã xuất HĐĐT · Mã tra cứu" chỉ là chữ; ô Số hoá đơn là link kèm biểu tượng mắt mở popup xem hoá đơn (ngày hoá đơn, người mua, tiền, thuế suất, mã tra cứu, mã CQT; nút Tải PDF, Tải XML, Xem hoá đơn điện tử); tham chiếu không có link hoá đơn; nhóm tiền hoá đơn cùng dòng dải tổng; chân form như Nhập mua, không có nút Sửa.
- Danh sách bán hàng: cột Trạng thái xuất HĐĐT (Đã xuất, Chưa xuất). Chọn dòng bấm Xuất HĐĐT; dòng đã xuất thì báo và bỏ qua. Popup xuất nhiều: sửa ngày hoá đơn, ký hiệu; cột Người mua trên hoá đơn hiện thông tin nào có; Sửa mở popup Thông tin hoá đơn (Ngày hoá đơn và Mẫu số - Ký hiệu cùng dòng, rồi người mua).
- Menu lớn Hoá đơn điện tử trên Kê khai thuế, 3 tab: Hoá đơn điện tử, Điều chỉnh thay thế, Thông báo sai sót. Bỏ tab Hoá đơn điện tử, Điều chỉnh thay thế ở Bán hàng. Tab Hoá đơn điện tử lọc như danh sách chứng từ (thời gian, tìm nhanh, chip trạng thái, lọc từng cột); thao tác từng hoá đơn ở menu ⋯ cột cuối ghim phải, chức năng không hợp lệ thì mờ; chọn nhiều chỉ Gửi CQT, Tải XML, Tải PDF.
- Hoá đơn dự thảo chỉ sinh ra khi lập hoá đơn điều chỉnh, thay thế (sửa theo QD107). Chứng từ bán hàng thường không có dự thảo.

## QD107. Hoá đơn điều chỉnh, thay thế và huỷ bán (10/11/2026, chờ Trum duyệt)

dinhlanphuongipacc chốt trên mẫu https://claude.ai/artifact/C62u8HrNKThN4k2QwzZXoP, bản lưu `docs/thiet-ke/T787-T788-dieu-chinh-thay-the.html` (T787, T788). Sửa 2 ý của QD106: mẫu số, dự thảo.

- Màn xuất bán có thêm 3 loại chứng từ: hoá đơn thay thế (HDTHAYTHE, mã HDTT), huỷ bán (HUYBAN, mã HBH), hoá đơn điều chỉnh (HDDIEUCHINH, mã HDDC). Lập thay thế, điều chỉnh từ menu ⋯ của hoá đơn đã phát hành, hợp lệ ở menu Hoá đơn điện tử.
- Form thay thế, điều chỉnh giống hệt chứng từ bán hàng lập tay, mở ra đã chép y nguyên chứng từ gốc kể cả thuế; sửa được mọi thông tin, thêm sửa xoá dòng hàng, trừ thông tin hoá đơn gốc. Hoá đơn gốc là một dòng chữ trên cùng form (mẫu số, ký hiệu, số, ngày, mã tra cứu, chứng từ gốc) kèm link xem. Ô lý do thay thế, điều chỉnh bắt buộc, trải hết chiều ngang. Chân form: Lưu dự thảo, Lưu và phát hành.
- Thay thế: lưu là sinh cùng lúc hoá đơn thay thế và huỷ bán. Huỷ bán y hệt chứng từ gốc, ghi âm, phụ đề "Do thay thế hoá đơn". Sửa ngày hoá đơn thay thế thì huỷ bán đổi ngày theo, sửa thông tin khác không ảnh hưởng huỷ bán. Xoá hoá đơn thay thế thì xoá luôn huỷ bán. Không sửa, xoá từ huỷ bán. Ba chứng từ gốc, thay thế, huỷ bán tham chiếu lẫn nhau.
- Điều chỉnh: chọn Điều chỉnh giảm hoặc Điều chỉnh tăng, nhập số dương, phần mềm tự đổi dấu. Không có điều chỉnh thông tin. Không sinh huỷ bán. Một hoá đơn gốc điều chỉnh được nhiều lần.
- Điều chỉnh giảm (dinhlanphuongipacc chốt 28/12/2026, T1179): hạch toán ngược lại bán hàng, khi lập chỉ ghi Chưa thanh toán, không có lựa chọn thanh toán ngay, không có nút Thanh toán.
- Dự thảo sửa, xoá được; đã phát hành thì khoá. Hoá đơn gốc chuyển Bị thay thế, Bị điều chỉnh khi hoá đơn mới phát hành. Ký hiệu chữ T phát hành là gửi CQT cấp mã luôn; chỉ ký hiệu chữ M có bước Gửi CQT và trạng thái Chưa gửi TCTN.
- Ghi sổ ngay khi lưu, kể cả dự thảo, theo ngày phát sinh. Kê khai thuế đưa về kỳ hoá đơn gốc: kỳ gốc chưa nộp tờ khai thì gạch hoá đơn gốc, đưa hoá đơn mới vào bảng kê kỳ gốc; đã nộp thì gợi ý tờ khai bổ sung 01/KHBS.
- Tab Chi tiết thống nhất ở mọi loại chứng từ: cùng cột, ô nhập, nút Thêm dòng, Thêm hàng loạt, Xoá hết, cùng dải tổng. Hoá đơn thay thế, điều chỉnh dùng lại bảng chi tiết của chứng từ bán hàng, không làm bảng riêng.
- Bút toán, tài khoản, tab Hạch toán chỉ hiện ở bản Pro.
- Danh sách chứng từ bán hàng hiện đủ 4 loại, có cột lọc Loại chứng từ. Danh sách hoá đơn điện tử không hiện huỷ bán.
- Mẫu số tự lấy theo phương pháp tính thuế khai ở Hệ thống, không cho chọn: khấu trừ là 1, trực tiếp theo % doanh thu là 2.

## QD108. Thông báo, hỗ trợ, ngôn ngữ ở thanh trên (12/11/2026)

Trum chốt trên bản thiết kế https://claude.ai/artifact/WKJMseeaoH53WMsf6r38tp (T803).

- Thanh trên web có thêm, từ trái sang: nút Hỗ trợ, tải ứng dụng, ngôn ngữ, chuông. Mọi gói đều có.
- Chuông mở khung thông báo, không còn mở Cảnh báo số liệu 11.6. Màn 11.6 vẫn vào từ menu.
- Thông báo chia 3 thẻ: Vận hành, Nhắc nhở, Hệ thống. Bấm một dòng là đánh dấu đã đọc; nút cuối dòng mở màn liên quan.
- Cài đặt thông báo bật tắt theo 13 loại, dùng chung cho web và ứng dụng điện thoại, không tách kênh.
- Hỗ trợ gồm Tài liệu hướng dẫn (mở trang ngoài), Góp ý, Lấy mã hỗ trợ, Phím tắt. Mã hỗ trợ 7 ký tự, hiệu lực 2 giờ, tạo mã mới thì mã cũ hết hiệu lực.
- Ngôn ngữ trong app có Tiếng Việt và English. Trang đăng nhập giữ 4 ngôn ngữ theo QD105.
- Điện thoại: Thông báo mở từ chuông ở Trang chủ; Cài đặt thông báo, Hỗ trợ, đổi ngôn ngữ nằm ở màn Khác. Điện thoại không có Phím tắt và tải ứng dụng.

## QD109. Bán hàng gói Plus: tên chip nguồn chứng từ (12/11/2026)

Trum chốt 12/11/2026 (T805).

- Chip trên danh sách Bán hàng gói Plus chia theo nguồn chứng từ: Tất cả, Đồng bộ từ POS, Lập thủ công. Tên cũ Xuất bán POS, Bán hàng trùng tên tab phân hệ và trùng mục trong bộ lọc Loại chứng từ.
- Bộ lọc Loại chứng từ giữ đủ 5 mục. Xuất bán POS và Xuất bán là hai loại chứng từ riêng (hai tran_id), không gộp.

## QD110. Người sử dụng bỏ phân quyền kho (12/11/2026)

Trum chốt 12/11/2026 (T810). Thay một phần QD96.

- Bỏ ô Kho khỏi panel Người sử dụng. Người sử dụng chỉ được phân quyền theo cửa hàng, để trống là xem tất cả.
- Panel chi tiết không hiện Người tạo, Ngày tạo, Người cập nhật, Ngày cập nhật. Bốn thông tin này hiện sẵn thành cột ở danh sách. Khối Thông tin hệ thống chỉ còn Đăng nhập gần nhất, vẫn chỉ hiện khi xem (T809).

## QD111. Kho gói Plus, Pro: Xuất kho định lượng, Xuất chuyển kho (15/11/2026)

Trum chốt 15/11/2026 (T849, T850).

- Kho gói Plus, Pro có Xuất kho định lượng thay tab Xuất bán POS ở Kho, mỗi phiếu Xuất bán POS sinh một phiếu.
- Gói Plus dùng Xuất chuyển kho (một phiếu, mọi kho, không hạch toán), Pro có thêm Xuất, Nhập điều chuyển (T850).

## QD112. Kho gói Plus dùng Xuất, Nhập điều chuyển; Xuất kho định lượng sang Bán hàng (21/11/2026)

Trum chốt 21/11/2026 (T886, T887, T888). Đảo một phần QD111.

- Kho gói Plus có Xuất điều chuyển, Nhập điều chuyển, không có Xuất chuyển kho. Xuất chuyển kho chỉ còn ở gói Pro.
- Xuất kho định lượng nằm ở phân hệ Bán hàng, ngay sau tab Bán hàng (Plus) hoặc Xuất bán POS (Pro). Kho không còn tab này.
- Hàng lọc Xuất kho định lượng giống Xuất huỷ, không có ô chọn cửa hàng riêng.

## QD113. Thông báo dùng chung ThongBao: 6 loại, chỉ xoá có nút đỏ, toast có loại (19/11/2026)

Trum chốt 18/11/2026 (T889), theo bản vẽ `backup/mau-T889/`.

- Mọi hộp báo, hỏi, chặn của 3 gói, máy tính và điện thoại dùng `ThongBao` ở `src/ui/ThongBao.tsx`. Không dựng hộp riêng. `HopXacNhan` chỉ còn để gọi lại `ThongBao`.
- 6 loại: `chan` (không làm được, kèm dữ kiện và cách gỡ), `xoa`, `canhBao` (làm được nhưng số liệu đổi), `hoi` (thao tác lớn như khoá sổ, đổi chế độ), `xong`, `thongTin`. Loại quyết định biểu tượng, màu, nhãn.
- Chỉ loại `xoa` có nút đỏ. Nút phụ ghi "Huỷ" khi hỏi, "Đóng" khi báo. Nút chính ghi hành động, không ghi OK, Đồng ý, Xác nhận.
- Tiêu đề nói lý do. Số phiếu đặt trong khối dữ kiện, bấm mở được, không nhét vào câu văn. Ô không có hàm tính sẵn thì bỏ, không bịa số.
- Lỗi chặn có chứng từ gây chặn dùng hộp `chan`, không dùng toast.
- Toast có loại: `toast(m, { loai, phu, nut })`. Không truyền thì `xong` (3 giây). `loi`, `thongTin` 5 giây, `canhBao` đứng tới khi bấm đóng. Báo thiếu, sai ô nhập dùng `loi`.
- Khoá sổ giữ nghiệp vụ cũ: còn bước chưa xong vẫn khoá được, hộp chỉ liệt kê bước thiếu.
- Điện thoại: hộp thành tấm trượt từ đáy, nút xếp dọc, nút chính trên cùng.

## QD114. Số chứng từ, mã hoá đơn bán hàng POS và hộp đồng bộ theo IVT (21/11/2026)

Trum chốt 21/11/2026 (T897, T898, T899).

- Phiếu bán hàng đồng bộ từ POS có số chứng từ kế toán dãy riêng XB, vd XB2610-0001, tăng theo ngày, giờ trong tháng. Phiếu lập tay giữ dãy BH.
- Mã hoá đơn FABi là trường riêng, cột Mã hoá đơn đứng sau Số chứng từ. Màn hình hiện # và 5 ký tự cuối, rê chuột xem đủ. Bản in, Excel ghi đủ 12 ký tự.
- Mọi nơi nhắc tới phiếu bán POS (form, điện thoại, tham chiếu Xuất kho định lượng, báo cáo) dùng số XB làm số chứng từ.
- Hộp đồng bộ dùng chung theo bố cục hộp đồng bộ IVT: thẻ từng cửa hàng có ô tích, ô tìm, Chọn tất cả, dòng Lưu ý tóm tắt kỳ. Màu, phông giữ của app (QD12).
- Thu chi tab Chuyển quỹ không có nút Đồng bộ lại, vì FABi chỉ đẩy phiếu thu, chi.

## QD115. Cảnh báo kiểm kê cuối tháng và chốt theo tồn hệ thống (23/11/2026)

Bỏ từ 26/11/2026, thay bằng QD118.

Trum chốt 23/11/2026 (T902). Bản vẽ `backup/mau-T902/ban-ve.html`, spec `backup/spec-T902.md`.

- Áp khi chi phí NVL tính theo kiểm kê định kỳ. Tháng đã qua, chưa khoá sổ mà còn cửa hàng chưa có phiếu kiểm kê thì cảnh báo ở màn Chi phí NVL (web, điện thoại) và ở bước Kiểm kê cuối tháng của hộp Khoá sổ. Tháng đang chạy chỉ ghi chú "tạm tính".
- Cửa hàng chưa kiểm kê không tính chi phí NVL. Bảng ghi chip "Chưa kiểm kê", tổng ghi "Chưa gồm N cửa hàng chưa kiểm kê".
- Hai cách xử lý: Lập phiếu kiểm kê, hoặc Chốt theo tồn hệ thống. Chốt tạo phiếu kiểm kê ngày cuối tháng, tồn thực tế bằng tồn hệ thống, diễn giải "Chốt theo tồn hệ thống, không kiểm thực tế". Không tạo ngầm lúc khoá sổ.
- Hộp chốt hiện trước chi phí sẽ ra. Gói Standard không có xuất kho định lượng nên số này gần 0, hộp gợi ý đổi cách tính sang tổng chi phí mua hàng.
- Bước kiểm kê chưa xong không chặn khoá sổ.

Lý do: không có phiếu kiểm kê thì không có số chi phí đúng. Phiếu chốt để lại dấu vết ai chốt, lúc nào, và giữ một nguồn tồn cuối duy nhất là phiếu kiểm kê.

## QD116. Khuôn phiếu điện thoại cho phiếu không thanh toán (đang soạn)

## QD117. Danh mục không xoá mã đã tạo (25/11/2026)

Trum chốt khi làm T940.

- Mã danh mục đã tạo không xoá được. Ngừng dùng thì tắt Đang sử dụng.
- Áp cho mọi danh mục, web và điện thoại. Lý do nghiệp vụ, Bảng giá bỏ nút Xoá, Bảng giá thêm công tắc Đang sử dụng.
- Thẻ chi phí phân bổ là thẻ, không thuộc luật này.

## QD118. Chi phí NVL tính theo báo cáo nhập xuất tồn, không chờ kiểm kê (26/11/2026)

Trum chốt khi duyệt thiết kế T945.

- Chi phí NVL = Tồn đầu kỳ + Mua trong tháng − Tồn cuối kỳ, khớp số xuất trên báo cáo nhập xuất tồn. Xem lúc nào trong tháng cũng ra số tới thời điểm xem.
- Không cần phiếu kiểm kê cuối tháng mới chốt chi phí. Bỏ chữ "Tạm tính", "chốt khi có phiếu kiểm kê".
- Bỏ QD115: tháng đã qua chưa kiểm kê vẫn tính chi phí cửa hàng đó, bỏ cảnh báo chưa kiểm kê và nút Chốt theo tồn hệ thống ở màn Chi phí NVL.
- Màn Chi phí NVL và Chi phí hoạt động (mở từ Trang chủ) dùng chung khuôn: thẻ tổng có mục Cách tính gồm ô cố định, dưới là bảng như cũ, không thanh tiến trình. Chi phí hoạt động: Chi tiền mặt + Chi ngân hàng, không liệt kê theo lý do ở thẻ tổng.

## QD119. Bản Pro: ô chọn tài khoản chỉ lấy tài khoản chi tiết (26/11/2026)

Trum chốt, kèm ảnh form Sửa Nhóm hàng hoá (Ngầm định cho hàng hoá: TK kho, TK doanh thu, TK giá vốn, TK hàng bán trả lại).

- Bản Pro, mọi danh mục và chứng từ có ô chọn tài khoản: danh sách thả xuống chỉ hiện tài khoản chi tiết, tức tài khoản không tích Tổng hợp. Tài khoản tổng hợp không hiện trong danh sách (ô tìm "155" chỉ ra 1551, 1557 nếu 155 là tổng hợp).
- Lưu mà tài khoản đã chọn là tài khoản tổng hợp (dữ liệu cũ, nhập tay, sao chép) thì báo lỗi, không lưu. Kiểm cả lúc Lưu, Lưu và thêm, Ghi sổ, không chỉ lọc ở ô chọn.
- Áp cho mọi màn hình có ô tài khoản, không chừa màn nào. Màn nào được phép dùng tài khoản tổng hợp thì Trum báo riêng, ghi thêm QD mới ("thay QD119 cho màn X"), agent không tự suy ra.
- Phạm vi: bản Pro (hạch toán). Gói Free không hạch toán nên không có ô tài khoản (QD32).
- Cách làm: dùng chung một hàm lọc và một hàm kiểm tài khoản chi tiết, không viết lọc riêng từng màn. Màn mới có ô tài khoản phải dùng hàm đó.

## QD120. Tiến trình đồng bộ nằm trên màn đang đồng bộ, kết quả ở hộp chồng lên (27/11/2026)

- Mẫu: artifact https://claude.ai/artifact/U7rptTLgHo8WCrX5wqmZFp (IFASTER-604). Không dùng toast hay khay nổi góc màn.
- Màn có hộp đồng bộ (`HopDongBo`, hộp Thêm cửa hàng từ FABi): thanh nằm ở chân hộp, ngay trên hàng nút. Đang chạy: nút X mờ, Escape và bấm nền không đóng, có nút "Huỷ tiến trình" (hỏi lại một lần).
- Màn chỉ có nút Đồng bộ (Danh mục, chứng từ có nguồn): thanh `ThanhDongBo` nằm ngay dưới thanh công cụ, lưới vẫn xem được. Chưa có API trạng thái thì vạch chạy qua lại kèm đồng hồ, không vẽ % giả.
- Chạy xong mở hộp kết quả `HopKetQuaDongBo` (dựng trên `ThongBao`, QD113) chồng lên: Thành công (xanh), Thành công một phần (vàng), Lỗi (đỏ, có nút Thử lại). Đóng hộp kết quả thì hộp đồng bộ về trạng thái sẵn sàng.
- Đang chạy mà bấm link sang màn khác thì hỏi "Ở lại" / "Rời và huỷ" (`useGiuManDongBo`); đóng tab, tải lại trang thì trình duyệt hỏi. Không áp Onboard, Trang chủ (đã có thanh từ T687).
- Bản mẫu chưa có máy chủ: thanh giả chạy 4 giây; hộp có danh sách chọn đúng 1 mục thì ra Lỗi, từ 2 mục thì POS ra một phần, chỗ khác ra Thành công.

## QD121. Thẻ chi phí phân bổ Plus, Pro: tự động phân bổ, thẻ thiếu thông tin, Bỏ phân bổ (28/11/2026)

- Cấu hình kế toán, thẻ Khác, ô Tự động phân bổ chi phí trả trước (Plus, Pro, mặc định tắt). Bật: tới ngày cuối kỳ, kỳ phân bổ tự chuyển Đã phân bổ. Tắt: phải bấm Phân bổ ở danh sách thẻ.
- Bản Pro: Đã phân bổ sinh bút toán theo từng dòng thẻ, Nợ TK chi phí, Có TK chi phí trả trước trên thẻ, mang Công việc, Sản phẩm khi tài khoản có chi tiết đó (154, 631).
- Thẻ thiếu chi tiết phân bổ hoặc TK chi phí: không ghi nhận Đã phân bổ (kể cả tự động), không hạch toán; danh sách thẻ cảnh báo "N thẻ cần bổ sung thông tin", nút Bổ sung mở popup danh sách, bấm số thẻ mở thẻ ở tab mới.
- Phân bổ kỳ này bị chặn khi kỳ trước còn thẻ Chờ phân bổ; thông báo nêu tháng xa nhất, nút Xem lọc về kỳ này và gắn tam giác cảnh báo ở số thẻ chưa phân bổ.
- Bỏ phân bổ (chỉ ở chế độ Sửa thẻ): kỳ Chờ phân bổ bấm Bỏ phân bổ thì kỳ đó không bao giờ Đã phân bổ, không bút toán, số tiền chuyển sang một kỳ mới thêm sau kỳ cuối; ghi nhật ký thao tác.
- Thẻ ghi tăng đều từ chứng từ gốc nên chỉ có nút Lưu, không Lưu và thêm; thẻ dư đầu kỳ nhập tay vẫn có.

## QD122. Cấu hình chứng từ ở Cấu hình kế toán: tab Chứng từ, đánh số chứng từ, mẫu số hoá đơn (29/11/2026, chờ Trum duyệt)

- Chỉ có trên bản web. Cấu hình kế toán còn 3 tab: Cấu hình chung, Thuế và hoá đơn, Chứng từ. Các tab ở Hệ thống bỏ dòng tên tab lớn (giữ h1 ẩn cho trình đọc màn hình), nút Lưu, Thêm mới lên dòng tab con, dòng lọc hoặc đầu thẻ.
- Tab Chứng từ: cột trái liệt kê mọi loại chứng từ lấy từ registry (`ds-loai-ct.ts`) cộng nhóm Chứng từ tự động; giữa là tuỳ chọn, phải là cách đánh số. Mỗi loại lưu riêng, màn xem chỉ hiện thành phần đang bật, bấm Sửa cách đặt để đặt đầy đủ. Khoá một loại: `khoaCt` (màn, kèm loại phiếu). Không còn nút Lưu tổng ở tab này.
- Tuỳ chọn theo loại: Chưa ghi sổ khi thêm mới (mặc định tắt, nên chứng từ mới mặc định Đã ghi sổ, trước đây luôn Chưa ghi sổ); Lý do nghiệp vụ hiện ở đầu phiếu (thu, chi, báo có, UNC); Kho nhập, xuất hiện ở đầu phiếu (bán hàng, mua hàng MH, MSC); Đơn giá mặc định bao gồm thuế (bán hàng nhập tay). Ba mục cuối thay cho Tuỳ chọn chung trong Tuỳ chỉnh giao diện chứng từ.
- Đánh số: tiền tố, mã cửa hàng, năm (2 hoặc 4 chữ số), tháng, ngày, số thứ tự, hậu tố; mỗi thành phần có số thứ tự hiển thị (nhỏ trước), dấu ngăn đứng sau thành phần và đi theo thành phần, dấu của thành phần cuối bỏ. Lưu xong đánh lại thứ tự từ 1. Độ dài số thứ tự là tối thiểu, vượt thì tự dài ra (9999 sang 10000). Về 1 theo ngày, tháng, năm hoặc không bao giờ, mặc định theo tháng. Loại chưa lưu mẫu giữ cách sinh số cũ; điện thoại, thẻ thanh toán sinh tự động chưa dùng mẫu này.
- Mẫu số hoá đơn (sửa QD107): chọn trong 9 mẫu, mở chọn mẫu 1, 2, 5, 6; mẫu 3, 4, 7, 8, 9 hiện mờ. Mặc định vẫn theo phương pháp tính thuế. Tính tiền khi xuất vẫn chia mẫu 2 và các mẫu còn lại.
- Số ký hiệu hoá đơn theo cửa hàng hiện bảng, cột "Thể hiện trên HDDT"; thông tin mặc định nằm cột trái.

## QD123. Bố cục tab Chứng từ ở Cấu hình kế toán, đánh số riêng theo cửa hàng (01/12/2026, Trum duyệt mẫu)

- Sửa bố cục QD122. Hàng tab Cấu hình chung, Thuế và hoá đơn, Chứng từ dính đầu trang khi cuộn. Ở tab Chứng từ trang không cuộn, hai cột tự cuộn.
- Cột trái: ô tìm loại chứng từ, các nhóm phân hệ thu gọn được, mặc định chỉ mở nhóm chứa loại đang chọn.
- Bỏ cột giữa. Cột phải có tiêu đề loại, nút Sửa cách đánh số; dưới là khung Tuỳ chọn và khung Cách đánh số chung (bảng Thành phần, Giá trị, Dấu ngăn sau; Số thứ tự và Về số 1 là hai dòng riêng); dưới cùng là bảng Số chứng từ theo cửa hàng (cách chung hay riêng, đã cấp trong kỳ, số gần nhất, số tiếp theo).
- Sửa cách đánh số mở hộp nổi. Đổi thứ tự thành phần bằng kéo thả, mọi dòng kéo được kể cả dòng tắt. Độ dài tối thiểu và Về số 1 nằm trên dòng Số thứ tự.
- Mỗi loại chứng từ có một cách đánh số chung; cửa hàng nào cần thì đặt cách riêng ở ô Áp dụng cho của hộp sửa. Danh sách cửa hàng ghi Chung hoặc Riêng cạnh tên. Cửa hàng chưa đặt riêng dùng cách chung. Cách riêng lưu ở khoá `<loại>@<mã cửa hàng>` cùng map `danhSoCt` (`khoaDanhSo` trong `cau-hinh-ct.ts`).

## QD124. Gói Standard: phiếu bán POS hiện theo mã hóa đơn (02/12/2026)

Trum chốt 02/12/2026 (T997, IFASTER-682, 685), theo góp ý design 01/12/2026. Sửa một phần QD114 cho gói Standard.

- Gói Standard, danh sách Bán hàng POS bỏ cột Số chứng từ XB. Cột Mã hóa đơn đứng đầu, hiện `#` và 5 ký tự cuối, bấm mở phiếu, rê chuột xem đủ.
- Gói Standard, Thu chi tab Tiền mặt, Ngân hàng: cột Tham chiếu của phiếu thu từ đơn POS hiện `#` và 5 ký tự cuối mã hóa đơn. Gõ mã đủ vào ô tìm vẫn ra.
- Gói Plus, Pro giữ như QD114: có cả Số chứng từ XB và Mã hóa đơn, Tham chiếu ghi số XB.
- Báo cáo Nhập xuất tồn luôn xem một kho, mọi gói (T998). Ô Kho ở báo cáo kho chỉ liệt kê kho của cửa hàng đang chọn, đổi cửa hàng thì bỏ kho cũ, web và điện thoại (T999).

## QD125. Xuất kho bán hàng ở danh sách Bán hàng POS (02/12/2026)

- Tab Xuất kho định lượng (5.1.2) đổi tên Xuất kho bán hàng, mở cho cả 3 gói. Lý do nghiệp vụ XK03 và nhãn Dùng cho cũng đổi theo. Số phiếu mặc định XBH (trước là XDL), trùng tiền tố với phiếu Xuất bán hàng của Kho (5.1.2-2): phía điện thoại nhận phiếu theo mã màn, không theo tiền tố.
- Danh sách Bán hàng POS cả 3 gói có cột chọn, cột Trạng thái xuất kho (Đã xuất kho, Chưa xuất kho, Không phát sinh), nút Xuất kho BH nền xanh, dòng cảnh báo số chứng từ chưa xuất kho; bấm vào hiện popup kèm ghi chú lý do chưa xuất.
- Gói Standard xuất kho hàng có tích Theo dõi tồn kho theo số lượng bán, giá vốn bình quân. Gói Plus, Pro xuất món có công thức chế biến như cũ. Đơn có mọi món thiếu công thức, ĐVT hoặc mã hàng thì giữ Chưa xuất kho kèm lý do.
- Gói Standard không có nút Đồng bộ lại ở danh sách Bán hàng POS; Plus, Pro Đồng bộ lại nền trắng, Xuất kho BH nền xanh bên phải.

## QD126. Tạo xuất kho bán hàng bằng tích chọn ở Bán hàng POS (02/12/2026)

- Danh sách Bán hàng POS cả 3 gói: nút đổi tên Tạo xuất kho BH. Chưa tích chứng từ nào thì nút mờ; tích từ 1 chứng từ thì nút sáng, ghi số chứng từ đã tích.
- Bấm nút mở modal tiến trình. Modal chỉ đếm số hóa đơn đã xong, không liệt kê từng hóa đơn. Xem phiếu xuất kho mở tab Xuất kho bán hàng.
- Trong các dòng tích có chứng từ Đã xuất kho thì hỏi xác nhận trước. Đồng ý thì xóa phiếu cũ, tạo lại, giữ số phiếu cũ; modal ghi số phiếu tạo lại (T1009, Trum chốt 02/12/2026).
- Chứng từ Không phát sinh không đếm, chạy xong ghi một dòng số chứng từ bỏ qua.
- Modal Chứng từ chưa xuất kho bán hàng có cột tích, Chọn tất cả, nút Tạo xuất kho BH chạy cùng luồng.
- Gói Standard: Xuất kho bán hàng chỉ trừ hàng có tích Theo dõi tồn kho, đúng mã, số lượng bằng số lượng bán; ghi chú phiếu "Xuất kho hàng bán thẳng". Trạng thái xuất kho chỉ xét các hàng này; đơn không có hàng nào là Không phát sinh. Tab Xuất kho bán hàng bỏ nút Tạo xuất kho bán hàng.
- Gói Plus, Pro giữ QD125 lúc này. Tách phiếu xuất kho định lượng riêng cho thành phẩm có công thức làm sau.

## QD127. Thao tác nhanh mặc định gói Standard (02/12/2026)

- Trang chủ gói Standard, web và điện thoại, mặc định 5 nút theo thứ tự: Thu tiền, Chi tiền, Mua hàng, Kiểm kê, Kê khai thuế.
- Xuất huỷ, Xuất khác không nằm trong mặc định, người dùng thêm được ở Tuỳ chỉnh.
- T988 từng đổi bộ này, Trum cho trả về (T1010). Muốn đổi lại thì hỏi Trum trước.
- Dashboard nhà hàng gói Plus, Pro dùng chung danh sách `TT_NHANH_STANDARD`, nên đổi theo.

## QD128. Gói Plus mở Tiện ích, chỉ tab Đặt lịch đồng bộ (04/12/2026)

- Phân hệ Tiện ích bổ sung: tab 11.3 đổi thành Đặt lịch đồng bộ, bỏ tab Quy trình. Gói Plus chỉ thấy tab này, gói Pro thấy thêm các tab cũ. Điện thoại gói Plus không có Tiện ích.
- Trong màn có 3 tab nhỏ chia như Cấu hình kế toán: Đồng bộ bán hàng, Đồng bộ kho, Hoá đơn đầu vào. Chip lịch và nút Đặt lịch đứng bên phải hàng tab, bên dưới là lịch sử chạy.
- Hộp Đặt lịch theo IVT Pro: lặp hằng tháng (ngày 1 đến 28, chạy 02:30) hoặc chạy 1 lần; xử lý dữ liệu chọn Từ ngày, Đến ngày trên lịch, lặp hằng tháng thì khoảng tự dời theo tháng chạy.
- Đồng bộ bán hàng POS chỉ xử lý tối đa 1 tháng. Chọn dài hơn thì báo lỗi, khoá nút Lưu lịch.
- Áp dụng theo cửa hàng, không theo kho. Chọn cửa hàng cụ thể có ô tìm, nút Đã chọn, Chọn tất cả. Hoá đơn đầu vào không có mục này.

## QD129. Tạo xuất kho bán hàng theo cửa hàng và thời gian, thay tích chọn (04/12/2026)

- Thay phần tích chọn của QD126. Danh sách Bán hàng POS cả 3 gói bỏ cột tích. Nút Tạo xuất kho BH luôn bấm được.
- Bấm nút mở hộp Tạo xuất kho bán hàng: Cửa hàng chọn nhiều (mặc định tất cả, hoặc cửa hàng đang chọn trên thanh trên), Thời gian bán chọn trên lịch (mặc định khoảng đang lọc). Không chọn cửa hàng nào thì khoá nút Tạo xuất kho.
- Bấm Tạo xuất kho thì chạy ngay, không hỏi lại. Mọi chứng từ trong phạm vi đều tạo lại, kể cả chứng từ đã xuất kho: phiếu cũ bị ghi đè, giữ số phiếu cũ. Chứng từ Không phát sinh bỏ qua.
- Hộp tiến trình chạy lần lượt từng cửa hàng, mỗi cửa hàng một thanh. Xong ghi tổng số hoá đơn, số cửa hàng, số phiếu cũ bị ghi đè.
- Modal Chứng từ chưa xuất kho bán hàng giữ cột tích và hỏi trước khi tạo lại như QD126.

## QD130. Kết chuyển cuối kỳ: chạy theo kỳ, mỗi bút toán một chứng từ (06/12/2026)

- Tổng hợp › Kết chuyển (10.1.5) làm thật cho TT99, TT133 gói Pro. Kỳ theo Cấu hình kế toán > Cấu hình chung, mục Kết chuyển cuối kỳ: tháng (chọn tháng, năm), quý (chọn quý, năm), năm. Ngày chứng từ là ngày cuối kỳ.
- Mỗi bút toán active sinh một chứng từ liên tục theo Thứ tự KC vào Chứng từ khác, lý do Kết chuyển cuối kỳ (KHAC07). Số dư Nợ: Nợ tài khoản đích, Có tài khoản nguồn. Số dư Có: ngược lại. Nguồn tổng hợp lấy cả tài khoản con. Có chi tiết thì mỗi nhóm một dòng. Không có số dư thì bỏ qua. Chạy lại thay chứng từ cũ của kỳ; Xoá kết chuyển xoá hết chứng từ của kỳ.
- Danh mục bút toán: bộ mặc định theo TT99, TT133 không xoá được, chỉ tắt Active; sửa được mọi trường (tên, tài khoản, phương pháp, chi tiết). Bút toán tự khai xoá được khi chưa chạy lần nào. Bấm dòng mở panel bên phải, cuối panel ghi Bút toán sau kết chuyển (Nợ, Có, chi tiết). Thứ tự KC mặc định của bút toán mới là số kế tiếp; bút toán vào 911 mà chạy sau bút toán 911 sang 4212 thì báo cảnh báo.
- Xem báo cáo mở tab mới Bảng cân đối số phát sinh (10.2.1) theo tháng cuối của kỳ. Báo cáo 10.2.1 đang ẩn tạm theo QD45, nên tới khi Trum mở lại thì màn báo "chưa có mẫu".
- Chờ xác nhận: (1) QD119 cho Từ tài khoản chọn tài khoản tổng hợp là ngoại lệ do người dùng chọn, Trum xác nhận. (2) Tài khoản con của 511, 521, 154, 421 theo TT99, TT133 chưa đối chiếu Phụ lục II, kế toán duyệt; hệ thống tài khoản của bản mẫu chưa có 1541 nên chi phí sản xuất kết chuyển về 154. (3) Repo không có TT200; chỉ TT99, TT133 có danh mục.

## QD131. Điện thoại: báo cáo gói Standard ghi đủ số, không viết tắt (08/12/2026)

Trum duyệt bản vẽ ngày 08/12/2026 (T1029, T1031), mẫu https://claude.ai/artifact/2dHXrCZx69zJmFztdxuWSn.

- Số tiền trên báo cáo điện thoại ghi đủ, không viết tắt "tỷ", "tr", "k".
- Tiêu đề màn đứng một dòng. Tên dài thì rút ngắn, vd "Kết quả kinh doanh", "Mua hàng theo hàng hoá".
- 10.2.3 Kết quả kinh doanh:
  - Thẻ đầu ghi lợi nhuận trước thuế cỡ lớn, xanh lá khi lãi, đỏ khi lỗ. Dưới số ghi % tăng giảm so với kỳ trước và biên lợi nhuận.
  - Cùng thẻ có hai ô Tổng doanh thu, Tổng chi phí, mỗi ô ghi đủ số và % tăng giảm.
  - Màu % theo ý nghĩa: đỏ là bất lợi, xanh lá là có lợi. Không đổi ghi "0,0%" màu xám. Kỳ trước bằng 0 ghi "—".
  - Danh sách khoản mục: số kỳ này màu đen, dòng dưới ghi % trên doanh thu, bên phải ghi % so kỳ trước. Không dùng chữ như "mới phát sinh", "gần như không đổi".
  - Lãi gộp nền xám. Lợi nhuận trước thuế xanh lá khi lãi, đỏ khi lỗ.
  - Hàng chip có "So với: <kỳ trước>".
  - 10.2.3 điện thoại: dòng doanh thu, chi phí trong tháng, chi phí phân bổ bấm thả xuống chi tiết như web; chi phí NVL bấm mở màn Chi phí NVL (T1033).
- 3.2.8 Bảng kê chi tiết bán hàng: bỏ dải 4 số tóm tắt. Gom theo ngày, đầu nhóm ghi số hoá đơn và tổng tiền. Mỗi hoá đơn một thẻ: mã xanh, tổng tiền, tên khách, bấm xổ ra từng món. Thanh đáy ghi "Tổng doanh thu".
- 4.2.8 Tổng hợp mua hàng theo hàng hoá: mặc định dạng thẻ dòng như 5.2.9, không gom nhóm hàng. Mỗi mặt hàng một thẻ, bấm xổ ra số lượng, đơn giá, thành tiền, thuế. Thanh đáy ghi "Tổng tiền mua hàng". Bảng nhiều cột chỉ mở khi bấm nút Bảng.

## QD132. Điện thoại: phân quyền theo từng tính năng, bố cục mới (13/12/2026)

Trum chốt 13/12/2026 (T1046). Thay ý "Điện thoại giữ bố cục cũ" của QD95.

- Điện thoại lưu quyền theo từng tính năng, cùng khoá `phân hệ/slug/quyền` với web.
- Đầu màn là thẻ Chức vụ: icon, tiêu đề, ô thả xuống 5 chức vụ. Không ghi số người dùng, số quyền.
- Mỗi phân hệ một thẻ xếp gọn, mở một thẻ một lúc. Hàng "Cấu hình theo phân hệ" có một công tắc mỗi cột quyền: bật là bật cột đó cho mọi tính năng có thao tác.
- Mỗi tính năng một dòng công tắc, đủ 6 cột `QUYEN`. Thao tác không có thì công tắc mờ (QD95).
- Bỏ nút Mẫu quyền, thẻ Toàn bộ quyền, công tắc đầu phân hệ, nút Bật cả dòng.

## QD133. Cấu hình kế toán chỉ làm trên web (13/12/2026)

Trum chốt 13/12/2026 (T1050).

- Điện thoại ẩn mục Cấu hình kế toán ở mọi gói.
- Mở thẳng đường dẫn màn cấu hình trên điện thoại thì hiện câu "Cấu hình kế toán chỉ làm trên máy tính." và nút Quay lại.

## QD134. Người dùng gói Pro tự cấu hình công thức báo cáo, nới QD31

Trum chốt 13/12/2026 (T1054, T1055). Thiết kế đầy đủ ở `docs/thiet-ke/cong-thuc-bao-cao/THIET-KE.md`.

- Chỉ gói Pro, chỉ trên máy tính. Sửa được công thức B01, B02, B03 theo TT99, TT133. Được sửa mã, tên, xoá chỉ tiêu của mẫu và thêm dòng con dưới một chỉ tiêu (Trum đổi 23/12/2026, T1118; trước đó khoá). Xoá hay đổi mã mà công thức dòng khác còn nhắc mã cũ thì không cho lưu.
- Tạo được báo cáo quản trị riêng: tự khai dòng, cột kỳ, cột phép tính. Báo cáo này hiện ở Trung tâm báo cáo, nhóm "Báo cáo tự tạo".
- Công thức khai một lần theo kỳ tương đối; mỗi cột chỉ nói lấy kỳ nào.
- Ô chọn tài khoản trong công thức cho chọn cả tài khoản tổng hợp, khớp theo đầu số lúc tính. Đây là ngoại lệ của QD119.
- Hệ thống giữ mẫu gốc chỉ đọc theo chế độ. Công ty sửa dòng nào chỉ lưu dòng đó, có lịch sử phiên bản, khôi phục theo mẫu từng dòng.
- Lưu có lỗi nặng thì chặn; chỉ có cảnh báo thì cho "Vẫn lưu".
- Giao diện trình sửa theo art đã duyệt: bảng chỉ tiêu bên trái, ngăn công thức dòng đang chọn bên phải, thêm tài khoản bằng ô gõ số. Không có cây tài khoản kéo thả như mục 8.3 bản thiết kế đầu.

## QD135. Cột tính ở báo cáo thường

Trum chốt 14/12/2026 (T1062):
- Báo cáo thường trong Trung tâm có nút "Cấu hình cột" cạnh nút Tuỳ chỉnh, chỉ gói Pro, chỉ bản máy tính.
- Nút mở chung hộp Cấu hình cột của công thức báo cáo (QD134). Cột mặc định là các cột số của báo cáo, mã là chữ đầu mỗi từ của tên gốc, bỏ dấu, viết hoa (Phát sinh Nợ → PSN). Trùng mã thì thêm số từ 2.
- Ẩn hiện, độ rộng, đổi tên cột vẫn ở Tuỳ chỉnh › Cột hiển thị. Cột tính hiện trong danh sách đó như cột thường.
- Cột tính chỉ hiện trên màn hình, không ra bản In, Xem trước, file Excel.
- Không có nút ở màn BCTC (kể cả Bảng cân đối tài khoản), báo cáo khoá cột, mẫu cố định cột TT58, HKD.
- Trình sửa công thức báo cáo chia đôi 50/50: trái sửa công thức, phải xem trước, có vạch kéo đổi tỷ lệ 30–70. Thay ý "bảng trái, ngăn công thức phải" của QD134.

## QD136. Công thức báo cáo là thẻ con của Cấu hình kế toán

Trum chốt 14/12/2026 (T1063, T1064, T1065, T1066, T1067):
- Công thức báo cáo là thẻ con của Cấu hình kế toán, đứng ngay sau thẻ Chứng từ, chỉ gói Pro. Bỏ màn tạm Hệ thống › Công thức báo cáo khỏi menu; đường dẫn cũ tự chuyển sang thẻ mới.
- Hộp Cấu hình cột: kéo thả đổi thứ tự mọi cột số (cột gốc, cột tính). Chỉ tiêu và Mã luôn đứng đầu, không kéo. Thứ tự áp cho báo cáo và bảng xem thử.
- Trình sửa không hiện số từng khoản ở khu Cộng, Trừ. Muốn xem số thì nhìn bảng xem thử bên phải; nhiều cột thì bảng cuộn ngang, Chỉ tiêu và Mã đứng yên.
- Khu "Dòng trong báo cáo" ở công thức dòng tổng mặc định hiện 2 hàng chip, có nút Xem thêm, Thu gọn.
- Lọc khoản theo danh mục mà tài khoản theo dõi chi tiết (111 theo Quỹ, 131 theo Đối tượng, 112 theo Tài khoản ngân hàng…). Chọn trong hộp giữa màn hình có ô tìm, tích nhiều. Bản mẫu chỉ lưu điều kiện, số xem thử chưa lọc theo danh mục.
## QD137. Báo cáo nhập kho lên loại phiếu theo gói (08/12/2026)

- dinhlanphuongipacc chốt: gói nào có chứng từ nhập gì thì Tổng hợp nhập kho lên loại đó. Standard: Nhập mua, Nhập điều chỉnh.
- Plus: Nhập mua, Nhập kho, Nhập điều chuyển, Nhập điều chỉnh, Khách trả lại. Pro: thêm Nhập mua sơ chế, Mua nội bộ, Nhập sơ chế, Nhập sản phẩm.
- Danh sách nằm ở `LOAI_NHAP` trong `src/modules/kho/index.ts`. Thêm loại phiếu nhập mới thì thêm ở đó.

## QD138. Nút Lưu là nút chính ở mọi form (18/12/2026)

- Trum chốt: form có cả Lưu và Lưu và thêm thì Lưu là nút xanh, nằm ngoài cùng bên phải. Lưu và thêm là nút viền, đứng ngay trước Lưu.
- Áp cho form chứng từ (`ChungTuForm.tsx`), form danh mục (`CatalogScreen.tsx`), bảng giá (`ThemBangGia.tsx`). Form mới có hai nút này thì làm theo thứ tự trên.
- Phím tắt giữ nguyên: Ctrl+S là Lưu, Ctrl+Shift+S là Lưu và thêm.

## QD139. Khai công thức dòng báo cáo theo lưới kiểu iPOS (18/12/2026)

- Trum chốt: màn Công thức báo cáo chia hai lưới. Lưới trên là chỉ tiêu, lưới dưới là thành phần của dòng đang chọn, giống màn Khai công thức báo cáo của iPOS.
- Không có cột "Cột số". Vẫn khai một lần cho mọi cột kỳ (QD134).
- Kiểu dòng có 3 loại: Công thức dòng, Chi tiết, Nhập tay. Chỉ đổi ở lưới trên.
- Màn khai không hiện số. Muốn xem số thì bấm "Xem trước báo cáo", hộp này in đủ báo cáo với số liệu mẫu.
- Lưới dưới có đủ cột lọc như iPOS, mỗi cột có ô Pđ (loại trừ). Nút ⋯ ở mỗi ô mở hộp chọn hai cột Chưa chọn, Đã chọn. Cột chưa có dữ liệu mẫu vẫn khai, lưu được, chỉ chưa tính.
- Bỏ ô "Từng TK con". Số dư Nợ, dư Có của một tài khoản lấy đúng số trên Bảng cân đối tài khoản. Muốn cộng, trừ thì dùng cột Phép tính.
- Đổi tên cột: "Âm về 0" thành "Lấy số >= 0", "Ẩn khi nộp" thành "Ẩn khi in". Nút "Thêm dòng con" thành "Thêm dòng chỉ tiêu".

## QD140. Cột báo cáo do công thức dòng sinh (19/12/2026)

- Trum chốt: báo cáo Pro làm như cột COLUMN_NO của iPOS. Mỗi thành phần ở lưới Chi tiết có ô "Cột số" (C01..C99). Số của cột là tổng các thành phần ghi vào cột đó. Thay ý "không có cột Cột số" của QD139.
- Cột số và cột phép tính dùng chung một dãy mã C01..C99. Bỏ cột kỳ cố định ở báo cáo Pro. Báo cáo thường vẫn giữ cột kỳ.
- Cột thứ hai của B02, B03 là kỳ trước, như TRUNGDEMO. Thêm nguồn Dư Nợ, Dư Có đầu kỳ trước và cuối kỳ trước.
- Báo cáo tự tạo mới chỉ có cột C01 "Kỳ này". Muốn thêm cột thì bấm "+ Thêm cột số" ở hộp Cấu hình cột. Cột còn thành phần ghi vào thì không xoá được.
- Dòng Nhập tay nhập riêng cho từng cột số, từng kỳ.
- Mẫu gốc B01, B02, B03 (trực tiếp) theo TT99 và TT133 chép công thức từ TRUNGDEMO, đổi mã dòng theo văn bản pháp lý. Lỗi tài khoản sẵn trong TRUNGDEMO thì sửa đúng theo chế độ, ghi vào `docs/thiet-ke/cong-thuc-bao-cao/so-lech-trungdemo.md`.
- Cột lọc "Lý do" đổi thành "Lý do nghiệp vụ", lấy danh mục lý do thu, chi.
- Đổi dạng lưu, khoá lưu mới `ct-bc2:`. Bản lưu cũ `ct-bc:` bị xoá, mẫu về bản gốc.

## QD141. Thông tin hoá đơn điện tử theo cửa hàng lấy từ FABi (21/12/2026)

- Cấu hình kế toán không còn khai kết nối iPOS Invoice, tên người mua mặc định, mẫu số, ký hiệu. Các thông tin này FABi trả về theo cửa hàng, chỉ đọc.
- Người dùng chỉ bật Xuất hoá đơn điện tử và chọn loại chứng từ được xuất từ các chứng từ bán hàng, phiếu xuất kho, kèm mẫu số, ký hiệu mặc định từng loại (danh sách Invoice trả về). Cửa hàng không có trong danh sách FABi thì không được xuất.

## QD142. Báo cáo hàng bán theo phương thức thanh toán lấy tiền từ phiếu thu tham chiếu (22/12/2026)

- Mục đích: đối chiếu tiền từng phương thức thanh toán ở Bán hàng POS với phiếu thu tiền, xem phiếu thu về đủ chưa (sửa 23/12/2026, T1117. Bản đầu đặt Phải thu gồm Thành tiền, Giảm giá, Thuế ở bên trái, Trum bỏ).
- Mỗi ngày đúng một dòng, mỗi lần xem một cửa hàng (Trum chốt 23/12/2026, T1119, thay cách cộng mọi cửa hàng). Ô Cửa hàng để trống mà bấm Lọc thì lấy cửa hàng ở thanh trên, thanh trên để Tất cả thì lấy cửa hàng đầu tiên.
- Tên báo cáo: Bảng kê doanh thu theo phương thức thanh toán (T1119).
- Bên trái là phương thức theo đơn Bán hàng POS 3.1.1, bên phải là quỹ tiền ghi trên phiếu thu tham chiếu tới đơn đó (Trum chốt 23/12/2026, T1120, thay cách chia theo phương thức). Phiếu thu tạo tay không tính. Ngày lấy theo ngày của đơn.
- Báo cáo không có App giao đồ ăn (Trum chốt 23/12/2026): đơn trả qua GrabFood, ShopeeFood không vào cột nào, không vào Tổng cộng. Vì vậy Tổng cộng Bán hàng POS nhỏ hơn Tổng tiền của 3.2.7 đúng bằng tiền các đơn này.
- Chỉ hiện cột quỹ có phiếu thu trong kỳ. Phiếu ghi quỹ ngoài danh mục Quỹ tiền thì vào cột Quỹ khác.
- Chỉ so tổng Phiếu thu tiền với tổng Bán hàng POS, không so từng quỹ (Trum chốt 23/12/2026, T1122, bỏ cách so từng quỹ của T1120). Lý do: màn không ghi quỹ nào nhận phương thức nào, người xem không biết số thiếu từ đâu ra. Tiền QR vẫn về Vietcombank, chưa chuyển sang Techcombank (Trum chốt).
- Chênh lệch = Phiếu thu trừ Bán hàng POS: âm là thiếu, dương là thừa. Chỉ cột Chênh lệch hiện màu, không tô nền. Đơn chưa có phiếu thu tính là thiếu.
- Trên điện thoại dùng mẫu D như 3.2.7, 3.2.8: thẻ Tổng cộng cả kỳ ở đầu, rồi mỗi ngày một thẻ gập mở. Mỗi khu trong thẻ ghi số tổng của khu đó, chênh lệch ghim đáy màn (Trum chốt 23/12/2026, T1121).
- Mở cho gói Standard, Plus, Pro.

## QD143. Khai công thức báo cáo theo từng ô, Field nhóm và Bảng nhóm (23/12/2026)

Trum chốt 23/12/2026 (T1114). Thay phần bố cục bảng Chỉ tiêu, lưới thành phần của QD139, QD140 và phần tạo báo cáo mới của QD140.

- Bảng Chỉ tiêu có các cột: STT, Mã, Tên chỉ tiêu, Kiểu dòng, Công thức dòng, mọi cột C của báo cáo, Field nhóm, Bảng nhóm, In đậm, Lấy số >= 0, Ẩn. Đầu cột C chỉ ghi mã và tên, không ghi công thức cột.
- Mỗi ô dòng × cột khai riêng. Bấm "Khai báo" ở ô nào thì khung dưới chỉ hiện nguồn số liệu của ô đó. Nút không ghi số dòng, không có khung: ô đã khai chữ xanh, ô chưa khai chữ xám, ô đang mở nền xanh chữ trắng (T1123). Dòng Nhập tay có nút "Nhập số". Dòng Công thức dòng ghi mờ "theo CT dòng", cột phép tính ghi mờ "theo CT cột".
- Kiểu dòng "Chi tiết" đổi tên thành "Nguồn số liệu".
- Bỏ cột "Ẩn khi in" và luật đi kèm. Muốn giấu dòng thì tích Ẩn.
- Field nhóm và Bảng nhóm giữ tên quen của iPOS, chỉ dùng cho dòng Nguồn số liệu. Chọn "Mã lý do nghiệp vụ" ở ô này thì ô kia tự điền "Danh mục lý do nghiệp vụ", và ngược lại. Hai ô lưu chung một khoá `nhom`. Chưa chọn thì ô để trống, danh sách thả vẫn có dòng "Không nhóm" để bỏ chọn (T1123).
- Lưới nguồn số liệu ở khung dưới không có dòng nhóm tiêu đề (Tài khoản, Đối tượng, Chi phí công việc) phía trên tên cột (T1123).
- Dòng có nhóm thì báo cáo thay dòng đó bằng mỗi mã một dòng, in tên trong danh mục, ô mã số để trống. Bút toán không có mã gom vào một dòng mang tên chỉ tiêu, nằm cuối. Mục có mọi cột bằng 0 thì không in. Không tách ra mã nào thì in dòng gốc, giữ mã số.
- Tổng của chỉ tiêu không đổi khi tách. Dòng khác nhắc mã chỉ tiêu vẫn lấy tổng đó. Cột phép tính tính riêng cho từng dòng tách.
- Hộp Tạo báo cáo có hai lựa chọn: Báo cáo trống (chưa có chỉ tiêu, chưa có cột) và Báo cáo mẫu. Báo cáo mẫu chép từ báo cáo tài chính công ty đang dùng hoặc báo cáo tự tạo. Bỏ hai mẫu gợi ý (T1118).
- Bỏ nút "Kiểm tra". Bấm Lưu vẫn kiểm: có lỗi nặng thì mở hộp lỗi, không lưu.

## QD144. Mục Công thức báo cáo chỉ dành cho kỹ thuật IACC (24/12/2026)

Trum chốt 24/12/2026 (T1124). Thay ý "người dùng gói Pro tự cấu hình" của QD134.

- Khách không được vào mục Công thức báo cáo, kể cả quản trị của khách. Kỹ thuật IACC khai công thức cho từng công ty, khách chỉ xem báo cáo đã khai.
- Trên accdev, máy chủ phải chặn các API sửa công thức, không chỉ ẩn menu. Màn phân quyền của khách không liệt kê quyền này.
- Bản mẫu iaccdemo chưa chặn: mở gói Pro là vào được, để dev và kỹ thuật bấm thử.
- Tài liệu cho dev ở `docs/thiet-ke/cong-thuc-bao-cao/cho-dev/README.md`. `THIET-KE.md` là bản thiết kế đầu, nhiều chỗ đã cũ.

## QD145. Phân hệ Tài sản cố định làm lại

Trum chốt 25/12/2026, việc T1126 đến T1132. Số QD144 để cho T1124.

- Chỉ gói Pro có phân hệ TSCĐ. Thẻ phân bổ 8.1.1 ở gói Pro bỏ loại Tài sản cố định, Standard và Plus giữ nguyên.
- 6 tab theo thứ tự: Quy trình, Danh sách TSCĐ, Tăng, giảm TSCĐ, Tính khấu hao, Danh mục loại TSCĐ, Báo cáo.
- Thẻ mở toàn màn hình. Đánh giá lại, điều chuyển, ngừng khấu hao, thanh lý lập ngay trong thẻ. Tab Tăng, giảm TSCĐ chỉ để tra và in.
- Thẻ thiếu thông tin vẫn lưu được, tính khấu hao thì báo thẻ đó. Thẻ đã khấu hao thì khoá các ô ảnh hưởng số tiền, muốn xoá thẻ phải xoá hết khấu hao trước.
- Khấu hao đường thẳng, tính theo ngày. Ngày tính khấu hao của thẻ mới không trước tháng mới nhất đã tính của cửa hàng; thẻ dùng từ trước thì nhập Hao mòn đầu và số tháng còn lại.
- Tính lần lượt từng tháng, mỗi cửa hàng một chứng từ số `KH2610-0001`, nằm ở Chứng từ khác và chỉ xem. Xoá từ tháng mới nhất về trước. Thẻ có phiếu ở tháng sau thì phải huỷ phiếu đó mới xoá được khấu hao.
- Tháng đã khoá sổ của cửa hàng nào thì cửa hàng đó không tính, không xoá khấu hao, không lập, không huỷ phiếu biến động.
- Ghi tăng, điều chuyển, ngừng khấu hao, đánh giá lại không hạch toán. Thanh lý hạch toán ngay trên phiếu: Nợ TK hao mòn, Nợ 811, Có TK nguyên giá.
- Báo cáo TSCĐ lấy số theo tháng đã tính. Tháng chưa tính thì báo cáo ghi rõ là chưa tính.
- "Khoản mục chi phí" trong phân hệ này đổi thành "Lý do nghiệp vụ".
- Điện thoại xem danh sách, thẻ, báo cáo và chạy Tính khấu hao, không lập phiếu biến động, không nhập Excel.
- Trum chốt 28/12/2026 (T1192, T1193): thẻ trên web có 3 tab Quá trình sử dụng, Lịch khấu hao, Lịch sử. Số phiếu ghi tăng nằm đầu cột 2 của Thông tin chung, chỉ đọc; bảng Quá trình sử dụng vẫn giữ cột Số phiếu.
- Tab Lịch sử ghi từng ô đổi (cũ → mới), lập và huỷ biến động, tính và xoá khấu hao tháng. Dòng khấu hao của từng thẻ không lên Nhật ký hệ thống, ở đó mỗi cửa hàng một dòng.

## QD146. Gói Standard đồng bộ mua hàng, kiểm kê từ IVT

Trum chốt 25/12/2026, việc T1134. Thay ý "không tải mua hàng từ iPOS Inventory" của T64 và ý "phiếu thu chi FABi không xoá được" của T283.

- Gói Standard có nút Đồng bộ IVT ở danh sách Mua hàng và danh sách Kiểm kê. Plus, Pro giữ màn Đặt lịch, không có nút này. (Plus, Pro: thay bằng QD165)
- Phiếu nhập mua IVT thành phiếu Mua hàng, chưa thanh toán. Không lấy phiếu thanh toán công nợ của IVT (Trum bỏ ngày 25/12/2026, T1136): phiếu chi về Accounting không đánh dấu được phiếu nhập mua nào đã trả.
- Phiếu kiểm kê IVT lấy cột tồn thực tế thành phiếu Kiểm kê. Accounting tự sinh phiếu xuất điều chỉnh khi thiếu, nhập điều chỉnh khi thừa.
- Nhà cung cấp, hàng hoá chưa có thì Accounting tạo theo mã IVT.
- Phiếu đồng bộ về chỉ xoá được, không sửa được: phiếu IVT ở gói Standard, phiếu thu chi FABi ở cả 3 gói. Phiếu đã ghi sổ hoặc thuộc kỳ đã khoá sổ vẫn theo luật chung, không xoá.
- Xoá rồi thì hệ thống không tự lấy lại. Người dùng bấm đồng bộ, tích "Đồng bộ lại phiếu đã có" thì phiếu về lại, giữ số cũ.
- Lý do duy nhất làm phiếu IVT chưa vào sổ là kỳ đã khoá sổ. Mở khoá sổ rồi bấm Đồng bộ lại.

## QD147. Ẩn hai màn đối soát

Trum chốt 25/12/2026, việc T1140. Thay ý "gói Plus có Đối soát với POS" của T721.

- Đối soát bán hàng với POS 3.2.2 và Đối soát tự động giữa các hệ thống 11.7 ẩn ở cả 3 gói, cả máy tính và điện thoại.
- Bàn làm việc bỏ ô Đối soát, dòng việc "dòng lệch đối soát", bước "Đối soát doanh thu với sổ".
- Tổng quan và màn Cảnh báo bỏ dòng "Doanh thu lệch hoá đơn", vì không còn màn để xử lý.
- Mở lại 3.2.2: thêm mã vào `MO_IFASTER` trong `src/modules/bao-cao/danh-sach.ts`. Mở lại 11.7: bỏ `goi: []` trong `src/modules/tien-ich/index.ts`.

## QD148. Gói thuê bao bán theo cửa hàng (25/12/2026)

Người dùng dinhlanphuongipacc duyệt bản đề xuất ngày 25/12/2026. Thay phần màn Gói thuê bao của QD44.

- Một MST một gói. Bán theo cửa hàng, mỗi cửa hàng một hạn, chỉ theo năm, không đồng hạn, không ân hạn. Nhắc trước 30 ngày.
- Giá mỗi cửa hàng mỗi năm: Plus 2.400.000 đ (chuỗi 1.800.000 đ), Pro 4.200.000 đ (chuỗi 3.000.000 đ). Giá chuỗi khi cửa hàng còn hạn cộng cửa hàng mua trong đơn từ 3, áp cả đơn.
- Thẻ gói hiện đơn giá theo tháng (giá năm chia 12); đơn hàng vẫn mua và tính theo năm.
- Đơn hàng tách mỗi cửa hàng một dòng (loại thuê bao, gói, thời hạn) để đồng bộ sang Hermes theo cửa hàng. Đổi gói ghi loại Mua mới. Dòng phí triển khai, hỗ trợ giữ tên phí; khi đồng bộ gắn vào cửa hàng đầu tiên trong đơn.
- Đơn có Số hợp đồng (tự sinh, sửa được thành số hợp đồng đã có) và ô tích Lấy hợp đồng giấy.
- Triển khai ban đầu 1.500.000 đ một ngày, bắt buộc ở lần mua đầu. Buổi thêm, phí hỗ trợ thêm 1.000.000 đ một buổi. Đơn chỉ mua phí hỗ trợ không có mã giảm giá.
- Mã giảm giá tách riêng thuê bao và phí triển khai. Mã triển khai chỉ có ở lần mua đầu.
- Trong danh sách cửa hàng của đơn vị, tích cửa hàng là Mua hàng hoặc Gia hạn.
- Ô thông tin đơn vị có nút Thay đổi gói dịch vụ, Mua thêm cửa hàng (Plus, Pro) hoặc Thêm cửa hàng (Standard), Mua phí hỗ trợ thêm. Thêm cửa hàng mở danh sách cửa hàng chưa thuộc MST nào.
- Mã số thuế ở thông tin xuất hoá đơn: 10 số, 12 số, hoặc 10 số, dấu - và 3 số. Sai dạng thì báo ngay, không cho thanh toán.
- Đang ở Standard, Plus: nút Trải nghiệm gói chỉ liệt kê gói cao hơn gói đang dùng; đang dùng Pro thì ẩn nút. Đang trải nghiệm thì thanh trên có nút Quay về gói đang dùng; màn Gói thuê bao vẫn theo gói thật.
- Đơn thuê bao bắt buộc người liên hệ mua hàng (tên, số điện thoại 10 số, CCCD 12 số) và tích Đồng ý chia sẻ dữ liệu cá nhân mới bấm được Thanh toán. Hoá đơn mặc định Có lấy hoá đơn; chọn Không lấy hoá đơn thì mã số thuế, tên đơn vị, địa chỉ, email để trống, không bắt thông tin xuất hoá đơn.
- Thuê bao bán 1 năm (mặc định), 2 năm hoặc 3 năm. Mua 2 năm trả đủ 2 năm, được tặng 2 tháng sử dụng. Mua 3 năm trả đủ 3 năm, được tặng 6 tháng sử dụng (dinhlanphuongipacc yêu cầu, T1164).
- Plus, Pro dùng thử 15 ngày (thay 30 ngày chốt ở T158). Từ 3 cửa hàng gọi là ưu đãi đơn vị, không gọi giá chuỗi.
- Thêm cửa hàng ở màn Gói thuê bao, Danh mục cửa hàng không còn nút đồng bộ ở mọi gói (QD155).
- Mua phí hỗ trợ thêm cùng bố cục với đơn mua phần mềm: người liên hệ mua hàng (tên, số điện thoại, CCCD) và hoá đơn ở cột phải; chưa điền đủ ô bắt buộc hoặc chưa tích Đồng ý chia sẻ dữ liệu cá nhân thì nút Tiếp tục, Thanh toán mờ. Ô bắt buộc có dấu *; số điện thoại 10 số, bắt đầu bằng 0.
- Cửa hàng còn hạn gói cũ: hỏi trước khi mua. Khác gói thì quy đổi theo giá sang gói của đơn vị, cùng gói thì cộng tiếp ngày còn lại.
- Đơn vị Standard thêm được miễn phí cửa hàng không còn hạn (dinhlanphuongipacc xác nhận 28/12/2026, QD155).
- Đổi Plus, Pro: cảnh báo, chọn gói, xác nhận, rồi mua thuê bao gói mới cho mọi cửa hàng còn hạn. Ngày còn lại quy đổi theo giá, hạn mới bằng ngày quy đổi cộng 1 năm.
- Về Standard được, mất số ngày còn lại, không hoàn tiền.
- Đơn hàng có thông tin xuất hoá đơn điện tử, điền sẵn theo đơn vị và người đang mua, sửa được.
- Tên hiển thị ở màn này: iPOS Accounting Standard, Plus, Pro.
- Gói thuê bao hiện ở mọi gói, cả Standard: tab Hệ thống, menu tài khoản, điện thoại. Thay phần ẩn ở Standard của T472.

Chưa chốt: đơn chờ thanh toán giữ 24 giờ; phí triển khai có chịu thuế không.

## QD149. Trải nghiệm và dùng thử gói (26/12/2026)

- Người dùng chốt trong phiên của dinhlanphuongipacc (T1146). Nút mua ghi "Nâng cấp Plus" hoặc "Nâng cấp Pro".
- Trải nghiệm chỉ để xem. Màn mà gói đang dùng thật không có thì hiện chữ "Số liệu mẫu" lớn, xám nhạt, chìm giữa màn, và không lưu được.
- Tính năng mới của gói đang trải nghiệm gắn nhãn Plus, Pro.
- Trang chủ có dải: Đang trải nghiệm gói, Đang dùng thử gói (còn N ngày), Đã hết hạn dùng thử gói.
- Dùng thử 15 ngày làm trên số liệu thật, mỗi mã số thuế thử một lần, tính chung Plus và Pro, web và điện thoại như nhau (QD155).
- Trong hạn dùng thử vẫn giữ nhãn Plus, Pro (người dùng chốt), không có chữ Số liệu mẫu.
- Người dùng dinhlanphuongipacc chốt (T1164): đang trải nghiệm gói cao hơn, bấm Nâng cấp thì hỏi xác nhận trước, đồng ý mới ra đơn hàng. Chỉ còn một gói cao hơn thì nút Trải nghiệm vào thẳng gói đó.
- Người dùng dinhlanphuongipacc chốt cho điện thoại (T1167, 27/12/2026). Luật dùng thử một lần nay áp cả web (QD155):
  - Vào gói khác luôn là trải nghiệm trước. Mỗi mã số thuế dùng thử một lần, tính chung Plus và Pro. Hết lượt thì banner chỉ còn nút Nâng cấp và nút quay về.
  - Nhãn gói cạnh logo ghi gói đang dùng thật khi trải nghiệm hoặc hết hạn dùng thử. Còn hạn dùng thử thì ghi gói dùng thử. Hàm `goiNhanApp` trong `session.tsx`.
  - Nút Nâng cấp màu xanh đậm. Banner dùng thử còn từ 7 ngày trở xuống nền cam, hết hạn nền đỏ, nút vẫn xanh đậm (T1168, thay nền vàng nút cam của T1167).
  - Màn Gói thuê bao hiện 3 thẻ cửa hàng, còn lại sau nút Xem tất cả.
  - Tiêu đề phần ba gói: "Chọn gói phù hợp với bạn".
- Người dùng dinhlanphuongipacc chốt (T1169, 27/12/2026), cả web và điện thoại: hạn dùng thử chung cho cả MST, không có hạn dùng thử riêng từng cửa hàng. Cửa hàng chỉ có hạn thuê bao đã mua, dùng khi gia hạn. Cảnh báo trên điện thoại là banner chung cho cả đơn vị.

## QD150. Menu phụ ở thanh bên hiện đúng các tab của phân hệ (26/12/2026)

- Trum chốt 26/12/2026 (T1149), thay việc tắt menu phụ ngày 14/10/2026 (T227).
- Rê chuột vào phân hệ thì hiện đủ tab như thanh trên, gồm cả tab đang dồn trong "Khác", theo đúng thứ tự và nhãn gói.
- Hai nơi đọc chung hàm `tabThanh` trong `src/app/ModuleTabs.tsx`. Thêm, ẩn tab ở `index.ts` của phân hệ là menu phụ đổi theo, không khai báo riêng.
- Bỏ hai cột Nghiệp vụ, Tiện ích khai tay. `FLYOUT_CONFIG` chỉ còn phần Danh mục cho màn Khác trên điện thoại.
- Phân hệ có dưới 2 tab thì không hiện menu phụ, vd Báo cáo.

## QD151. Dải gia hạn ở Trang chủ (26/12/2026)

- Người dùng dinhlanphuongipacc yêu cầu (T1153). Gói đang dùng thật là Plus, Pro và có cửa hàng đã mua còn 30 ngày trở xuống hoặc đã hết hạn thì Trang chủ có dải cảnh báo, kiểu như dải dùng thử, nút Gia hạn ngay.
- Bấm Gia hạn ngay mở danh sách cửa hàng ở màn Gói thuê bao, tích sẵn các cửa hàng tới hạn, người dùng bỏ hoặc thêm tích (agent đề xuất).
- Người dùng yêu cầu: màn Gói thuê bao cũng cảnh báo, kể thêm cửa hàng sắp hết hạn dùng thử, chỉ bằng một dòng chữ, không nút.

## QD152. Mã số thuế chỉ để khuyên gói, không khoá gói (26/12/2026)

- Người dùng dinhlanphuongipacc chốt (T1148): mã số thuế, loại hình đơn vị chỉ là căn cứ gắn nhãn Khuyên dùng, không khoá gói nào.
- Hộ kinh doanh vẫn mua được Pro. Mua xong khách tự đổi Thông tin đơn vị.

## QD153. Nâng cấp gói là mua cho cả đơn vị (26/12/2026)

- Trum chốt 26/12/2026 (T1157, T1158). Lên gói cao hơn thì đơn tính mọi cửa hàng của đơn vị. Cửa hàng hết hạn cũng tính tiền, không bỏ ra được.
- Đơn vị đang dùng Standard hoặc đang dùng thử mà mua gói thì cũng mua cho cả đơn vị.
- Điện thoại mua gói qua đơn hàng như web. Không còn nút đổi gói mà không trả tiền.
- Đã mua gói rồi thì mua thêm, gia hạn cùng gói vẫn tích từng cửa hàng.
- Pro xuống Plus giữ như cũ: chỉ tính cửa hàng còn hạn, quy đổi số ngày còn lại.
- Đơn vị chưa trả tiền lần nào mà thêm cửa hàng mới rồi mua: đơn gồm cả cửa hàng cũ lẫn mới (agent đề xuất, đã báo Trum).

## QD154. Giá vốn hàng bán POS hạch toán ở Xuất kho bán hàng (26/12/2026)

- Trum chốt 26/12/2026 (T1161): chứng từ Bán hàng POS chỉ ghi doanh thu và thuế. Giá vốn (Nợ 632, Có 156 hoặc 152) ghi ở phiếu Xuất kho bán hàng.
- Gói Plus, Pro: hàng theo dõi tồn kho của đơn POS (nước suối, bia) cũng vào phiếu Xuất kho bán hàng, cùng món có công thức chế biến.
- Tháng chưa tính giá vốn thì phiếu ghi giá vốn 0, rê chuột vào ô Giá vốn thấy lý do, không lấy giá bán thay (agent đề xuất, đã làm).
- Chứng từ Bán hàng lập tay giữ như cũ: hàng theo dõi tồn kho ghi giá vốn ngay ở chứng từ.

## QD155. Thêm cửa hàng và dùng thử gói (28/12/2026)

- dinhlanphuongipacc chốt 28/12/2026, Trum giao làm (T1171).
- Danh mục cửa hàng bỏ nút đồng bộ cửa hàng từ FABi ở mọi gói, cả web và điện thoại. Thêm cửa hàng ở màn Gói thuê bao.
- Đơn vị gói Standard thêm cửa hàng miễn phí, không lập đơn. Đơn vị gói Plus, Pro phải mua gói cho cửa hàng, chưa mua thì cửa hàng không có trong danh sách.
- Trang Quản lý đơn vị theo cùng luật: gán, chuyển, thêm cửa hàng vào đơn vị Plus, Pro thì mở màn mua gói. Mua xong cửa hàng mới vào đơn vị, bỏ ngang thì cửa hàng ở nguyên chỗ cũ.
- Mua gói khi đang dùng thử: hạn tính từ ngày mua, không cộng ngày dùng thử còn lại.
- Mỗi mã số thuế dùng thử một lần, tính chung Plus và Pro. Xem gói khác hoặc quay về gói cũ thì ngày dùng thử vẫn tính tiếp.
- Riêng bản demo: tải lại trang (F5) thì xoá lượt dùng thử để thử lại được (Trum chốt). Bản thật không làm vậy.

## QD156. Điện thoại gói Pro giống gói Plus, thêm tab Hạch toán (28/12/2026)

- dinhlanphuongipacc chốt 28/12/2026 (T1172). Chỉ áp dụng cho điện thoại, web giữ nguyên.
- Menu và giao diện chứng từ gói Pro lấy gói Plus làm chuẩn. Bán hàng POS không có tab Hoá đơn bán hàng, Bán nội bộ; Bán nội bộ là menu riêng của gói Pro. Mua hàng không có tab Chi phí mua hàng. Chi phí chờ phân bổ không có tab Tăng, giảm CCDC và Kiểm kê CCDC.
- Hoá đơn bán hàng, Chi phí mua hàng, Tăng, giảm CCDC, Kiểm kê CCDC không có lối vào trên điện thoại gói Pro, chỉ dùng trên web. dinhlanphuongipacc chốt để ẩn như gói Plus.
- Gói Pro giữ ba menu riêng: Kê khai mua vào, Danh sách TSCĐ, Xuất sản xuất. Kê khai thuế vẫn chỉ có ở gói Plus.
- Chứng từ gói Pro có tab Hạch toán như Mua hàng. Bút toán của dòng hàng nào thì ghi tên hàng hoá đó, kể cả dòng thuế.
- Thu chi (Tiền mặt, Ngân hàng, Chuyển quỹ) không có tab Hạch toán. TK Nợ, TK Có nằm ở Chi tiết và màn lập phiếu, có tab Đính kèm.
- Kiểm kê có tab Hạch toán: hàng thiếu Nợ 1381, Có tài khoản kho; hàng thừa Nợ tài khoản kho, Có 3381. Tài khoản do agent lấy từ cấu hình phiếu điều chỉnh.
- Phiếu Xuất, Nhập điều chỉnh sinh từ kiểm kê không có tab Hạch toán, để không ghi hai lần (agent đề xuất, đã làm).
- Gói Pro chỉ hiện VAT, không hiện Giảm thuế GTGT. Hạn thanh toán bỏ khỏi giao diện, dữ liệu đã lưu vẫn giữ.
- Gói Pro giữ trạng thái, bộ lọc và nút Ghi sổ theo QD81. dinhlanphuongipacc nói gói Plus cũng có trạng thái này, trái với QD81: chờ Trum chốt, chưa sửa gói Plus.

## QD157. Chia sẻ hoá đơn điện tử trên điện thoại (28/12/2026)

- dinhlanphuongipacc yêu cầu, Trum duyệt mẫu 28/12/2026 (T1175).
- Bấm Chia sẻ ở màn xem hoá đơn thì hiện tấm có ba phần: Gửi cho (tên người nhận), Ứng dụng (Zalo, Messenger, Telegram, WhatsApp, Email), Lưu file PDF.
- Bấm một tên thì sang danh sách của ứng dụng người đó dùng, tên đã tích sẵn. Bấm một ứng dụng thì chưa tích ai, phải chọn người mới gửi được.
- Bản demo dùng tên người giả và không gửi thật. Lưu file PDF thì tải file thật.
- Bản app thật: app không đọc được danh bạ Zalo, Messenger. Dev gọi bảng chia sẻ có sẵn của iPhone, Android kèm file PDF, máy tự gợi ý tên người và ứng dụng.
- Web giữ hộp chia sẻ riêng (T874). Trum chốt 30/12/2026: bỏ tab Liên kết, còn Ứng dụng chat và Email (T1209).

## QD158. Thứ tự nhóm ở màn Báo cáo (28/12/2026)

- dinhlanphuongipacc chốt 28/12/2026 (T1189).
- Nhóm Sổ chi tiết đứng ngay trên nhóm Tổng hợp, hiện có Sổ cái, Bảng tổng hợp chữ T tài khoản (T1198).
- Nhóm theo thông tư (Báo cáo tài chính ở TT99, TT133; Sổ sách kế toán ở TT58, TT152) đứng ngay dưới nhóm Tổng hợp, ở mọi thông tư. Trước đây nhóm này đứng đầu danh sách (T171).

## QD159. Trang chủ điện thoại và thanh dưới gọn theo IVT Pro (29/12/2026)

- Trum duyệt mẫu 28/12/2026 (T1187). Mẫu chuẩn: `docs/thiet-ke/T1187-trang-chu-dien-thoai.html`.
- Thanh dưới là kính mờ, tab đang chọn là viên kính trong. Quyết định này thay nền trắng đặc trước đây.
- Chiều cao thanh dưới và khoảng cách đáy lấy từ biến `--m-thanh-duoi` (66px), `--m-thanh-duoi-day` (14px). Màn mới cần chừa chỗ cho thanh dưới thì dùng hai biến này, không gõ số.
- Tên cửa hàng ở ô chọn chỉ hiện 1 dòng, dài quá thì ba chấm.
- Biểu tượng Thao tác nhanh để trần 32px ở cả 3 gói, không ô nền.
- Trang chủ Standard trên điện thoại không còn dải nhắc tháng chưa khoá sổ. Web giữ.
- Hai dải hết hạn, trải nghiệm luôn hiện, không có nút đóng.

## QD160. Khoá sổ gói Pro theo tháng, MST, phân hệ

Trum chốt 29/12/2026 (T478). Standard, Plus giữ cách khoá theo cửa hàng như cũ.

- Màn nằm ở Hệ thống › Cài đặt › Khoá sổ, cùng chỗ với Standard, Plus.
- Người dùng cấu hình cách khoá, chỉ chọn được một trong ba: theo cửa hàng, theo MST, theo phân hệ. Chọn theo phân hệ thì chọn tiếp phạm vi: từng cửa hàng hoặc toàn bộ MST.
- Đơn vị chưa cấu hình thì khoá theo cửa hàng. Đổi cách khoá thì tháng đã khoá giữ nguyên, không tự mở, không tự khoá thêm.
- Bố cục giữ như màn Khoá sổ Standard: bảng các tháng, chip trạng thái, khoá và mở khoá hàng loạt. Pro thêm nút Đổi cách khoá, ô chọn Phân hệ, và tên cách khoá đang dùng cạnh tiêu đề (người chỉ có quyền xem cũng thấy). Mẫu: `docs/thiet-ke/T478-khoa-so-pro.html`.
- Khoá theo phân hệ: Tổng hợp khoá sau cùng, khi các phân hệ khác của tháng đó đã khoá. Các phân hệ còn lại khoá theo thứ tự nào cũng được.
- Phiếu dính hai phân hệ: một bên đã khoá thì không cho lưu, sửa, xoá.
- Phiếu ghi ngày thuộc tháng đã khoá thì không lưu được, cả phiếu thu, chi sinh từ nút Thanh toán ngay, Thu tiền ngay. Tháng Tổng hợp đã khoá thì không chạy lại, không xoá kết chuyển. Tháng Kho đã khoá thì không tính lại giá vốn.
- Phân quyền chỉ có hai mức: được xem màn Khoá sổ, được thực hiện. Không chia quyền theo phân hệ.

## QD161. Công thức B01, B03 và 9 câu hỏi của dev (29/12/2026)

Trum chốt 29/12/2026. Code sửa theo quyết định này ở T1200 (30/12/2026).

**B01**

- Không bù trừ giữa các tài khoản, các đối tượng: dư Nợ vào tài sản, dư Có vào nguồn vốn. 1388 và 3388 cũng vậy.
- TT99, thêm dòng cho tài khoản còn thiếu: 332 vào 313; 1383 dư Nợ vào 163; 21511 vào 232; 215121 vào 234; 215122 vào 235 (số âm); 2152 vào 151 ngắn hạn, 236 dài hạn; 2153 vào 152 ngắn hạn, 237 dài hạn; 2295 vào 153 ngắn hạn, 238 dài hạn (số âm).
- Số dư ngược chiều, ghi theo thứ tự mã TT99 / mã TT133: 334 dư Nợ 135 / 134; 3381 tới 3387 dư Nợ 135 / 134; 141 dư Có 320 / 315; 1368 dư Có 317 / 315; 3368 dư Nợ 133 / 134; 341 dư Nợ 135 / 134. Thông tư không ghi rõ 141 dư Có, 1368 dư Có, 3368 dư Nợ, 341 dư Nợ: bốn khoản này xếp theo tính chất công nợ.
- 341 dư Nợ thì cảnh báo khi lập báo cáo. Mã vay (321, 339 của TT99, 316 của TT133) chỉ lấy số dư Có theo từng đối tượng.
- Mã 411 chỉ lấy 4111. Dữ liệu mẫu chuyển vốn góp từ 411 sang 4111 cùng lúc.

**B03 trực tiếp, cả hai chế độ**

- Mã 02: thêm chi 1331, chi 242 (tiền thuê nhà trả trước), chi 641, 642, 627. Bỏ tiền trả người bán tài sản cố định, nhà thầu xây dựng (331), khoản này sang mã 21.
- Mã 06: thêm thu 711, trừ tiền thanh lý tài sản cố định. Bỏ 128, chỉ giữ ở mã 24.
- Mã 07: thêm chi 131, 1381, 141, 336. Thuế, phí, lệ phí ở mã này: TT99 lấy 6425, TT133 hạch toán qua 3339. Giữ 621, 622, 632 ở mã 07.
- Mã 21: thêm chi 1332, chi 213 (TT99). Tiền thuê đất trả một lần ở 242 giữ tại đây (TT99).
- Mã 22 = tiền thu thanh lý tài sản cố định (711, 131) - tiền chi thanh lý (811). Thêm lý do thu, chi "Thanh lý tài sản cố định" và lý do chi "Mua sắm tài sản cố định" để tách.
- TT99: mã 34 lấy 3411 và 343, mã 35 lấy 3412.

**B03 gián tiếp TT133:** mã 09 = 01 + 02, dù TT133 ghi mã 09 = 10 đến 18. Mã 20 không đổi. Vẫn in dòng 40 và 50.

**Phần khác**

- Tắt "Đồng bộ tiền bán hàng" thì chỉ ngừng tạo phiếu thu, đơn vẫn ghi doanh thu, trừ kho, xuất hoá đơn. Đơn khách lẻ ghi công nợ vào đối tượng "Khách lẻ", không báo quá hạn. Kế toán lập phiếu thu gộp theo ngày.
- Sổ tài khoản (2.2.2) theo mẫu S38-DN (TT99), S19-DNN (TT133). Chi tiết chi phí trả trước (8.2.1) dùng mẫu nội bộ, còn lại = giá trị ban đầu - đã phân bổ đầu kỳ - phân bổ trong kỳ. Tổng hợp chi phí phát sinh (9.2.1) giữ bản T1197.
- Báo cáo 5.2.5: thực tế xuất = tồn đầu + nhập - xuất ngoài bán hàng - tồn kiểm kê cuối kỳ. Không tính phiếu điều chỉnh sinh từ kiểm kê. Kho chưa kiểm kê thì ghi "Chưa kiểm kê".
- Hoá đơn của phiếu xuất kho: Xuất huỷ không có; Xuất khác có; Xuất điều chuyển dùng phiếu xuất kho kiêm vận chuyển nội bộ (mẫu 6). Điện thoại đợt này chưa làm công tắc. Cửa hàng không nối FABi không được xuất (QD141).
- Trang chủ Pro: thẻ Cơ cấu chi phí mở 9.2.1; thẻ Kết quả kinh doanh theo cửa hàng mở 10.2.3, lọc sẵn cửa hàng đang xem.
- Thẻ Cơ cấu chi phí chia theo Lý do nghiệp vụ, không theo Mục chi phí. Bảng chia nhóm ở QD162.
- Tab Bàn làm việc ẩn "chứng từ chờ duyệt" và "hoá đơn đầu vào chờ hạch toán" tới khi làm 11.4, 11.5.
- Xoá nút "Chốt theo tồn hệ thống" khỏi hộp Khoá sổ trên web và điện thoại (QD118).

## QD162. Lý do nghiệp vụ thay Mục chi phí, hoá đơn phiếu kho, tài khoản mặc định (29/12/2026)

Trum chốt 29/12/2026, theo 27 câu hỏi của anh Quý và phần kế toán đã trả lời. Phần lý do nghiệp vụ, tài khoản mặc định của lý do đã làm ở T1199. Phần còn lại ở T1201, T1202.

**Lý do nghiệp vụ thay Mục chi phí**

- Danh mục 1.6 (Mục chi phí) giữ ẩn như T970. Mọi báo cáo đang lọc hoặc chia theo mục chi phí đổi sang Lý do nghiệp vụ (1.16), gồm cột chia khoản mục của 9.2.1 (`src/modules/gia-thanh/so-chi-phi.ts`) và bộ lọc ở `src/modules/bao-cao/danh-sach.ts`.
- Thẻ Cơ cấu chi phí chỉ cộng số ghi vào tài khoản chi phí, không gồm giá vốn. Chia nhóm theo lý do:
  - Nhân sự: CHI27 lương, CHI22 bảo hiểm, CHI04 đồng phục; bút toán không có lý do thì lấy đối ứng Có 334, 338.
  - Mặt bằng: CHI14 thuê nhà.
  - Điện, nước, gas: CHI24, CHI31, thêm lý do "Thanh toán tiền gas".
  - Phí app: thêm lý do "Phí app giao đồ ăn".
  - Marketing: CHI13.
  - Khấu hao: đối ứng Có 214.
  - Khác: phần còn lại.
- Chi phí phân bổ từ 242 lấy lý do trên thẻ phân bổ. Các lý do chi phí ở trên dùng được cho hoá đơn mua dịch vụ.

**Hoá đơn phiếu kho**

- Xuất khác: mặc định giá bán của hàng cùng loại, thuế suất của hàng; không có giá bán thì lấy giá vốn. Sửa được giá, thuế suất, tiền thuế. Để 0đ khi là khuyến mại.
- Xuất điều chuyển: mẫu số 6, ký hiệu loại N, tiền là giá vốn. Chưa tính giá thì lấy giá vốn gần nhất, chưa từng có giá thì ghi 0, không chặn phiếu. Xuất bán nội bộ xuất hoá đơn như bán hàng.

**Báo cáo**

- Cột "Năm trước" đổi tên thành "Kỳ trước": xem tháng lấy tháng trước, quý lấy quý trước, năm lấy năm trước (cùng ý QD140).
- Bán nội bộ cùng mã số thuế: báo cáo cả công ty bỏ doanh thu, giá vốn nội bộ, bù trừ 1368 với 3368, trừ lãi nội bộ của hàng chưa bán khỏi tồn kho và lợi nhuận. Báo cáo từng cửa hàng giữ nguyên.
- 12 mẫu công thức giữ nguyên, trừ các chỗ sửa ở QD161.

**Hạch toán**

- Giảm giá trên hoá đơn (TT99): Có 5111 đủ giá, Nợ 5211 phần giảm.
- Nộp GTGT trực tiếp: cuối kỳ Nợ 5111 / Có 33311; thuế mua cộng vào giá nhập, không dùng 133. Hoá đơn mua không đủ điều kiện khấu trừ cũng cộng thuế vào giá nhập.
- Xuất kho bán hàng: hàng chuyên bán lấy tài khoản giá vốn hàng bán; hàng chế biến lấy tài khoản chi phí của lý do "Xuất kho bán hàng".
- Tài khoản mặc định nằm ở danh mục Lý do nghiệp vụ, sửa được trong danh mục và trên phiếu. Trum chốt bảng TT99 / TT133 ngày 29/12/2026 (T1199, `TK_LY_DO`, `TK_LY_DO_TT99` trong `src/data/mock.ts`):
  - Phí ngân hàng 6427 / 6422. Bán phế liệu 5118. Xuất huỷ 632. Đầu tư mở rộng 2412. Thanh lý tài sản cố định 811.
  - Chi phí tại cửa hàng theo TT133 đều vào 6421. TT99 chia ba: 6413 cho công cụ dụng cụ, đồng phục; 6417 cho thuê nhà, điện, nước, gas, điện thoại, internet, vận chuyển, giặt là, in ấn, sửa chữa, quảng cáo, an ninh, phí app, tư vấn setup, chi phí chờ phân bổ; 6418 cho đồ thắp hương, công tác phí, tiếp khách, chi phí khác.
  - Mua tài sản cố định 2112 / 2111: lý do CHI17 đổi tên thành "Mua sắm tài sản cố định", không tính là chi phí.
  - Lý do "Chi phí khấu hao tài sản cố định" 6424 / 6422 chỉ dùng cho Chứng từ khác và bút toán khấu hao.
  - Lương 3341 / 334, trả nợ và trả tiền vay 3411, cho vay 1283 / 1288. Bản Pro chỉ nhận tài khoản chi tiết (QD119).
- Thẻ Cơ cấu chi phí ở Trang chủ gói Pro lấy số từ sổ cái (641 và 642), bấm vào mở 9.2.1 lọc sẵn 641, 642. Gói Plus giữ thẻ cũ.
- TK 171 để lưỡng tính. 141, 1368, 3368 theo dõi theo đối tượng; 621, 622, 627 theo công việc và thành phẩm.

## QD163. Sáu câu hỏi tiếp của anh Quý: thuế xuất khác, B01, B03, bộ tài khoản TT99 (30/12/2026)

Trum chốt 30/12/2026. Bộ tài khoản làm ở T1204, công thức B01, B03 làm ở T1200, thuế xuất khác làm ở T1202.

- Xuất khác có thuế trên hoá đơn: Nợ tài khoản chi phí của phiếu / Có 33311, không ghi doanh thu.
- B01, hao mòn: TT99 mã 223 chỉ lấy 2141; TT133 mã 152 lấy 2141, 2142, 2143, mã 162 lấy 2147. Dữ liệu mẫu đang ghi hao mòn ở 214, phải chuyển sang 2141 cùng lúc.
- B01, số dư ngược chiều, ghi theo thứ tự mã TT99 / mã TT133: 1361 dư Có 335 / 317; 3361 dư Nợ 213 / 133. 1362, 1363 dư Có vào 317, 3362, 3363 dư Nợ vào 133 (TT133 không có bốn tài khoản này). 1386 dư Có vào 315 của TT133.
- B03 trực tiếp: 332 vào mã 36 (TT99). Mã 07 thêm chi 1388, 1368. Đối ứng chưa có dòng thì thu vào mã 06, chi vào mã 07, báo cáo liệt kê tài khoản bị dồn kèm số tiền. Không tính chuyển tiền giữa 111, 112, 113 và 413 (đã ở mã 61).
- B03 trực tiếp, cả TT99 và TT133: thuế 33311 của tiền bán hàng thu ngay vào mã 01 cùng tiền hàng, không để ở mã 06.
- B03 trực tiếp, các khoản không dồn vào 06, 07: chi Nợ 121 vào mã 02 (cả hai chế độ). TT99: chi Nợ 2151, 2288 vào mã 21; chi Nợ 2152, 2153 vào mã 02; thu Có 211, 212, 213, 2151, 217, 2288 vào mã 22. TT133: thu Có 211, 217 vào mã 22; 228 giữ ở mã 23, 24.
- B03 trực tiếp, theo lý do: thu thanh lý tài sản cố định thì cả thuế 33311 và Có 511 (bán bất động sản đầu tư) vào mã 22. Thêm lý do chi "Chi trả cổ tức, lợi nhuận", gợi ý 332 (TT99, mã 36), 3388 (TT133, mã 35).
- B01 TT99 thêm 4 ô gõ: vay phải trả trong 12 tháng tới, phần dài hạn của 2152, 2153, 2295. Lưu theo kỳ, không quá số dư (341 tính dư Có), số dư giảm dưới số đã gõ thì báo, kỳ khoá sổ thì khoá. Số đầu năm lấy số đã gõ cuối năm trước.
- Vay 341: mặc định vào 339. Kế toán nhập tay số phải trả trong 12 tháng tới, phần mềm chuyển số đó sang 321. 2152, 2153, 2295 mặc định ngắn hạn, nhập tay được phần dài hạn. Căn cứ của TT99 là thời hạn còn lại tính từ ngày lập báo cáo, mốc 12 tháng.
- Bộ tài khoản TT99 lấy theo Phụ lục II Thông tư 99/2025/TT-BTC. Tài khoản cấp 2 mình mở thêm (1111, 5111, 2112...) giữ nguyên.

## QD164. Quyền Thiết lập công thức báo cáo (30/12/2026)

Theo mục 8.1 bản thiết kế QD134 (T1058). Mức mặc định do agent đặt, Trum chưa chốt riêng:
- Quyền theo chức vụ, chỉ gói Pro, bật tắt ở Chức vụ và phân quyền, phân hệ Kế toán tổng hợp. Mặc định chỉ Kế toán trưởng có, cùng cách với quyền Khoá sổ (T478).
- Không có quyền vẫn mở xem được công thức, xem trước, lịch sử. Các nút lưu, thêm, xoá, khôi phục, cấu hình cột ẩn đi.
- Cấu hình cột của báo cáo tự tạo cần quyền này vì sửa vào mẫu chung của đơn vị. Cột tính ở báo cáo thường (QD135) không cần.

## QD165. Đồng bộ IVT ở phân hệ Kho gói Plus, Pro (30/12/2026)

Trum chốt 30/12/2026, việc T1211. Thay ý "Plus, Pro không có nút này" của QD146. Gói Standard giữ nguyên QD146.

- Nút Đồng bộ IVT nằm cạnh nút Hướng dẫn, một nút cho cả phân hệ Kho, kèm nhãn vàng đếm phiếu IVT chưa đồng bộ. Chỉ có trên máy tính.
- Hộp đồng bộ dùng chung giao diện với các hộp khác, thêm ô Loại chứng từ dạng bảng chọn hai cột. Mặc định tích hết.
- Pro có 14 loại. Plus có 10 loại, 4 loại sơ chế và sản xuất hiện mờ, gắn nhãn Pro.
- Gói Pro mở lại 4 tab Xuất sơ chế, Nhập sơ chế, Xuất sản xuất, Nhập sản phẩm.
- Xuất bán hàng của IVT là bán không bấm từ POS, khác Xuất bán POS. Mỗi phiếu về Accounting thành hai phiếu: Bán hàng (đã thu tiền mặt) và Xuất kho bán hàng. Xuất bán POS không có trong hộp.
- Điều chuyển của IVT luôn về Xuất điều chuyển và Nhập điều chuyển.
- Thanh toán công nợ thành phiếu chi, trừ vào Còn nợ của đúng phiếu mua cùng mã IVT. Quỹ tiền mặt về Chi tiền mặt, quỹ ngân hàng về Chi ngân hàng. Danh sách quỹ của IVT và Accounting giống nhau.
- Phiếu mua chưa về thì phiếu chi nằm ở bảng chờ, có ghi lý do. Phiếu thuộc kỳ đã khoá sổ cũng chờ.
- Phiếu đồng bộ chỉ xem và xoá. Phiếu đã xoá chỉ về lại khi tích "Đồng bộ lại phiếu đã có", giữ số cũ.
- Phiếu đồng bộ đã ghi sổ vẫn xoá được, khác phiếu lập tay. Phiếu còn chứng từ tham chiếu thì xoá chứng từ kia trước. Cặp Xuất, Nhập điều chuyển đã nhập kho theo luật chung, không xoá.
## QD164. Quyền Thiết lập công thức báo cáo (đang soạn)

## QD165. Dùng thử, mua gói, đơn chờ của Gói thuê bao (30/12/2026)

dinhlanphuongipacc chốt 30/12/2026 theo góp ý của anh Quý, chờ Trum xác nhận. Thay phần dùng thử, đổi gói, đơn hàng trong QD148, QD149, QD152, QD153, QD155, QD159. Đủ câu chốt H1 đến H16 ở `docs/ke-hoach-goi-thue-bao.md`. Đợt 1 làm ở T1211.

- Đơn vị mới luôn ở Standard. Mỗi MST dùng thử một lần, 15 ngày, Plus hoặc Pro, chỉ khi đang ở Standard. Trong thời gian thử, gói đó là gói thật của đơn vị.
- Ngày cuối dùng được hết ngày, hôm sau đơn vị tự về Standard. Dữ liệu được giữ, mua gói thì hiện lại.
- Mua đúng gói đang thử thì hạn mới cộng số ngày thử còn lại. Mua gói khác thì tính từ ngày mua.
- Gói đã mua hết hạn thì ở nguyên gói, chỉ xem. Muốn về Standard thì gọi 1900 4766.
- Hộ kinh doanh không mua, không thử Pro. Hộ đã có Pro từ trước vẫn gia hạn, mua thêm cửa hàng được. Khuyên dùng theo loại hình: hộ kinh doanh Plus, doanh nghiệp Pro.
- Mỗi đơn vị một đơn chờ, tính cả đơn phí hỗ trợ thêm, giữ tới khi khách huỷ. Có đơn chờ thì khoá mọi nút mua, thử, đổi gói.
- Gói chưa mở bán (`GOI_MO` trong `src/app/plan.ts`): đơn vị ở Standard thấy nhãn Sắp ra mắt, khoá nút mua và Dùng thử. Hiện chỉ Pro chưa mở bán, Plus mua và dùng thử được. Gói đơn vị đã dùng thử thì không gắn nhãn này, vẫn mua được.
- Mua lại sau khi đã về Standard thì không bắt buộc phí triển khai ban đầu.

## QD166. Giá ưu đãi thuê bao từ cửa hàng thứ 4 (30/12/2026)

dinhlanphuongipacc chốt 30/12/2026, chờ Trum xác nhận. Thay mốc cũ ở QD148: từ 3 cửa hàng thì cả đơn giá ưu đãi.

- 3 cửa hàng đầu của đơn vị giá gốc, từ cửa hàng thứ 4 giá ưu đãi. Plus 2.400.000 đ và 1.800.000 đ, Pro 4.200.000 đ và 3.000.000 đ mỗi năm.
- Bản mẫu xếp thứ tự theo danh sách cửa hàng, tính cửa hàng còn hạn và cửa hàng trong đơn. Cửa hàng mua thêm xếp cuối. Cách xếp do agent chọn, chưa ai chốt.
- Gia hạn không xét thứ tự: đơn vị có từ 4 cửa hàng đang còn hạn thì mọi cửa hàng gia hạn được giá ưu đãi, dưới 4 thì giá gốc. Đếm lúc lập đơn, cửa hàng đã hết hạn không được đếm.
- Quy đổi ngày giữa Plus và Pro lấy theo mức giá của chính cửa hàng đó.
- Đơn hàng gạch giá gốc cạnh giá ưu đãi và ghi tổng số tiền được giảm.
- Mua 2 năm được tặng 3 tháng sử dụng, thay mức 2 tháng cũ. Mua 3 năm vẫn tặng 6 tháng.
