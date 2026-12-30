# Thay đổi trên bản online

Ghi thay đổi người dùng nhìn thấy trên https://iaccdemo.pages.dev, mới nhất ở trên. Mỗi dòng kèm mã việc nếu có.

## 30/12/2026

- T1211: Web gói Plus, Pro: phân hệ Kho có nút Đồng bộ IVT cạnh nút Hướng dẫn. Chọn loại chứng từ cần lấy, phiếu về đúng màn tương ứng. Phiếu thanh toán công nợ về Chi tiền mặt hoặc Chi ngân hàng theo quỹ, trừ vào Còn nợ của phiếu mua.
- T1211: Web, Kho hàng: tab Chứng từ kho hiện cả phiếu vừa lập, vừa đồng bộ.
- T1211: Web gói Pro: phân hệ Kho có lại 4 tab Xuất sơ chế, Nhập sơ chế, Xuất sản xuất, Nhập sản phẩm.
- T1201: Web và điện thoại gói Pro, TT99 và TT133: có thêm Sổ chi tiết các tài khoản (2.2.2, mẫu S38-DN, S19-DNN) ghi số dư sau từng dòng, và Báo cáo chi tiết chi phí trả trước (8.2.1).
- T1201: Đối chiếu xuất kho với định lượng (5.2.5) tính thực tế xuất từ tồn kiểm kê cuối kỳ. Mặt hàng chưa kiểm kê thì ghi "Chưa kiểm kê", không tính chênh lệch.
- T1201: Báo cáo kết quả kinh doanh, Lưu chuyển tiền tệ: cột Năm nay, Năm trước đổi thành Kỳ này, Kỳ trước.
- T1203: Điện thoại, sổ chi phí (10.4.3) hiện đúng số tiền từng chứng từ và tổng chi phí. Trước đây toàn số 0.
- T1195: Web, thẻ chi phí phân bổ dư đầu kỳ vừa thêm hiện ngay trong danh sách. Số thẻ thống nhất 5 chữ số.
- T1058: Gói Pro: Chức vụ và phân quyền, web và điện thoại, có thêm quyền Thiết lập công thức báo cáo ở phân hệ Kế toán tổng hợp. Mặc định chỉ Kế toán trưởng sửa được công thức, chức vụ khác mở lên chỉ xem.
- T1213: Dùng thử Plus hoặc Pro là gói thật của đơn vị trong 15 ngày. Nhãn số ngày còn lại hiện ở mọi màn web. Hết thời gian dùng thử, đơn vị tự về gói Standard, dữ liệu được giữ nguyên.
- T1213: Gói thuê bao: thẻ gói có nút Dùng thử 15 ngày, nút không bấm được thì ghi lý do. Gói Pro có nhãn Sắp ra mắt, gói Plus mua và dùng thử được. Một số câu hỏi thường gặp trên web mở trang GitBook. Gia hạn được giá ưu đãi khi đơn vị có từ 4 cửa hàng đang còn hạn. Hộ kinh doanh không mua được gói Pro.
- T1213: Gói thuê bao: bấm Thanh toán thì đơn nằm chờ, có nút Thanh toán tiếp, Huỷ đơn. Mua đúng gói đang thử thì hạn mới cộng số ngày thử còn lại.
- T1213: Gói thuê bao: 3 cửa hàng đầu tính giá gốc, từ cửa hàng thứ 4 được giá ưu đãi. Đơn hàng ghi cả giá gốc và số tiền được giảm.
- T1213: Gói thuê bao: mua 2 năm được tặng 3 tháng sử dụng.
- T1213: Trang chủ: đơn vị có đơn chờ thanh toán thì dải dùng thử có nút Thanh toán tiếp, mở thẳng bước thanh toán.
- T1213: Web, menu tài khoản có mục Trạng thái thử để đặt ngày thử, đơn chờ, gói hết hạn khi kiểm. Thêm đơn vị mẫu Công ty TNHH Bếp Xanh ở gói Standard.
- T1200: Web gói Pro, TT99 và TT133: Báo cáo tình hình tài chính (B01) và Lưu chuyển tiền tệ (B03, trực tiếp và gián tiếp) xếp lại mã chỉ tiêu theo thông tư. Trả trước tiền thuê mặt bằng chuyển từ mã 21 sang mã 02. B01 TT99 có 4 ô gõ phần ngắn hạn, dài hạn. Báo khi tài khoản 341 dư Nợ. Thêm lý do Chi trả cổ tức, lợi nhuận và Trả trước tiền thuê đất một lần.
- T1209: Web, hộp Gửi hoá đơn điện tử bỏ tab Liên kết, còn hai tab Ứng dụng chat và Email.
- T1208: Kết nối từ FABi và Thêm đơn vị kế toán, web và điện thoại: vào phần mềm thì công tắc Đồng bộ tiền bán hàng bật sẵn, Đồng bộ thu chi FABi tắt sẵn, tự bật ở danh mục Cửa hàng. Màn kết nối bỏ dòng số phiếu thu, chi sẽ lấy về.
- T1207: Web gói Standard, Thu chi: hộp Đồng bộ thu chi từ FABi đổi tên thành Đồng bộ tiền từ FABi, rộng hơn, cửa hàng hiện dạng bảng. Mỗi cửa hàng có công tắc Tiền bán hàng, Thu chi. Loại nào đang tắt trong danh mục Cửa hàng thì không hiện ở hộp này.
- T1206: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Công nợ có thêm Thẻ chi tiết công nợ, ghi từng chứng từ của mỗi đối tượng (Nội dung là ghi chú trên chứng từ) kèm số dư đầu kỳ, cuối kỳ. Ở Bảng tổng hợp phát sinh công nợ, bấm mã đối tượng (web bấm đúp dòng cũng được) thì mở thẻ ở tab mới, chọn sẵn tài khoản, đối tượng, cửa hàng, khoảng thời gian đang xem.
- T1205: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Công nợ có thêm Bảng tổng hợp phát sinh công nợ. Mỗi đối tượng một dòng, chia Nợ, Có ở dư đầu kỳ, phát sinh trong kỳ, dư cuối kỳ. Lọc được theo tài khoản, đối tượng; đang xem Tất cả cửa hàng thì lọc thêm được cửa hàng. Số khớp Sổ cái.
- T1152: Web và điện thoại gói Standard: danh mục Cửa hàng có thêm công tắc Đồng bộ tiền bán hàng theo từng cửa hàng. Mọi gói: hai công tắc đồng bộ bỏ chữ Tự động, Không đồng bộ bên cạnh.
- T1204: Danh mục Hệ thống tài khoản chế độ TT99 theo Phụ lục II Thông tư 99/2025/TT-BTC: thêm tài khoản 1383, nhóm 215 (Tài sản sinh học), 2295, 2414, 332, 3525, 6275; bỏ các tài khoản cũ (1385, 161, 3385, 3524, 417, 441, 461, 466, 611, 631); đổi tên 112, 2413, 3387, 4112, 419.
- T1199: Gói Pro: chọn lý do trên phiếu thu, chi thì tài khoản điền theo chế độ kế toán của đơn vị. Ví dụ tiền điện vào 6417 ở TT99, 6421 ở TT133. Sửa được trong danh mục Lý do nghiệp vụ và trên phiếu.
- T1199: Danh mục Lý do nghiệp vụ thêm Thanh toán tiền gas, Phí app giao đồ ăn, Thanh lý tài sản cố định. Lý do mua tài sản đổi tên thành Mua sắm tài sản cố định, không tính vào chi phí.
- T1199: Trang chủ gói Pro: thẻ Cơ cấu chi phí lấy số từ sổ cái, chia 7 nhóm: nhân sự, mặt bằng, điện nước gas, phí app, marketing, khấu hao, khác. Bấm vào thẻ mở báo cáo 9.2.1 của tài khoản 641, 642.
- T1199: Gói Pro: các báo cáo đang lọc, chia nhóm theo Mục chi phí chuyển sang Lý do nghiệp vụ, gồm 9.2.1, 10.4.3 và công thức báo cáo tự lập.

## 29/12/2026

- T1198: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Sổ chi tiết có thêm Bảng tổng hợp chữ T tài khoản. Lọc được một hoặc nhiều tài khoản. Mỗi tài khoản một phần, bên dưới là các tài khoản đối ứng với số phát sinh Nợ, Có. Số khớp Sổ cái.
- T478: Web và điện thoại gói Pro: màn Khoá sổ nằm ở Hệ thống, khoá được từng tháng. Nút Đổi cách khoá chọn một trong ba cách: theo cửa hàng, theo MST, theo phân hệ. Tên cách đang dùng hiện cạnh tiêu đề.
- T478: Gói Pro, khoá theo phân hệ: Tổng hợp khoá sau cùng. Mở khoá phân hệ khác thì Tổng hợp của tháng đó mở theo. Mở khoá phải ghi lý do.
- T478: Gói Pro: phiếu ghi ngày thuộc tháng đã khoá thì không lưu được, kể cả phiếu thu, chi lập từ nút Thanh toán ngay, Thu tiền ngay. Kết chuyển và tính giá vốn của tháng đã khoá cũng bị chặn.
- T478: Gói Pro, Chức vụ và phân quyền: màn Khoá sổ có hai quyền Xem, Khoá sổ. Chức vụ không có quyền Xem thì không thấy màn này trong menu.
- T1192: Web gói Pro, thẻ tài sản cố định: phần dưới chia 3 tab Quá trình sử dụng, Lịch khấu hao, Lịch sử. Số phiếu ghi tăng hiện ở ô Số phiếu TSCĐ, ô Diễn giải kéo hết bề ngang.
- T1193: Web gói Pro, thẻ tài sản cố định: tab Lịch sử ghi ai thêm thẻ, sửa ô nào từ giá trị cũ sang giá trị mới, lập hoặc huỷ biến động, tính hoặc xoá khấu hao từng tháng.
- T1187: Điện thoại, gói Plus và Pro: Trang chủ gọn lại. Ô chọn cửa hàng nằm cùng hàng với tab Quản trị, Cần theo dõi. Ô chọn tháng nằm ngay trên thẻ Doanh thu.
- T1187: Điện thoại, mọi gói: dải báo hết hạn, dải trải nghiệm và khung Thao tác nhanh thấp hơn trước, nên số liệu hiện ngay màn đầu.
- T1187: Điện thoại, mọi gói: thanh dưới đổi sang dạng kính mờ, tab đang chọn là viên kính trong.
- T1187: Điện thoại, gói Standard: Trang chủ bỏ dải nhắc tháng chưa khoá sổ. Web vẫn còn.
- T1194: Web, 3 gói, thẻ chi phí phân bổ: tab Lịch sử hiện thao tác của chính thẻ đó, không còn lẫn lịch sử phiếu mua hàng. Lập thẻ, sửa thẻ đều được ghi lại, sửa ô nào thì thấy giá trị cũ và mới.
- T1196: Web và điện thoại gói Plus, Pro: nhóm báo cáo Kho có thêm Báo cáo xuất nhập tồn nhà hàng, đứng ngay dưới Báo cáo xuất nhập tồn. Phần nhập, phần xuất chia theo từng loại phiếu, loại nào có phát sinh trong kỳ mới có cột. Cột giá trị của từng loại đang ẩn, bật ở Tuỳ chỉnh. Có thêm hàng sơ chế, bán thành phẩm khi trong kỳ có phiếu. Gói Pro có cột Tk kho.

## 28/12/2026

- T1197: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Giá thành có Sổ chi phí sản xuất, kinh doanh (S36-DN, S17-DNN), nằm ngay trên nhóm Sổ chi tiết. Số tiền ghi Nợ chia theo khoản mục chi phí. Lọc được theo cửa hàng và tài khoản loại Chi phí sản xuất, kinh doanh. Chỉ hiện tài khoản có phát sinh. Số khớp Sổ cái.
- T1197: Gói Pro, số liệu mẫu có thêm phát sinh TK 621, 622, 623, 627, 154, 335 (TT133 ghi thẳng 154). Lãi lỗ, số dư các tài khoản giữ nguyên.
- T1191: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Kho có thêm Bảng tổng hợp chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá (S11-DN, S07-DNN). Mỗi mặt hàng một dòng, có mã hàng hoá, Tk kho và số tiền tồn đầu, nhập, xuất, tồn cuối. Lọc được theo tài khoản, kho, hàng hoá, nhóm hàng hoá. Số tiền khớp Báo cáo xuất nhập tồn.
- T1190: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Kho có thêm Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hoá (S10-DN, S06-DNN). Bắt buộc chọn một hàng hoá, lọc thêm được theo cửa hàng, kho, nhóm hàng hoá. Số khớp Báo cáo xuất nhập tồn. Cuối bảng có cột TK kho. Trên web, Tuỳ chỉnh bật thêm được cột nhóm hàng hoá, kho hàng, đối tượng, ghi chú.
- T1188: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Thu chi có thêm Sổ nhật ký thu tiền (S03a1-DN, S03a1-DNN), Sổ nhật ký chi tiền (S03a2-DN, S03a2-DNN). Mỗi tài khoản đối ứng một cột. Lọc được theo tài khoản tiền mặt, và theo cửa hàng khi xem tất cả cửa hàng. Dòng cộng khớp cột Thu, cột Chi của Sổ quỹ tiền mặt.
- T1189: Web và điện thoại gói Pro, TT99 và TT133: thêm Sổ cái theo hình thức Nhật ký chung (S03b-DN, S03b-DNN) trong nhóm báo cáo Sổ chi tiết mới, ngay trên nhóm Tổng hợp. Lọc được theo cửa hàng và tài khoản, chọn được cả tài khoản tổng hợp (111, 112, 333). Số dư, phát sinh khớp Bảng cân đối số phát sinh.
- T1189: Màn Báo cáo, mọi gói: nhóm Báo cáo tài chính (hoặc Sổ sách kế toán theo thông tư) chuyển xuống ngay dưới nhóm Tổng hợp.
- T1180: Điện thoại gói Pro: phiếu Bán nội bộ có giao diện giống phiếu Bán hàng, thêm Kho nhận, Người giao dịch, Tham chiếu phiếu mua nội bộ và nút Thanh toán.
- T1186: Điện thoại gói Pro: lưu phiếu Bán nội bộ thì tự có phiếu Mua nội bộ ở cửa hàng nhận, sửa hoặc xoá phiếu bán thì phiếu mua Chờ nhập đổi theo, như web. Phiếu mua đã nhập kho thì không xoá được phiếu bán.
- T1180: Điện thoại gói Pro: thêm, sửa phiếu Bán nội bộ có ô Xuất HĐĐT hoặc Lập kèm hoá đơn, tuỳ Cấu hình kế toán của loại chứng từ, như web.
- T1183: Web và điện thoại gói Pro, TT99 và TT133: nhóm báo cáo Tổng hợp có thêm Sổ nhật ký chung (S03a-DN, S03a-DNN). Lọc được theo cửa hàng, tài khoản. Cộng phát sinh khớp Bảng cân đối số phát sinh.
- T1185: Web: màn hình thấp mở phiếu nhiều thông tin (hoá đơn điều chỉnh, bán hàng, bán nội bộ, mua hàng, kho), bảng chi tiết luôn hiện đủ 3 dòng, phần còn lại cuộn cả phiếu để xem.
- T1179: Điện thoại gói Plus, Pro: phiếu Bán hàng, Bán hàng POS chưa thu đủ có nút Thanh toán ở chân màn, giống phiếu mua hàng.
- T1179: Hoá đơn điều chỉnh giảm chỉ ghi Chưa thanh toán, bỏ lựa chọn Tiền mặt ngay, Chuyển khoản ngay. Gói Pro sinh bút toán ngược lại bán hàng cho hoá đơn điều chỉnh giảm, huỷ bán; trước đây hai loại này không có bút toán.
- T1179: Web gói Pro: xem hoá đơn điều chỉnh, thay thế thì lý do điều chỉnh, thay thế nằm cùng hàng với Lý do nghiệp vụ.
- T1184: Thu chi, hộp Phiếu thu, chi FABi chưa đồng bộ rộng hơn, mỗi phiếu một dòng. Mã phiếu rút gọn dạng #ABCDE, rê chuột để xem mã đủ. Bỏ cột Diễn giải.
- T1182: Gói Pro, Thu chi: nhãn báo số phiếu chưa đồng bộ nằm ở hàng dưới bộ lọc, cùng chỗ với màn Bán hàng POS. Bấm nhãn vẫn mở danh sách phiếu kèm nguyên nhân.
- T1181: Web gói Pro: phiếu thu, chi tiền mặt chỉ chọn được TK 111 ở ô tài khoản quỹ, phiếu ngân hàng chỉ chọn được TK 112.
- T1181: Web gói Standard: phiếu chi bỏ nút Có hoá đơn. Danh sách Thu chi gói Standard, Plus không còn 4 phiếu mẫu có hoá đơn.
- T1178: Điện thoại gói Pro: thêm, sửa phiếu thu, chi chọn TK Nợ, TK Có ở từng dòng chi tiết, gõ tìm được tài khoản. Tài khoản cần công việc, đối tượng thì ô chọn hiện ngay dưới. Ô tài khoản quỹ của phiếu tiền mặt chỉ hiện TK 111, phiếu ngân hàng chỉ hiện TK 112.
- T1178: Điện thoại gói Pro: phiếu chi có ô tích Có hoá đơn. Tích vào thì nhập số, ký hiệu, ngày hoá đơn, bút toán thuế nằm dưới từng dòng chi tiết. Lưu xong lên Kê khai mua vào.
- T1178: Điện thoại gói Standard, Plus: phiếu chi không hiện hoá đơn, kê khai thuế.
- T1177: Điện thoại: phiếu chi có hoá đơn hiện Số, Ký hiệu, Ngày hoá đơn và phần Kê khai hoá đơn (thuế suất, tiền thuế, gói Pro có TK Nợ, TK Có). Xem thử phiếu PC2610-0301.
- T1177: Điện thoại gói Pro: phiếu thu, chi, chuyển quỹ ghi TK Nợ, TK Có ngay dưới từng dòng chi tiết, kèm đối tượng, công việc, thành phẩm, vật tư theo tài khoản như web. Bỏ khối Hạch toán riêng.
- T1176: Điện thoại: phiếu Bán hàng POS có giao diện giống phiếu Bán hàng, thêm Mã đơn POS, Số đơn POS, Thông tin VAT, Email nhận hoá đơn.
- T1176: Điện thoại: phiếu Bán hàng đã xuất hoá đơn hiện thêm Thông tin VAT, Email nhận hoá đơn.
- T1176: Điện thoại: phiếu Bán hàng POS (gói Plus, Pro) và Bán hàng còn phải thu có nút Thanh toán ngay ở đầu phiếu, bấm là lập phiếu thu, thu đủ hoặc một phần.
- T1176: Điện thoại: Bán hàng POS gói Plus, Pro có nút Tạo xuất kho BH và dải báo số chứng từ chưa xuất kho, trạng thái xuất kho trên từng dòng, như gói Standard. Bộ lọc thêm Hoá đơn điện tử: Đã xuất, Chưa xuất HĐĐT.
- T1176: Điện thoại: phiếu Bán hàng POS có thêm Mã số thuế, Người giao dịch như web.
- T1176: Điện thoại: phiếu Bán hàng POS bỏ Mã tra cứu ở đầu phiếu. Phiếu Bán hàng POS, Bán hàng không ghi phương thức thanh toán ở đầu phiếu nữa, xem ở phiếu thu trong dòng Tham chiếu.
- T1176: Điện thoại: danh sách Bán hàng POS, Bán hàng hiện trạng thái thanh toán và lọc được theo trạng thái này. Danh sách Bán hàng POS bỏ Thành tiền.
- T1176: Điện thoại: lập bán hàng tích Xuất HĐĐT thì chọn được ký hiệu hoá đơn, xem và sửa thông tin VAT, điền Email nhận hoá đơn.
- T1175: Điện thoại, xem hoá đơn điện tử: bấm Chia sẻ thì chọn người nhận, chọn ứng dụng hoặc lưu file PDF về máy.
- T1172: Điện thoại gói Pro: menu Nghiệp vụ và giao diện chứng từ giống gói Plus. Chứng từ bán hàng lập trên điện thoại hiện ở web và ngược lại.
- T1172: Điện thoại gói Pro: chứng từ bán hàng, mua hàng, kho, kiểm kê, tổng hợp có tab Hạch toán, mỗi bút toán ghi tên hàng hoá.
- T1172: Điện thoại gói Pro: phiếu chuyển quỹ có tab Đính kèm, TK Nợ, TK Có chuyển vào tab Chi tiết.
- T1172: Điện thoại gói Pro: lập chứng từ bán hàng có ô Xuất kho BH, lưu xong tạo luôn phiếu xuất kho bán hàng.
- T1172: Điện thoại gói Pro: Bán nội bộ là menu riêng ở nhóm Kế toán bán hàng, không còn là tab của Bán hàng POS.
- T1172: Điện thoại gói Pro: bỏ Hạn thanh toán trên phiếu bán hàng, trả lại hàng bán, mua hàng.
- T1171: Danh mục cửa hàng bỏ nút đồng bộ cửa hàng từ FABi, cả web và điện thoại. Thêm cửa hàng ở màn Gói thuê bao.
- T1171: Gói Standard thêm cửa hàng miễn phí. Gói Plus, Pro mua gói xong thì cửa hàng mới vào danh sách.
- T1171: Trang Quản lý đơn vị: gán, chuyển, thêm cửa hàng vào đơn vị gói Plus, Pro thì mở màn mua gói cho cửa hàng đó.
- T1171: Mua gói khi đang dùng thử thì hạn tính từ ngày mua, không cộng ngày dùng thử còn lại.
- T1171: Mỗi mã số thuế dùng thử một lần trên cả web và điện thoại, tính chung Plus và Pro. Bản demo tải lại trang (F5) thì dùng thử lại được.
- T1171: Danh mục cửa hàng, Gói thuê bao không còn ghi "Chưa mua" ở từng cửa hàng.

## 27/12/2026

- T1170: Trên điện thoại, màn Nghiệp vụ gắn nhãn gói ở mục Bán hàng giống web khi đang trải nghiệm gói cao hơn.
- T1170: Trên điện thoại, gói Standard xem thử Plus mở Bán hàng thì hiện Số liệu mẫu và không cho lưu. Gói Plus xem thử Pro thì dùng Bán hàng bình thường.
- T1169: Danh mục cửa hàng trên điện thoại, gói Plus, Pro có banner cảnh báo chung cho cả đơn vị khi có cửa hàng sắp hết hạn, đã hết hạn thuê bao. Mỗi cửa hàng ghi hạn dùng.
- T1169: Dùng thử là hạn chung của cả mã số thuế, web và điện thoại. Danh mục cửa hàng, Gói thuê bao chỉ ghi hạn thuê bao đã mua của từng cửa hàng.
- T1169: Chi tiết cửa hàng trên điện thoại thêm Trạng thái. Gói Plus, Pro thêm Hạn dùng, Định mức chi phí NVL, Định mức hao hụt, Đồng bộ tiền bán hàng.
- T1169: Đơn vị mẫu gói Plus, Pro thêm 3 cửa hàng Bình Thạnh, Phú Nhuận, Tân Bình ở Danh mục cửa hàng, Gói thuê bao để thấy đủ tình trạng hạn dùng.
- T1168: Trên điện thoại, dùng thử còn từ 7 ngày trở xuống thì banner Trang chủ đổi sang màu cam, ghi số ngày còn lại và ngày hết hạn. Hết hạn thì banner màu đỏ.
- T1168: Đơn vị mới tạo chọn dùng thử thẳng Plus, Pro cũng có banner nhắc này trên điện thoại.
- T1167: Trang chủ trên điện thoại gói Standard có banner mời xem gói Plus, Pro. Bấm vào thấy giá, chế độ kế toán, lợi ích từng gói.
- T1167: Trên điện thoại, chọn gói cao hơn là vào trải nghiệm trước. Khách tự bấm Dùng thử hoặc Nâng cấp. Mỗi mã số thuế dùng thử một lần, tính chung Plus và Pro.
- T1167: Đang trải nghiệm hoặc hết hạn dùng thử, nhãn gói cạnh logo trên điện thoại ghi gói đang dùng thật.
- T1167: Màn Gói thuê bao trên điện thoại trình bày lại: thông tin công ty, thẻ cửa hàng, ba ô chọn gói kèm giá và lợi ích.
- T1167: Gia hạn trên điện thoại chọn cửa hàng dạng thẻ. Đơn hàng chia 2 trang, thanh toán xong có màn xác nhận.
- T1167: Mua phí hỗ trợ thêm trên điện thoại chọn buổi sáng, buổi chiều bằng hai ô bấm.
- T1167: Trang chủ trên điện thoại gói Plus, Pro có banner nhắc cửa hàng sắp hết hạn, đã hết hạn. Bấm vào là tới màn chọn cửa hàng gia hạn.
- T1167: Màn Gói thuê bao trên điện thoại hiện 3 cửa hàng đầu, bấm Xem tất cả để xem hết. Cuối màn có nút gọi hỗ trợ, gói trả phí có thêm Lịch sử đơn hàng.
- T1167: Thêm cửa hàng trên điện thoại chọn dạng thẻ. Đưa cửa hàng còn hạn gói trả phí vào Standard thì có cảnh báo mất số ngày, kèm lối Mua gói trả phí.
- T1167: Cửa hàng mới thêm ở gói Standard nằm đầu danh sách, có nhãn Mới và nút Kiểm tra cấu hình chi tiết.
- T1167: Đổi gói trên điện thoại có màn xác nhận, ghi gói đang dùng và gói mới.
- T1167: Đang dùng thử trên điện thoại, đổi sang đơn vị khác rồi quay lại vẫn ở gói dùng thử.
- T1167: Mũi tên đầu màn Gói thuê bao trên điện thoại lùi từng bước, không thoát hẳn khỏi màn.

## 26/12/2026

- T1166: Trên điện thoại, màn Nghiệp vụ và ô tìm kiếm tạm ẩn nhóm Tiện ích bổ sung.
- T1164: Đang trải nghiệm gói cao hơn, bấm Nâng cấp thì có hộp thoại xác nhận gói cũ, gói mới trước khi ra đơn hàng.
- T1164: Đơn hàng gói thuê bao thêm thời hạn 3 năm, tặng 6 tháng sử dụng.
- T1164: Hộp Dùng thử, hộp Thay đổi gói dịch vụ trình bày lại, ghi rõ gói đang dùng, hạn dùng thử.
- T1164: Gói Plus bấm Trải nghiệm Pro là vào luôn, không sổ danh sách.
- T1163: Gói Pro, danh sách bút toán 10.1.1 có giá vốn của từng phiếu Xuất kho bán hàng. Bấm số chứng từ là mở đúng phiếu. Màn này mở nhanh hơn trước.
- T1161: Phiếu Bán hàng POS không còn dòng giá vốn ở tab Hạch toán. Giá vốn ghi ở phiếu Xuất kho bán hàng.
- T1161: Gói Plus, Pro: nước suối, bia và hàng theo dõi tồn kho khác bán qua POS có trong phiếu Xuất kho bán hàng.
- T1162: Phiếu Bán hàng POS trên điện thoại hiện khách theo bill, thêm Thông tin VAT và dòng Tham chiếu bấm mở phiếu thu, phiếu xuất kho. Gói Standard chỉ hiện số hoá đơn.
- T1157: Nâng cấp lên Plus, Pro ra thẳng đơn tính cho mọi cửa hàng của đơn vị, kể cả cửa hàng đã hết hạn. Không phải tích từng cửa hàng.
- T1157: Mua gói xong, đổi sang đơn vị khác rồi quay lại vẫn giữ gói. Gia hạn giữ nguyên thông tư đang dùng. Thoát trải nghiệm giữ nguyên cách tính thuế.
- T1157: Cửa hàng đã xoá hoặc chuyển sang công ty khác không còn trong màn Gói thuê bao và dải nhắc gia hạn.
- T1158: Trên điện thoại, nâng cấp và gia hạn gói qua đơn hàng như web. Màn Khác chỉ mời trải nghiệm gói cao hơn gói đang dùng.
- T1159: Màn có chữ Số liệu mẫu chặn cả nút xoá, duyệt, khoá sổ, hạch toán, tính giá thành, không chỉ nút Lưu.
- T1159: Đổi đơn vị giữ thông tư riêng của từng đơn vị. Mỗi đơn vị dùng thử mỗi gói một lần.
- T1159: Thông báo gia hạn ghi số cửa hàng, bấm mở danh sách cửa hàng tới hạn. Nút Mua thêm ở Bàn làm việc mở thẳng màn thêm cửa hàng.
- T1154: Trải nghiệm gói Pro cuộn được màn Thuyết minh báo cáo tài chính. Các nút đầu màn báo cáo nằm đúng bên phải.
- T1155: Nút Trải nghiệm gói hiện đúng gói đang xem.
- T1156: Danh mục cửa hàng thêm cột Trạng thái có công tắc bật tắt hoạt động từng cửa hàng.
- T1149: Rê chuột vào phân hệ ở thanh bên hiện danh sách tab của phân hệ, gồm cả các tab trong mục Khác. Bấm là mở thẳng.
- T1149: Nhãn Plus, Pro ở thanh bên và thanh tab to hơn, chữ không còn dính viền.
- T1148: Hộ kinh doanh chọn mua được gói Pro. Mã số thuế chỉ dùng để gắn nhãn Khuyên dùng.
- T1152: Danh mục cửa hàng gói Plus, Pro thêm công tắc Đồng bộ tiền bán hàng theo từng cửa hàng.
- T1151: Danh mục cửa hàng gói Plus, Pro thêm cột Hạn dùng và dải cảnh báo hạn sử dụng có nút Gia hạn ngay.
- T1153: Màn Gói thuê bao có dòng cảnh báo cửa hàng đã hết hạn, sắp hết hạn, sắp hết hạn dùng thử.
- T1150: Danh sách cửa hàng ở Gói thuê bao thêm Mã cửa hàng, POS ID, Địa chỉ. Danh mục cửa hàng thêm Địa chỉ.
- T1153: Trang chủ gói Plus, Pro có dải báo cửa hàng đã hết hạn, sắp hết hạn; nút Gia hạn ngay mở danh sách cửa hàng đã tích sẵn các cửa hàng tới hạn.
- T1147: Danh mục tham chiếu kho bỏ khung ghi chú phía trên bảng.
- T1146: Gói thuê bao gắn nhãn Khuyên dùng khi đang dùng Standard; bấm Nâng cấp thì gói được chọn sẵn để mua. Đơn vị mẫu Phố Mây thành hộ kinh doanh.
- T1146: Trải nghiệm gói có dải thông báo ở Trang chủ với nút Dùng thử 15 ngày, Nâng cấp; tính năng mới của gói có nhãn Plus, Pro; màn gói đang dùng không có hiện chữ Số liệu mẫu và không lưu được.
- T1145: Nút Trải nghiệm gói gợi ý gói Plus khi đơn vị chưa có mã số thuế hoặc mã số thuế 12 số, còn lại gợi ý Pro. Ô Mã số thuế ở Thông tin đơn vị có kính lúp tra cứu tên đơn vị, địa chỉ.

## 25/12/2026

- T1143: Gói thuê bao bán theo cửa hàng, chỉ theo năm. Tích cửa hàng để mua hàng hoặc gia hạn; đổi gói quy đổi ngày còn lại; đơn hàng có mã giảm giá và thông tin xuất hoá đơn điện tử; mua phí hỗ trợ thêm; dùng thử 15 ngày; mua 2 năm tặng 2 tháng; trải nghiệm gói khác có nút quay về gói đang dùng; tra mã số thuế khi xuất hoá đơn; gói Plus, Pro thêm cửa hàng bằng cách mua; thêm cửa hàng chưa thuộc mã số thuế nào, quy đổi hoặc cộng ngày còn lại. Giá Plus 2.400.000 đ, Pro 4.200.000 đ mỗi cửa hàng mỗi năm. Thanh toán giả lập. Gói Standard cũng thấy Gói thuê bao. Thẻ gói hiện giá theo tháng; đơn hàng và thông tin người mua nằm chung một khung, có ô Người giới thiệu; hộp Thay đổi gói dịch vụ có dấu cảnh báo. Đơn hàng mỗi cửa hàng một dòng, có Số hợp đồng, ô Lấy hợp đồng giấy, ghim nút Thanh toán dưới cùng; Mua phí hỗ trợ thêm cùng bố cục với đơn mua phần mềm.
- T1141: Điện thoại gói Pro, xem phiếu chuyển quỹ có thẻ Hạch toán giống Nhập mua, thay cho thẻ Đính kèm.
- T1140: Ẩn màn Đối soát bán hàng với POS và Đối soát tự động giữa các hệ thống ở cả ba gói. Bàn làm việc, Tổng quan, Cảnh báo bỏ các dòng dẫn tới hai màn này.
- T1139: Báo cáo bán hàng chọn được Cửa hàng, Kho hàng. Đổi Doanh thu thành Thành tiền, thêm cột Giảm giá, Chiết khấu, Phí dịch vụ, Doanh thu trước thuế, Tiền thuế, Tổng tiền sau thuế, Giá vốn, Tiền vốn, Lãi gộp. Cột Cửa hàng, Kho hàng, TK kho bật ở nút Tuỳ chỉnh.
- T1138: Điện thoại gói Pro, phiếu chuyển quỹ hiện hạch toán theo quỹ, vd tiền mặt sang ngân hàng là Nợ 1121, Có 1111. Gói Plus bỏ dòng Nợ, Có khi lập phiếu thu, chi, chuyển quỹ.
- T1137: Sổ ngân hàng (TT133, TT99) có cột Tài khoản, ô lọc Tài khoản chỉ còn tài khoản tiền gửi ngân hàng. Mỗi dòng hạch toán của chứng từ ghi một dòng.
- T1135: Sổ quỹ tiền mặt (TT133, TT99) ghi từng dòng hạch toán, tách cột Tài khoản và TK đối ứng, lọc được theo tài khoản tiền mặt.
- T1128: Gói Pro làm lại phân hệ Tài sản cố định. Danh sách đủ cột, nhập và xuất Excel. Thẻ mở toàn màn hình, xem được lịch khấu hao từng tháng, cột kéo giãn được.
- T1128: Thêm tab Danh mục loại TSCĐ, tài khoản và số tháng khấu hao điền sẵn theo loại.
- T1129: Đánh giá lại, điều chuyển, ngừng khấu hao, thanh lý lập ngay trong thẻ. Tab Tăng, giảm TSCĐ để tra và in phiếu.
- T1130: Tính khấu hao theo từng tháng, chọn cửa hàng, mỗi cửa hàng ra một chứng từ ở Chứng từ khác. Thẻ thiếu thông tin được báo tên để bổ sung rồi tính lại.
- T1131: Báo cáo TSCĐ lấy số theo tháng đã tính, thêm 7.2.5 Bảng tính và phân bổ khấu hao.
- T1132: Gói Pro bỏ loại Tài sản cố định khỏi thẻ phân bổ 8.1.1. Điện thoại xem thẻ, báo cáo và tính khấu hao được.
- T1134: Gói Standard có nút Đồng bộ IVT ở Mua hàng, lấy phiếu nhập mua (T1136 bỏ phiếu thanh toán công nợ). Ở Kiểm kê, nút này lấy tồn thực tế rồi sinh phiếu điều chỉnh.
- T1134: Phiếu IVT thuộc kỳ đã khoá sổ hiện trong hộp cảnh báo, kèm nhãn vàng trên danh sách. Mở khoá sổ rồi bấm Đồng bộ lại.
- T1134: Phiếu thu chi FABi xoá được, không sửa được. Muốn lấy lại phiếu đã xoá thì tích "Đồng bộ lại phiếu đã có".

## 24/12/2026

- T1125: Trung tâm báo cáo đổi tên nhóm "Sổ sách kế toán theo TT99/TT133" thành "Báo cáo tài chính TT99/TT133".
- T1133: Bản mẫu màn soạn Thuyết minh báo cáo tài chính (TT99, TT133): mục lục theo khối, sửa chữ và số tại chỗ, xem nguồn số, báo lệch với báo cáo chính. Nút Lưu giữ số đã lưu; sổ đổi sau đó thì cảnh báo và có nút Lấy lại số liệu. Chọn kỳ năm, 6 tháng, quý, tháng, mỗi kỳ lưu riêng. In xem trước như các báo cáo khác, chân ký có họ tên. Xuất Excel, Word, CSV, PDF, HTML, XML. Kéo được độ rộng cột.
- T1125: Lưu chuyển tiền tệ gián tiếp theo đúng mẫu trên Công báo. TT99 sửa tên các chỉ tiêu 02, 05, 11, 12. TT133 đánh lại mã: Điều chỉnh cho các khoản là 02, các dòng sau từ 03 đến 18.
- T1125: Báo cáo tài chính TT99, TT133: tiêu đề cột số (Số cuối kỳ, Số đầu năm...) canh phải, thẳng với số bên dưới.
- T1125: Báo cáo tài chính TT99, TT133 (trừ bảng cân đối) mặc định hiện đủ chỉ tiêu (ô số dòng mỗi trang chọn "Tất cả"), vẫn chọn chia 100, 200, 500 dòng được.
- T1125: Các báo cáo tài chính TT99, TT133 (tình hình tài chính, kết quả kinh doanh, lưu chuyển tiền tệ trực tiếp và gián tiếp, thuyết minh) xem ra dạng lưới như bảng cân đối số phát sinh, mẫu in chỉ hiện khi bấm In. Ô Cửa hàng khi đang xem tất cả cửa hàng lọc được số trên các báo cáo này.
- T1125: Sửa lỗi chữ tiêu đề bị mất nửa trên ở bảng tiêu đề 2 tầng (cân đối số phát sinh, dòng tiền...) khi cột đã kéo rộng, hẹp.
- T1125: Bảng cân đối số phát sinh (TT99, TT133) xem ra dạng lưới như Sổ quỹ tiền mặt, mẫu in chỉ hiện khi bấm In. Thêm ô lọc Tài khoản, ô Cửa hàng khi đang xem tất cả cửa hàng. Số tài khoản đứng trước tên, tiêu đề cột 2 cấp, có dòng tài khoản chi tiết dưới dòng tổng hợp in đậm. Đường dẫn ghi đúng nhóm Sổ sách kế toán.

## 23/12/2026

- T1123: Công thức báo cáo gói Pro: nút "Khai báo" bỏ khung, ô đã khai chữ xanh, ô chưa khai chữ xám. Cột Field nhóm, Bảng nhóm để trống khi chưa chọn. Lưới nguồn số liệu ở dưới bỏ dòng nhóm tiêu đề phía trên tên cột.
- T1122: Báo cáo 3.2.10 chỉ so tổng Phiếu thu tiền với tổng Bán hàng POS, không báo thiếu từng quỹ nữa. Trên web chỉ cột Chênh lệch hiện màu.
- T1121: Báo cáo 3.2.10 trên điện thoại dựng lại giống các báo cáo bán hàng khác. Đầu màn có thẻ Tổng cộng cả kỳ của Bán hàng POS và Phiếu thu tiền. Bên dưới mỗi ngày một thẻ bấm mở ra xem, thẻ ghi Đã thu đủ hoặc Thiếu bao nhiêu, tổng chênh lệch nằm ở đáy màn.
- T1120: Báo cáo 3.2.10: khu Phiếu thu tiền chia cột theo quỹ tiền, vd Quỹ tiền mặt Lê Lợi, Vietcombank. Chỉ hiện quỹ có phiếu thu trong kỳ. Quỹ nhận lệch với tiền Bán hàng POS thì số hiện chữ đỏ. Điện thoại cũng đổi theo.
- T1118: Công thức báo cáo gói Pro: nút ở cột C01, C02 chỉ ghi "Khai báo", bỏ số dòng. Cột Field nhóm, Bảng nhóm hẹp lại, tên chỉ tiêu hiện dài hơn. Hộp Tạo báo cáo bỏ hai mẫu gợi ý. Hộp Xem trước báo cáo cao gần hết màn hình.
- T1118: Chỉ tiêu của mẫu báo cáo tài chính hết khoá: sửa được mã, tên, xoá được dòng. Muốn về mẫu gốc thì bấm "Khôi phục dòng theo mẫu" hoặc "Khôi phục mẫu".
- T1116: Hướng dẫn nhanh trên điện thoại ở Thu chi, Kiểm kê chạy trọn các bước: khoanh đúng danh sách cửa hàng, ô nhập và nút Lưu, lưu phiếu mẫu rồi tự xoá khi tắt hướng dẫn.
- T1119: Báo cáo 3.2.10 đổi tên thành Bảng kê doanh thu theo phương thức thanh toán, có thêm ô lọc Cửa hàng. Mỗi lần xem một cửa hàng, để trống mà bấm Lọc thì lấy cửa hàng đang chọn ở thanh trên, thanh trên để Tất cả thì lấy cửa hàng đầu tiên.
- T1117: Báo cáo 3.2.10 đối chiếu tiền từng phương thức thanh toán: bên trái theo Bán hàng POS, bên phải theo phiếu thu tiền, cuối là Chênh lệch. Mỗi ngày một dòng, phương thức nào phiếu thu lệch với POS thì số hiện chữ đỏ. Đơn trả qua app giao đồ ăn không tính vào báo cáo này.
- T1115: Số liệu mẫu của báo cáo 3.2.10 khớp ở hầu hết các ngày, chỉ 5 trên 37 ngày của tháng 9 và 10 còn chênh lệch.
- T1114: Công thức báo cáo gói Pro khai nguồn số liệu riêng cho từng ô. Bảng Chỉ tiêu hiện đủ các cột C01, C02, bấm "Khai báo" ở ô nào thì khai ô đó.
- T1114: Thêm Field nhóm, Bảng nhóm. Chọn Mã lý do nghiệp vụ thì báo cáo tách chỉ tiêu thành từng dòng theo tên lý do, tổng giữ nguyên.
- T1114: Tạo báo cáo có hai lựa chọn: Báo cáo trống, hoặc Báo cáo mẫu chép từ báo cáo đang có. Bỏ cột Ẩn khi in và nút Kiểm tra, bấm Lưu vẫn báo lỗi công thức.

## 22/12/2026

- Cấu hình kế toán gói Plus, Pro có thêm thẻ Giá thành để chọn tài khoản chi phí, tài khoản tính giá thành. Thẻ Tiền tệ có công tắc Sử dụng ngoại tệ. Tính giá xuất kho chuyển vào thẻ Hàng hoá.
- Phiếu mua hàng lấy Tk kho theo danh mục hàng hoá, không tự về 152.
- Phiếu Mua hàng qua sơ chế gói Pro hiện cột Tk kho.
- T1113: Thêm báo cáo 3.2.10 Tổng hợp hàng bán theo phương thức thanh toán. Mỗi ngày, cửa hàng một dòng, so tiền phải thu với tiền đã thu từng phương thức, cột cuối là Chênh lệch.
- T1112: Đơn Bán hàng POS đã thanh toán ngày nào cũng có phiếu thu tham chiếu ở Thu chi, trước chỉ có ngày 07/10/2026.
- T1111: Các mẫu báo cáo tài chính TT99, TT133 (10.2.1 tới 10.2.6) cuộn lên xuống được.
- T1110: Báo cáo kiểm kê gói Standard có thêm cột Tồn hệ thống, Tồn thực tế. Gói Plus, Pro đổi tên hai cột này cho gọn.

## 21/12/2026

- T1109: Phiếu bán hàng chọn được mọi hàng đang hoạt động của danh mục Hàng hoá, trừ nguyên vật liệu, công cụ dụng cụ. Gói Pro: chứng từ bán hàng, hàng bán trả lại, bán nội bộ, Bán hàng POS hiện cột Tk kho; tài khoản trên phiếu lấy đúng theo danh mục hàng hoá.
- T1108: Gói Pro, đổi nhóm hàng hoá làm đổi tài khoản đã phát sinh thì cảnh báo, nêu tài khoản, mặt hàng, loại chứng từ, ngày phát sinh đầu tiên; kỳ đã khoá sổ thì yêu cầu mở sổ, chưa cho lưu.
- T1107: Phiếu xuất kho, xuất điều chuyển có công tắc Lập kèm hoá đơn; loại phiếu nằm trong danh sách xuất hoá đơn điện tử thì là công tắc Xuất HĐĐT. Cấu hình kế toán thêm cột Mặc định Xuất HĐĐT, mặc định tắt cho mọi chứng từ, kể cả bán hàng. Phiếu xuất điều chuyển mới có sẵn một dòng.

- T1105: Cấu hình kế toán, Thuế và hóa đơn: ô Mẫu số mặc định chỉ hiện số, sổ ra chọn mới hiện tên; cột không đổi độ rộng khi chọn lại.
- T1037: ẩn Khoá sổ kế toán khỏi menu Tổng hợp; ẩn Đối chiếu công nợ, Phân bổ chi phí chuỗi khỏi menu Thu chi.
- T1104: Danh mục Hàng hoá thêm cột Loại hàng hoá, bỏ tab Đã phân loại, Chưa phân loại. Ô chọn ngành nghề hiện mã và 2 tỷ lệ thuế. Gói Standard: ngành nghề của hàng hoá lấy theo nhóm hàng hoá, chỉ xem; cách tính thuế GTGT, TNDN của doanh nghiệp lưu đúng lựa chọn. Doanh nghiệp tính GTGT khấu trừ và TNDN theo lợi nhuận: hàng hoá không hiện ngành nghề, chỉ có Thuế suất GTGT.
- T1103: Phiếu chi tiết Bán hàng POS bỏ cột Giá vốn, Tiền vốn, Tk Gvhb. Gói Standard: đơn đã thu tiền có phiếu thu bên Thu chi và dòng Tham chiếu trên phiếu bán; số hoá đơn không có nút xem, nút này chỉ ở gói Plus, Pro.
- T1102: Cấu hình kế toán, Thuế và hóa đơn: danh sách cửa hàng kết nối hoá đơn điện tử lấy từ FABi (chỉ xem, có Tên đối tượng không lấy hoá đơn); chọn loại chứng từ bán hàng, xuất kho được xuất hoá đơn điện tử.

## 19/12/2026

- T1101: Báo cáo, chế độ TT99: Sổ quỹ tiền mặt (S07-DN) và Sổ ngân hàng (S08-DN) chuyển xuống nhóm Thu chi.
- T1100: Báo cáo › Sổ sách kế toán theo TT99, TT133 có đủ bộ báo cáo tài chính: bảng cân đối tài khoản (S06-DN mới cho TT99), B01, B02, B03 trực tiếp, B03 gián tiếp, B09. Số tính theo mẫu ở Công thức báo cáo, gói Pro sửa công thức thì báo cáo đổi theo.
- T1099: Công thức báo cáo có thêm Báo cáo lưu chuyển tiền tệ phương pháp gián tiếp, Bản thuyết minh báo cáo tài chính (B09) cho TT99 và TT133, Bảng cân đối tài khoản F01-DNN cho TT133. B03 cũ đổi tên thành phương pháp trực tiếp.
- T1098: Xem trước mẫu báo cáo: ô Kỳ thành ô Thời gian giống bộ lọc danh sách chứng từ, chọn ngày, tháng, quý, nút nhanh.
- T1097: Nút Hướng dẫn ở màn Cấu hình kế toán chạy tour mới đi qua cả 4 tab Cấu hình chung, Thuế và hóa đơn, Chứng từ, Công thức báo cáo.
- T1096: Công thức báo cáo, khung chọn tài khoản, cửa hàng ở lưới Chi tiết dòng: mã và tên cùng hàng, tìm riêng theo mã, theo tên, kéo giãn cột Mã, tích tiêu đề để chọn tất cả, khung rộng hơn.
- T1095: Hộp Cấu hình cột: cột lấy số từ dòng ghi "Lấy số từ công thức chi tiết dòng", không còn đếm thành phần; cột đang chọn có đổ bóng.
- T1094: Hộp Cấu hình cột: cột đang chọn tô nền xanh nhạt thay vạch màu bên trái; công tắc hiện cột chỉ còn ở danh sách bên trái; dòng "Đang lấy số từ N thành phần" đóng khung cho dễ thấy.
- T1093: Hộp Cấu hình cột chỉ còn nút "+ Thêm cột". Cột đã gắn thành phần ở lưới Chi tiết thì không gõ công thức cột; cột đã có công thức cột thì ô Cột số ở lưới báo đỏ "đã khai báo công thức cột".
- T1092: Hộp Cấu hình cột dễ hiểu hơn: nút "Thêm cột lấy số từ sổ", "Thêm cột tính từ cột khác"; ô "Ký hiệu" đổi thành "Số hiệu cột trên mẫu in" kèm giải thích; dưới tên cột ghi số thành phần đang ghi vào cột.
- T1091: Công thức báo cáo: ô Cột số tự gõ mã cột (mã chưa có thì viền đỏ); nguồn "PS Nợ/Có luỹ kế" đổi tên "PS Nợ/Có đến cuối kỳ"; tiêu đề mỗi cột lọc phủ hai ô Chọn và Pđ, vạch đậm ngăn từng cặp.
- T1090: Dải Tổng tiền ở đáy form chứng từ hiện số âm trong ngoặc (50) như các màn khác.
- T1087: Công thức báo cáo: ô Cột số ở lưới Chi tiết dòng chỉ hiện mã cột (C01, C02).
- T1088: Mẫu gốc B01: tài khoản dư Nợ, dư Có lấy số cuối kỳ bằng 4 dòng (+Dư Nợ đầu năm, −Dư Có đầu năm, +PS Nợ luỹ kế, −PS Có luỹ kế), số đầu năm bằng 2 dòng; tài khoản lưỡng tính giữ 1 dòng.
- T1089: Số âm hiện trong ngoặc, ví dụ (50), ở mọi màn; ô nhập số hiểu "(50)" là -50.
- T1084: Công thức báo cáo: mỗi thành phần ở lưới Chi tiết có ô Cột số (C01..C99), số của cột là tổng các thành phần ghi vào cột đó. Hộp Cấu hình cột có nút "+ Thêm cột số". Dòng Nhập tay nhập riêng từng cột, từng kỳ. Công thức đã sửa trên trình duyệt trở về mẫu gốc.
- T1085: Công thức báo cáo: cột lọc "Lý do tăng giảm" đổi thành "Lý do nghiệp vụ", chọn theo danh mục lý do thu, chi.
- T1086: Mẫu gốc B01, B02, B03 theo TT99 và TT133 chép công thức từ phần mềm cũ, mã dòng theo Thông tư 99/2025. B02, B03 có cột kỳ trước.

## 18/12/2026

- T1078–T1080: Công thức báo cáo: bảng Chỉ tiêu và Chi tiết dòng chung một khung kéo giãn hết màn, có vạch kéo chia trên dưới. Menu Kiểu dòng mở sát nút. Cột Công thức dòng chỉ hiện ở dòng kiểu Công thức dòng. Bảng dưới đổi tên Chi tiết dòng, bỏ cột Ghi chú. Ô Kỳ ở Xem trước báo cáo có khung, ngăn Lịch sử hẹp lại.
- T1081, T1083: Công thức báo cáo: 21 cột lọc (đối tượng, quỹ, hàng hoá, kho...) tính thật khi Xem trước báo cáo. Ô Nguồn số liệu có thêm Dư Nợ, Dư Có đối tượng đầu kỳ.
- T1077: Cấu hình kế toán › Công thức báo cáo: khai công thức theo lưới. Lưới trên là chỉ tiêu, chọn một dòng thì lưới dưới hiện các thành phần với nguồn số liệu, tài khoản, cột lọc. Nút Xem trước báo cáo mở bản in đủ báo cáo với số liệu mẫu.
- T1076: Form chứng từ, danh mục, bảng giá: nút Lưu thành nút xanh, nằm ngoài cùng bên phải. Lưu và thêm thành nút viền, đứng trước.

## 17/12/2026

- T1075: Báo cáo kiểm kê trên điện thoại: mặt hàng có cả thừa lẫn thiếu hiện chênh lệch sau khi bù trừ, vd thừa 2, thiếu 1 thì hiện Thừa 1.
- T1074: Báo cáo kiểm kê trên điện thoại: bấm mở một mặt hàng thì thấy lần lượt Tồn hệ thống, Số lượng thừa, Số lượng thiếu, Tồn thực tế.

## 16/12/2026

- T1073: Gói Standard, phiếu chi tiết Bán hàng POS hiển thị như gói Plus: thanh Thanh toán, đầu phiếu có Thông tin VAT, Lý do nghiệp vụ, không có nút Thu tiền ngay. Cột Khách hàng lấy theo khách trên bill POS.
- T1072: Danh mục tài khoản: mặc định theo dõi theo đối tượng, công việc, thành phẩm, vật tư đổi theo bảng mới (vd 141, 3411 theo đối tượng; 621, 622, 627x theo công việc và thành phẩm). Chứng từ gói Pro bắt chọn theo mặc định mới.
- T1071: Chi phí chờ phân bổ, menu Thêm mới: hai mục đổi tên thành Thẻ chi phí phân bổ và Thẻ chi phí phân bổ đầu kỳ.
- T1070: Chứng từ bán hàng lập tay: công tắc Xuất định lượng đổi tên thành Xuất kho BH.
- T1069: Số chứng từ mặc định dạng PT2610-00001. Đổi ký hiệu: Hoá đơn mua hàng MDV, Hoá đơn bán hàng BDV, Phiếu chi ngân hàng BN, Hàng bán trả lại TLB, Trả lại hàng mua TLM, thẻ tài sản cố định TS, thẻ chi phí phân bổ TCP, thẻ đầu kỳ TDK.
- T1069: Cấu hình kế toán, tab Chứng từ: bỏ bớt loại chứng từ không cần đánh số, thêm Thẻ chi phí phân bổ đầu kỳ. Màn Bán hàng nội bộ đổi tên gọn. Mua hàng nội bộ, Nhập điều chuyển mặc định Chưa ghi sổ khi thêm mới. Thêm Xuất điều chuyển (XNB), Nhập điều chuyển (NNB) vào danh sách đánh số.

## 14/12/2026

- T1063: Gói Pro, Công thức báo cáo chuyển vào Cấu hình kế toán, thẻ đứng sau Chứng từ. Menu Hệ thống không còn mục Công thức báo cáo.
- T1064: Gói Pro, hộp Cấu hình cột: kéo thả để đổi thứ tự cột.
- T1065, T1066: Gói Pro, trình sửa công thức báo cáo: bỏ số từng khoản ở khu Cộng, Trừ; bảng xem thử cuộn ngang khi nhiều cột; danh sách dòng ở công thức dòng tổng có nút Xem thêm, Thu gọn.
- T1067: Gói Pro, trình sửa công thức báo cáo: lọc khoản theo quỹ, đối tượng, tài khoản ngân hàng… bằng hộp chọn có ô tìm.
- T1062: Gói Pro, Trung tâm báo cáo: báo cáo thường có nút Cấu hình cột, thêm cột tính từ các cột số (vd PSN − PSC). Cột tính chỉ hiện trên màn hình.
- T1061: Gói Pro, Công thức báo cáo: khung sửa công thức bên trái, bảng xem thử bên phải, kéo vạch giữa để đổi độ rộng. Dòng tổng có bảng nút chèn mã dòng, phép tính và báo lỗi ngay khi gõ.

## 13/12/2026

- T1057, T1059: Gói Pro, Hệ thống › Công thức báo cáo (màn tạm): sửa công thức B01, B02, B03 theo từng dòng, kiểm lỗi trước khi lưu, xem lịch sử sửa, tạo báo cáo quản trị riêng với cột kỳ và cột phép tính. Báo cáo tự tạo mở ở Trung tâm báo cáo.
- T1053: Trang chủ điện thoại Plus, Pro: nút mũi tên mở báo cáo ở 5 thẻ số liệu nằm sát góc trên bên phải thẻ.
- T1046: Điện thoại, Chức vụ và phân quyền vẽ lại: chọn chức vụ ở ô thả xuống, tìm tính năng, mỗi phân hệ một thẻ, hàng "Cấu hình theo phân hệ" bật tắt cả cột, công tắc theo từng tính năng như web.
- T1047: Điện thoại gói Standard, Khoá sổ giống web: chọn năm, cửa hàng, 12 tháng kèm trạng thái, khoá, mở khoá từng tháng và hàng loạt, xem lịch sử.
- T1049: Điện thoại gói Plus, Pro, trang chủ: thẻ Doanh thu rộng hết hàng, 4 thẻ còn lại chia 2 cột, có icon và nút ↗ mở báo cáo chi tiết.
- T1051: Điện thoại gói Plus, Pro: biểu đồ Kết quả kinh doanh, Thu chi cùng màu với web.
- T1052: Trang chủ gói Plus, Pro: bảng Doanh thu theo kênh, Cơ cấu chi phí, Tiền và ngân hàng còn 3 dòng và dòng Tổng cộng.
- T1050: Điện thoại: bỏ mục Cấu hình kế toán, cấu hình làm trên máy tính.
- T1048: Thông tin đơn vị và hộp Thông tin kê khai: sửa được mã số thuế, sửa khác bản đã khai thì có dòng nhắc.
- T1045: Điện thoại gói Plus, danh mục Quỹ tiền: thẻ thẳng hàng, số dư ban đầu ở dòng dưới tên, mũi tên nằm giữa thẻ.
- T1044: Điện thoại, Bảng giá: màn chi tiết vuốt lên xuống được, hết cắt mất các mặt hàng cuối.
- T1044: Điện thoại, Bảng giá: thẻ danh sách ghi tên bảng, mã ở dòng dưới, thời gian áp dụng, đối tượng áp dụng, icon nét mảnh. Màn chi tiết có khối thông tin (loại, thời gian, áp dụng cho, cửa hàng, trạng thái) và khối Chi tiết giá: mỗi mặt hàng ghi mã, đơn vị tính, VAT, giá gồm thuế, giá trước thuế. Đáy có Đóng, Sửa.
- T1043: Điện thoại, danh mục Đối tượng, Kho: tên dài nằm cùng hàng với số thứ tự, tối đa 2 dòng, dài hơn thì cắt "…".
- T1042: Điện thoại, mọi danh mục: bấm một dòng mở màn xem có Đóng, Sửa. Bấm Sửa mới vào form, đáy còn Đóng, Lưu. Đóng khi đang sửa thì quay về màn xem, có thay đổi thì hỏi trước. Nút Xoá thành icon thùng rác ở đầu màn xem.
- T1041: Điện thoại, form Đối tượng: nút Tổ chức / Cá nhân nằm hàng riêng dưới Thông tin chung, hết rớt dòng.

## 09/12/2026

- T1040: Màn Quy trình gói Plus và Pro đổi sang kiểu bước có đánh số như gói Standard: mỗi bước một cột, ô có mô tả ngắn, nút + lập nhanh chứng từ. Bước Sổ sách, báo cáo hiện đủ báo cáo của tab Báo cáo. Bỏ khung Báo cáo bên phải.
- T1038: Tiện ích › Đặt lịch đồng bộ: thêm tab Đồng bộ thu chi; hộp Đặt lịch của tab này có công tắc "Đồng bộ thu chi tổng hợp" (chữ i giải thích). Thanh tab bỏ chip "Lịch tự động" trùng với ô Lịch tự động.
- T1035: Điện thoại gói Standard, báo cáo: tiêu đề màn một dòng; chip lọc chỉ hiện điều kiện đã chọn khác "Tất cả"; bộ lọc sổ quỹ bỏ ô Cửa hàng trùng; số âm kiểm kê màu đỏ; thanh Tổng 3.2.7, 5.2.9, 4.2.3, 5.2.3 có dòng phụ; danh sách báo cáo hiện mã 3.2.7, 3.2.8, 4.2.7, 4.2.8. Sổ trên điện thoại hết rớt dòng ngày đầu kỳ. Sổ S1a, S2a lấy số từ Bảng kê 3.2.8 nên tổng khớp nhau; thuế ngành S2a khớp dòng cộng. Sổ quỹ, sổ ngân hàng mẫu: dòng "Thu …" luôn là phiếu thu.
- T1036: Danh mục tài khoản 1.1: thêm cột Tiền tệ (VND, tài khoản ngoại tệ hiện USD) và 6 cột chi tiết dạng bật tắt (Đối tượng, Vật tư hàng hoá, Công việc công trình, Thành phẩm, Thuế GTGT, TK ngoài bảng); cột Tên tiếng Anh ẩn mặc định, hiện khi xem English; bỏ chữ Đang dùng ở cột Trạng thái, bỏ Cách tính tỷ giá xuất ở form tài khoản. Cấu hình kế toán thêm Tiền tệ chính, mặc định VND; danh mục tiền tệ có sẵn VND, USD, EUR, GBP, JPY, CNY, KRW, SGD, AUD, THB.
- T1033: Điện thoại gói Standard, Kết quả kinh doanh 10.2.3: bấm dòng Doanh thu bán hàng, Chi phí trong tháng, Chi phí phân bổ hàng tháng mở ra từng kênh bán, lý do chi, loại phân bổ; bấm Chi phí NVL mở màn Chi phí NVL. Ô tìm tìm được cả dòng con.

## 08/12/2026

- T1029: Điện thoại gói Standard, Kết quả kinh doanh 10.2.3: thẻ lợi nhuận đủ số kèm % so tháng trước và biên lợi nhuận, hai ô tổng doanh thu, tổng chi phí, mỗi chỉ tiêu ghi % doanh thu và % so kỳ trước; chip So với tháng trước.
- T1030: Điện thoại, sổ doanh thu 3.2.5 (S1a-HKD, S2a-HKD, S1-DNSN) chung một bảng 2 cột vừa màn, tiêu đề ghi ký hiệu sổ, nút Excel bên trái phễu lọc; doanh nghiệp TT58 xem được sổ S1-DNSN.
- T1031: Điện thoại, Bảng kê chi tiết bán hàng 3.2.8 gom hoá đơn theo ngày, bấm mở xem hàng; Mua hàng theo hàng hoá 4.2.8 mỗi mặt hàng một thẻ, chân màn ghi tổng tiền mua hàng.
- T1027: Điện thoại, Bán hàng POS gói Standard: dải cảnh báo số chứng từ chưa xuất kho, bấm mở tấm tích chọn để tạo xuất kho; nút Tạo xuất kho BH chọn cửa hàng, thời gian, tạo lại hết, giữ số phiếu cũ; tấm tiến trình, kết quả; nhãn Chưa xuất kho, Đã xuất kho, Không phát sinh trên từng dòng.
- T1028: Tổng hợp nhập kho, Chi tiết nhập kho chỉ lên loại phiếu nhập của gói đang dùng. Standard: Nhập mua, Nhập điều chỉnh. Plus thêm Nhập kho, Nhập điều chuyển, Khách trả lại. Pro thêm Nhập mua sơ chế, Mua nội bộ, Nhập sơ chế, Nhập sản phẩm.
- T1026: Gói Pro, trả lại hàng bán hạch toán qua Tk công nợ, hoàn tiền sinh phiếu chi riêng; mua nội bộ hạch toán Tk công nợ 336.
- T1026: Gói Pro, bán hàng (POS, lập tay, hoá đơn, nội bộ) và mua hàng hạch toán qua Tk công nợ, không qua Tk thanh toán; thu, chi tiền ngay sinh phiếu thu, phiếu chi có bút toán riêng cùng Tk công nợ. Đồng bộ máy POS tự thêm khách mới vào Danh mục đối tượng; Tham chiếu của Xuất bán POS hiện phiếu thu thanh toán sau; sửa bấm số phiếu thu ở Bán hàng ra màn Thêm mới.

## 07/12/2026

- Gói Pro, Danh mục Lý do nghiệp vụ: cập nhật Tài khoản mặc định theo bảng rà soát (Thu tiền bán hàng và Khách hàng đặt cọc 131, Đi vay 3411, Chi nhóm 6427 và 6428, Phí ngân hàng và Trả lãi vay 635, Chi phí tài sản cố định 6424, Chi tiền nộp thuế 3334, Cho vay 1283, Xuất huỷ và Xuất dùng nội bộ 6422...). Lý do Chi tiền khác (Không đưa vào chi phí) để trống; Chi phí tài sản cố định tích Là chi phí.
- Kho gói Plus, Pro: Nhập kho đứng trước Nhập điều chuyển; tab Chứng từ kho chuyển xuống đứng ngay trước Tính giá vốn.

## 06/12/2026

- T1025: Gói Pro, Tổng hợp › Kết chuyển làm thật: chọn kỳ theo Cấu hình chung (tháng, quý, năm), Chạy kết chuyển sinh mỗi bút toán một chứng từ ở Chứng từ khác (lý do Kết chuyển cuối kỳ, ngày cuối kỳ), Xoá kết chuyển, Xem báo cáo, Thiết lập bút toán (thêm, sửa, xoá, Active) theo TT99, TT133.
- Gói Pro, Tổng hợp: thêm tab Chứng từ khác sau Chứng từ tổng hợp. Form như phiếu thu, Lý do nghiệp vụ bắt buộc (lý do cấu hình sẵn cho màn này). Lý do có định khoản sẵn thì tự điền TK Nợ, TK Có; lý do Nghiệp vụ khác thì tự định khoản Nợ, Có và chi tiết đi kèm tài khoản.
- T1024: Gói Pro, Thuế GTGT: Kê khai mua vào, bán ra lấy từ chứng từ gốc có hoá đơn (hoá đơn, phiếu mua hàng, phiếu chi có hoá đơn, bán hàng lập tay, Excel, POS), mỗi dòng hàng một dòng kê khai, hàng KCT, thuế 0% vẫn kê khai; số chứng từ bấm mở chứng từ gốc. Bỏ nút Thêm mới, Đồng bộ lại; Excel, Tuỳ chỉnh cột, Thao tác hàng loạt lên hàng lọc; có tổng Tiền trước thuế; bộ lọc thêm Số hoá đơn, Ký hiệu HĐ, Hàng hoá; thêm 4 phiếu chi mẫu có hoá đơn.
- T1022: Chứng từ bán hàng tự lập đã xuất hoá đơn điện tử (không sửa, xoá được): nút Trả hàng ra chân phiếu bên phải, cạnh nút ba chấm, không còn nằm trong menu ba chấm.
- Gói Pro: menu Kê khai thuế đổi tên thành Thuế GTGT (thanh bên, tìm kiếm, điện thoại). Các gói khác giữ tên cũ.
- T1021: Danh sách Chi phí chờ phân bổ thêm cột Lý do nghiệp vụ và ô lọc Lý do nghiệp vụ. Tab Chi tiết gói Plus, Pro thêm cột và ô lọc Mã CCDC; gói Pro thêm cột TK chi phí trả trước, TK chi phí và ô lọc TK chi phí trả trước.
- T1020: Phiếu Bán hàng POS gói Plus, Pro: trường Địa chỉ đổi thành Thông tin VAT (tên đơn vị mua trên hoá đơn VAT); Khách hàng hiện theo bill POS, mặc định Khách lẻ POS, đơn công nợ hiện khách nợ; khối Chứng từ rộng vừa đủ để ngày không bị cắt.
- T1017, T1018, T1019: Điện thoại gói Plus, Pro, trang chủ có ô kỳ (vd T10/2026) cạnh ô cửa hàng thay cho hai ô Năm, Tháng, ô cửa hàng giãn hết hàng, nút Xem lại hướng dẫn ở đầu thẻ Thao tác nhanh. 8 thẻ biểu đồ có nút mũi tên mở báo cáo của tháng đang xem như trên web. Tab Nghiệp vụ, Báo cáo, Khác dùng dải màu đầu trang như trang chủ.
- T1016: Điện thoại gói Standard, trang chủ gộp ô Năm, Tháng thành một ô kỳ (vd T10/2026), chọn năm và tháng trong một bảng. Ô cửa hàng rộng hơn để hiện đủ tên. Nút Xem lại hướng dẫn chuyển xuống đầu thẻ Thao tác nhanh, tên công ty hiện dài hơn.
- T1015: Gói Standard, form Danh mục hàng hoá bỏ ô Giảm thuế theo quy định trên web và điện thoại.

## 04/12/2026

- T1014: Bán hàng POS bỏ cột tích chọn. Nút Tạo xuất kho BH mở hộp chọn cửa hàng và thời gian bán, rồi tạo lại phiếu xuất kho cho mọi hoá đơn trong khoảng đó, ghi đè phiếu đã có, thanh tiến trình theo từng cửa hàng (cả 3 gói).
- T1013: Gói Plus có phân hệ Tiện ích với tab Đặt lịch đồng bộ: 3 tab nhỏ Đồng bộ bán hàng, Đồng bộ kho, Hoá đơn đầu vào, mỗi tab có nút Đặt lịch và lịch sử chạy. Bỏ tab Quy trình ở Tiện ích.

## 03/12/2026

- T1012: Điện thoại gói Standard, xem phiếu Xuất kho bán hàng mỗi hàng một thẻ gọn: tên, mã, số lượng xuất kèm ĐVT, không lặp dòng.
- T1011: Điện thoại gói Standard, danh sách Xuất kho bán hàng bỏ nút Thêm phiếu và số tiền, bên phải mỗi dòng ghi số chứng từ bán hàng tham chiếu.
- T1008: Gói Standard, Hướng dẫn nhanh màn Bán hàng POS bỏ các bước Đồng bộ, thêm bước tích hoá đơn rồi bấm Tạo xuất kho BH.

## 02/12/2026

- T1010: Trang chủ gói Standard, Thao tác nhanh trả về 5 nút Thu tiền, Chi tiền, Mua hàng, Kiểm kê, Kê khai thuế (web và điện thoại).
- T1009: Bán hàng POS, tích cả chứng từ đã xuất kho rồi bấm Tạo xuất kho BH thì hỏi xác nhận, đồng ý thì tạo lại phiếu xuất kho, giữ số phiếu cũ (cả 3 gói).
- T1007: Danh sách Bán hàng POS, nút Tạo xuất kho BH chỉ bấm được khi đã tích chứng từ, bấm hiện modal đếm số hóa đơn đã xong. Modal chứng từ chưa xuất kho có cột tích và nút tạo. Gói Standard, tab Xuất kho bán hàng bỏ nút Tạo xuất kho bán hàng, phiếu ghi chú Xuất kho hàng bán thẳng.
- T1006: Thẻ chi phí phân bổ dư đầu kỳ có ô Lý do nghiệp vụ bắt buộc, chọn trong các lý do phân bổ nhiều kỳ (web và điện thoại). Điện thoại: thẻ ghi tăng hiện lý do lấy từ chứng từ gốc.
- T1005: Thẻ chi phí phân bổ có ô Lý do nghiệp vụ lấy từ chứng từ gốc. Thẻ mẫu có chứng từ gốc đúng nội dung (phiếu chi, uỷ nhiệm chi) với lý do Chi phí chờ phân bổ hoặc Chi tiền thuê nhà.
- T1004: Gói Standard, phiếu Bán hàng POS có dòng Tham chiếu, bấm mở phiếu Xuất kho bán hàng của đơn.
- T1003: Gói Standard, Xuất kho bán hàng không hiện Giá vốn, Tiền vốn, Mã công thức, Tổng tiền (web và điện thoại). Dòng Tổng cộng của phiếu có tổng số lượng xuất.
- T1002: Danh sách Thu chi, Bộ lọc nâng cao có thêm ô Quỹ tiền (web và điện thoại); chuyển quỹ khớp cả Từ quỹ, Đến quỹ.
- T1001: Danh sách Bán hàng POS có cột chọn, cột Trạng thái xuất kho, nút Xuất kho BH và dòng cảnh báo chứng từ chưa xuất kho (bấm xem lý do). Tab Xuất kho định lượng đổi tên Xuất kho bán hàng, mở cho gói Standard, số phiếu XBH. Gói Standard bỏ nút Đồng bộ lại ở danh sách này.
- T1000: Chi phí NVL (gói Standard, kiểm kê định kỳ): nút Kiểm kê ngay trong ô Tồn cuối kỳ nằm dưới chữ Chưa kiểm kê cuối kỳ, không còn tràn ra ngoài ô.
- T997: Gói Standard, danh sách Bán hàng POS bỏ cột Số chứng từ, cột Mã hóa đơn đứng đầu dạng #ABCDE, bấm mở phiếu. Thu chi cột Tham chiếu của phiếu thu từ đơn POS cũng ghi #ABCDE.
- T998: Nhập xuất tồn luôn xem một kho: đứng ở cửa hàng nào tự chọn kho của cửa hàng đó, Tất cả cửa hàng thì chọn kho đầu tiên. Bấm mã hàng sang Thẻ kho ra số ngay, không hỏi điều kiện.
- T999: Ô Kho ở các báo cáo kho chỉ liệt kê kho của cửa hàng đang chọn; đổi cửa hàng thì bỏ kho của cửa hàng cũ. Áp cả điện thoại.

## 01/12/2026

- T945: Chi phí hoạt động, Chi phí NVL (gói Standard): thẻ tổng gọn một hàng, số tổng và % trên doanh thu bên trái, ô tiền mặt, ngân hàng hoặc tồn đầu, mua, tồn cuối bên phải; giải thích cách tính chuyển vào dấu i cạnh nhãn; bảng thêm cột STT. Hộp chi tiết NVL bỏ ô tóm tắt, thêm dòng Cộng.
- T996: Hệ thống, Cấu hình kế toán, tab Chứng từ làm lại: hàng tab dính khi cuộn, danh sách loại chứng từ có ô tìm và nhóm thu gọn, bỏ cột giữa, thêm bảng số chứng từ theo cửa hàng. Sửa cách đánh số mở hộp nổi, kéo thả đổi thứ tự thành phần, đặt cách đánh số riêng cho từng cửa hàng.
- T996: tab Chứng từ: danh sách loại chứng từ có mã tiền tố, dòng đang chọn có vạch màu; ô Áp dụng cho ghi Chung, Riêng dạng thẻ cạnh tên cửa hàng; bảng số theo cửa hàng có số liệu mẫu trong kỳ, số tiếp theo trên phiếu nối đúng dãy đó.
- T996: hộp Sửa cách đánh số: chọn một cửa hàng thì cạnh ô Áp dụng cho có hai nút Dùng cách chung, Đặt cách riêng. Dùng cách chung thì bảng thành phần chỉ xem; bỏ nút Dùng lại cách chung.
- T995: Công thức chế biến (Plus, Pro): bảng nguyên vật liệu chia cột cân đối, ô Cửa hàng áp dụng và Kênh áp dụng hiện thẻ tên có nút x, bảng chọn có nút Bỏ chọn tất cả, ô Mã công thức và Mô tả cao bằng các ô khác.

## 30/11/2026

- T994: Công thức chế biến: gói Pro dùng chung màn gói Plus. Form chi tiết gom thành một thẻ hai phần (Công thức, Phạm vi áp dụng), bảng nguyên vật liệu có cột #, dòng đếm cuối bảng, bỏ hàng lọc; đơn vị tính in dạng "Tô - TO".
- T993: Khoá sổ, Mở khoá hàng loạt (gói Standard): hộp gọn còn ô Cửa hàng, ô Tháng và lý do; ô Tháng chỉ có các tháng chọn được theo cửa hàng đã chọn; thân hộp thẳng lề với tiêu đề.
- T992: Danh mục Lý do nghiệp vụ: cột Nguồn FABi, Hệ thống, Thủ công; Dùng cho theo loại chứng từ (Xuất huỷ, Xuất khác, Xuất kho định lượng, Xuất điều chuyển, Nhập điều chuyển, Xuất bán, Hoá đơn bán hàng, Bán hàng nội bộ...); lý do FABi, Hệ thống giữ tích Dùng cho mặc định; chỉ lý do Thủ công xoá được; hai ô Chi phí luôn hiện. Nhóm lý do bỏ Dùng cho, Số lý do. Phiếu bán gói Pro, chế độ xem, hiện Lý do nghiệp vụ.
- T991: Danh mục: hiện lại tab Công thức chế biến ở gói Plus và Pro. Gói Pro dùng màn công thức của Kho.
- T990: Hệ thống, Cấu hình kế toán (gói Standard): chỉ còn tab Cấu hình chung. Tab Thuế và hóa đơn, Chứng từ chỉ có ở Plus, Pro.
- T989: Kho (gói Standard): bỏ tab Chứng từ kho, tab này chỉ có ở Plus, Pro.
- T988: Trang chủ gói Standard, Thao tác nhanh mặc định: Thu tiền, Chi tiền, Mua hàng, Xuất huỷ, Xuất khác, Kiểm kê (bỏ Kê khai thuế). Gói Plus, Pro: bấm logo hoặc Trang chủ vào Tổng quan trước, không còn vào Bàn làm việc.
- T986: Bán hàng POS (gói Standard): chi tiết phiếu bỏ cột Giá vốn, Tiền vốn và bút toán giá vốn 632 ở tab Hạch toán.
- T985: Bán hàng POS (gói Standard): đầu phiếu 3 khối thẳng hàng, các ô đôi cùng cột, tiêu đề và dòng ô các khối cùng hàng.
- Đồng nhất tên Xuất bán POS thành Bán hàng POS ở cột Loại chứng từ, ô lọc, Xuất kho định lượng, báo cáo kho, điện thoại.
- T984: Xuất bán POS: bỏ nhãn trạng thái (Chưa ghi sổ, Đã đồng bộ) ở đầu phiếu, phiếu có mặt ở đây là đã đồng bộ từ FABi.
- T984: Xuất bán POS (Plus, Pro): đầu phiếu chia 4 khối, Số hoá đơn có mắt xem hoá đơn điện tử, bảng Hàng bán thêm cột Kho xuất sau cột #.
- T983: Xuất kho định lượng: đầu phiếu thêm Lý do nghiệp vụ "Xuất kho định lượng cho bán hàng" (lý do hệ thống, TK 632, không xoá, chỉ xem) cùng dòng Ghi chú; gói Pro chi tiết thêm cột Tk chi phí, Tk kho, Công việc (theo kho xuất), Thành phẩm (mã món), cột Món bán đổi thành Tên món bán; Tham chiếu bỏ phiếu thu.
- T982: Bán nội bộ (gói Pro): chi tiết thêm cột TK doanh thu, TK GVHB, TK g.giá, TK c.khấu, chọn thuế suất bằng bàn phím; đầu phiếu có Kho nhận, Cửa hàng nhận tự theo kho, Kênh bán Nội bộ; luôn Chưa thanh toán; lưu xong tự sinh phiếu Mua nội bộ (menu Mua hàng, tab sau Mua qua sơ chế) ở trạng thái Chờ nhập, bấm Nhập kho; hai phiếu tham chiếu nhau.
- T982: Bán nội bộ, Mua nội bộ: Công việc của dòng tự lên theo Kho xuất, Kho nhập; lưu Bán nội bộ kiểm chi tiết đi kèm tài khoản.
- T982: Danh mục Lý do nghiệp vụ có hai lý do hệ thống Bán hàng, Bán hàng nội bộ (không xoá, không cần tài khoản, tích Chi phí); chứng từ bán mặc định lý do này, không hiện trên form.
- T982: Đầu phiếu Xuất bán POS cùng cỡ chữ với chứng từ bán hàng lập tay.
- T982: Mỗi cửa hàng là một đối tượng nội bộ trong Danh mục đối tượng (công nợ 136); đồng bộ cửa hàng tự sinh thêm.
- T982: Phiếu thu, chi sinh từ chứng từ bán, mua hạch toán Nợ quỹ / Có công nợ (131, 136) hoặc Nợ công nợ (331, 336) / Có quỹ; thay cho Có 5111 trước đây.

## 29/11/2026

- T972: Bán hàng: nút Đồng bộ lại chỉ còn ở Xuất bán POS; danh sách Hoá đơn bán hàng, Bán nội bộ, Hàng bán trả lại không có nút này.
- T981: Trang chủ gói Plus, Pro (web): mỗi thẻ có icon ↗ góc phải, bấm mở báo cáo liên quan đúng tháng đang xem.
- T980: Trang chủ gói Plus, Pro (web, điện thoại): danh sách nợ quá hạn trong thẻ Công nợ hiện tên đầy đủ, số tiền và số ngày quá hạn ở dòng dưới.
- T979: Trang chủ gói Plus, Pro (web): biểu đồ Kết quả kinh doanh 13 tháng, Thu chi 13 tháng chữ nhỏ lại, cột mảnh hơn.
- T977: Trang chủ gói Plus, Pro (web): bảng Kết quả kinh doanh theo cửa hàng chữ và số to hơn, cột Cửa hàng hẹp lại cho các cột số rộng ra.
- T976: Trang chủ gói Plus, Pro (web, điện thoại): thẻ Công nợ phải thu và phải trả bỏ dòng Phải thu trừ phải trả, các dòng đầu kỳ, phát sinh, cuối kỳ thấp hơn. Dưới mỗi bên thêm 3 đối tượng nợ quá 30 ngày kể từ ngày phát sinh (tính tới cuối tháng đang xem), số đối tượng, tổng tiền và nút Xem tất cả mở báo cáo công nợ.
- T975: Trang chủ gói Plus, Pro (web, điện thoại): thêm thẻ Tồn kho cạnh Lợi nhuận, giá trị tồn cuối kỳ theo giá vốn bình quân, đếm số mặt hàng Hết hàng, Dưới ngưỡng, Trong ngưỡng, Vượt ngưỡng, Khác theo định mức tồn. Màn Định mức tồn kho khai đủ mọi kho, tồn hiện tại lấy từ nhập xuất tồn.
- T974: Chi tiết Xuất bán POS (web, điện thoại): bỏ ô Cửa hàng ở nhóm Đơn hàng POS vì trùng nhãn cửa hàng đầu phiếu, Ghi chú lên thay chỗ.
- T973: Trang chủ gói Plus, Pro (web, điện thoại): bỏ thẻ Chi phí NVL 13 tháng.
- T972: Gói Pro, Hoá đơn bán hàng: form như chứng từ bán hàng lập tay nhưng không có Kho xuất, không xuất kho định lượng, không ghi giá vốn; gõ thẳng Thành tiền (bán dịch vụ không cần mã hàng), chọn Thành phẩm trên dòng; bỏ nút Đơn giá bao gồm thuế, cột Phí dịch vụ, Theo dõi tồn kho. Đơn vị bật Xuất hoá đơn điện tử từ chứng từ bán hàng thì có công tắc Xuất HĐĐT, tắt thì thay bằng ô Lập kèm hoá đơn nhập tay số, ký hiệu, ngày hoá đơn (cả bán hàng lập tay). Bán hàng, Xuất bán POS: hàng theo dõi tồn kho ghi giá vốn ngay trên chứng từ, thành phẩm không theo dõi tồn đi qua Xuất kho định lượng (gói Pro lấy cả chứng từ lập tay). Bán nội bộ có TK công nợ 136, TK thuế, cột TK doanh thu và hạch toán theo từng dòng. Mọi ô chọn danh mục có nút Bỏ chọn. Ghi chú đầu phiếu mua, bán cách đều các ô trên. Chỉ bản web.
- T969: Chứng từ bán hàng gói Pro: Cấu hình chứng từ, mục Bán hàng có công tắc Đơn giá mặc định bao gồm thuế; chứng từ mới tự tích theo cấu hình, tắt được ở từng phiếu. Đơn giá gồm thuế thì hạch toán, dải tổng, hoá đơn điện tử đều bóc tách thuế (doanh thu, giảm giá, chiết khấu, phí dịch vụ), tiền thuế giữ nguyên, tổng khớp tiền bán hàng, không gồm phí vận chuyển. Thêm cột Đơn giá trước thuế, Tổng tiền, Tk Gvhb; thuế suất chọn lại từng dòng, gõ để tìm. Gói Pro chỉ có thuế khấu trừ. Thiếu khách hàng, công việc, thành phẩm theo tài khoản thì không lưu, báo lỗi rồi nháy đúng ô. Gõ dấu chấm hoặc phẩy ở ô số đều thành dấu thập phân theo cấu hình.
- T971: Gói Pro: menu Bán hàng giống gói Plus. Tab Xuất bán POS đổi tên thành Bán hàng, có tab con Tất cả, Đồng bộ từ POS, Lập thủ công; bỏ tab Bán hàng lập tay riêng. Chỉ bản web.
- T970: Danh mục: thêm nhóm công việc CH (Bộ phận của cửa hàng), Khác và công việc Bar, Bếp, Văn phòng; kho bar, bếp mặc định công việc Bar, Bếp; form Kho gọn lại (bỏ Liên hệ, Thương hiệu); tạm ẩn Mục chi phí, Nhóm mục chi phí, Bút toán tự động và cột Khoản mục chi phí ở chứng từ.
- T968: Cấu hình kế toán chia 3 tab (Cấu hình chung, Thuế và hoá đơn, Chứng từ). Tab Chứng từ: chọn từng loại chứng từ (phiếu thu, chi tách tiền mặt, ngân hàng), cấu hình đi kèm và cách đánh số chứng từ gồm tiền tố, mã cửa hàng, ngày tháng năm, số thứ tự, hậu tố, dấu ngăn, có ví dụ; mỗi loại lưu riêng. Mẫu số hoá đơn chọn 9 mẫu; ký hiệu theo cửa hàng dạng bảng; Tính giá xuất kho chuyển từ Thông tin đơn vị; Quy định làm tròn số nhập số, thêm đơn giá ngoại tệ. Các tab Hệ thống bỏ dòng tên tab lớn. Chỉ bản web.

## 28/11/2026

- T967: Thẻ chi phí phân bổ (Plus, Pro): thêm cấu hình Tự động phân bổ chi phí trả trước; bản Pro thêm TK chi phí trả trước, TK chi phí, Công việc, Sản phẩm trên thẻ, bút toán phân bổ theo dòng thẻ, cảnh báo thẻ cần bổ sung thông tin, tab Tổng hợp và Chi tiết, Bỏ phân bổ kỳ, chặn Phân bổ khi kỳ trước còn tồn
- T965: Chi tiết chứng từ trên web: nút Xoá nằm ngay bên trái nút Sửa, nút Tiện ích đổi thành nút ba chấm dọc bên phải nút Sửa, bấm vào ra Sao chép, Trả hàng, Thanh toán, Xuất Excel và các mục khác. Phiếu không sửa được thì không hiện nút Xoá.
- T962: Gói Pro: nút Giá trị mặc định có thêm ở phiếu thu, chi, báo có, uỷ nhiệm chi, chuyển quỹ, các chứng từ mua hàng, bán hàng, kho (trừ xuất, nhập điều chỉnh). Lập phiếu mới tự điền đối tượng, kho, quỹ, lý do, hình thức thanh toán theo cửa hàng.
- T967: Phiếu mua qua sơ chế: thêm cột Số lượng mua, Đơn giá mua; cột Số lượng đổi tên SL sau sơ chế; Thành tiền = Số lượng mua × Đơn giá mua. Phiếu mua hàng và mua qua sơ chế thêm cột Giá vốn nhập kho = Giá trị nhập kho / số lượng nhập kho. Báo cáo nhập kho lấy SL sau sơ chế, báo cáo mua hàng vẫn theo số lượng, đơn giá mua.
- T963: Gói Standard, màn Chi phí NVL tháng 9: dữ liệu mẫu có cửa hàng Thảo Điền chưa kiểm kê ngày 30/09, nên hiện dải cảnh báo chưa kiểm kê cuối tháng.
- T964: Gói Pro, Phiếu mua hàng, Hoá đơn mua hàng, Hoá đơn bán hàng: TK công nợ (hoặc TK thanh toán) và TK thuế GTGT hiện ở đầu phiếu, tự đổi theo hình thức thanh toán, sửa được, không còn ở từng dòng; Hoá đơn mua hàng cột Tk kho thành Tk chi phí, gợi ý theo lý do nghiệp vụ (lý do phân bổ nhiều kỳ gợi ý TK chi phí trả trước), Diễn giải dòng ăn theo lý do; thẻ phân bổ lập từ hoá đơn lấy thành tiền đã trừ giảm giá, cộng thuế khi thuế tính theo doanh thu.
- T964: Danh mục lý do nghiệp vụ: ô Dùng cho nghiệp vụ chọn một hoặc nhiều (Thu tiền, Chi tiền, Nhập mua, Hoá đơn mua hàng, Nhập kho, Xuất kho; gói Standard chỉ Thu, Chi); sửa lý do được mọi ô trừ Mã, Nguồn, Tên (khi nguồn FABi); gói Standard không đổi Dùng cho khi sửa.
- T961: Gói Pro, Phiếu mua hàng, Hoá đơn mua hàng: thêm cột Tk thanh toán, Tk kho, Tk thuế, hạch toán theo từng dòng hàng; Chi phí mua hàng có ô Đối tượng LQ (trống là NCC tự vận chuyển); Chứng từ tổng hợp ghi phiếu mua trả ngay một lần theo số phiếu mua và phiếu chi, xếp ngày mới nhất lên đầu; thuế suất theo hàng hoá, bỏ cột Số lô, Hạn dùng.
- T960: dashboard nhà hàng Plus, Pro: tooltip biểu đồ hiện lại chấm màu, bám đúng con trỏ; tooltip Chi phí NVL và Hao hụt có thêm số tiền.
- T959: dashboard nhà hàng Plus, Pro: tooltip biểu đồ cùng kiểu gói Standard, biểu đồ 13 tháng thấp gọn hơn, biểu đồ Chi phí NVL cao bằng cột số bên trái, hộp nguồn hao hụt hiện ngay dưới dấu ?; ba khối Doanh thu theo kênh, Cơ cấu chi phí, Tiền và ngân hàng xếp vành khuyên trái, bảng phải.

- T958: dashboard nhà hàng Plus, Pro: tooltip biểu đồ dễ đọc hơn, khối Chi phí NVL cân hai bên, khối Công nợ hết khoảng trống, bảng cửa hàng canh giữa tiêu đề nhóm và bỏ nền xanh dòng đầu.
- T956: Gói Plus, Pro, Trang chủ nhà hàng làm lại theo bản mẫu: thẻ số có biểu tượng và tỷ lệ so với doanh thu, doanh thu theo kênh, cơ cấu chi phí, tiền và ngân hàng vẽ vành khuyên kèm bảng, khối Chi phí NVL thêm 4 ô (hao hụt vượt định mức, tháng vượt định mức, bình quân, cao nhất), bảng cửa hàng tiêu đề 2 tầng. Điện thoại xếp 1 cột, mỗi cửa hàng một thẻ.
- T955: Gói Pro, Phiếu mua hàng: nút Giá trị mặc định cạnh nút Tuỳ chỉnh giao diện. Chủ doanh nghiệp, kế toán trưởng chọn ô cần tự điền (Nhà cung cấp, Kho nhập, Hình thức thanh toán, Diễn giải, Người giao, Kho dòng, Thuế suất) và đặt giá trị cho từng cửa hàng, chép được sang cửa hàng khác. Lập phiếu mới thì ô trống tự điền theo cửa hàng của phiếu. Kế toán viên chỉ xem.

## 27/11/2026
- T954: Điện thoại gói Standard, Chi phí hoạt động: bấm lý do chi sang màn chi tiết lý do, không thả phiếu dưới dòng. Màn này có thẻ tổng tách tiền mặt, ngân hàng, chip lọc, danh sách phiếu bấm mở phiếu chi.
- T953: Gói Standard, màn Chi phí NVL và Chi phí hoạt động: bấm cửa hàng hoặc lý do chi mở hộp chi tiết có ô tóm tắt, lọc từng cột, phân trang, xuất Excel.
- Điện thoại: menu Nghiệp vụ, nhóm Thu chi đổi từ Thu tiền, Chi tiền thành Tiền mặt, Ngân hàng (giữ Chuyển quỹ). Tiền mặt, Ngân hàng có tab Tất cả, Thu tiền, Chi tiền, Báo cáo.
- T952: Danh mục cửa hàng, hộp Thêm cửa hàng từ FABi: chân hộp có thanh khi lấy danh sách và thanh % khi lên sổ, xong mở hộp kết quả.
- T951: Danh mục (nút Đồng bộ FABi) và chứng từ có nút Đồng bộ lại: thanh tiến trình ngay dưới thanh công cụ kèm đồng hồ, xong mở hộp kết quả; đang chạy mà bấm sang màn khác thì hỏi lại.
- T950: Hộp đồng bộ (Xuất bán POS, Tiện ích, Tải hoá đơn đầu vào, Thu chi FABi): thanh % ở chân hộp, nút Huỷ tiến trình, chạy xong mở hộp kết quả thành công, một phần hoặc lỗi có nút Thử lại.
- T949: Gói Pro, danh sách bút toán: lưới luôn hiện khi không có dòng, độ rộng cột cố định khi lọc, cảnh báo tài khoản tổng hợp tính theo kỳ đang xem.
- T949: Gói Pro, danh sách bút toán thêm cột Ghi chú, Đối tượng/Công việc/Thành phẩm/VTHH theo tài khoản và đối ứng, số chứng từ mở chứng từ gốc, giữ trang, lọc, vị trí cuộn khi quay lại, cảnh báo tài khoản tổng hợp kèm nút Chuyển tài khoản (popup Chuyển mã tài khoản theo kỳ, loại chứng từ, có hỏi xác nhận).
- T949: Gói Pro, Chứng từ tổng hợp (10.1.1) đổi thành danh sách bút toán của mọi chứng từ: mỗi cặp Nợ/Có hai dòng, có Số tiền nợ, Số tiền có, Đối tượng, Công việc, Thành phẩm, VTHH nợ/có, Tính chất DEB/CRD, dòng tổng, gom nhóm và Bộ lọc nâng cao.
- T948: Phiếu thu, chi, chuyển quỹ gói Pro: dòng chi tiết có TK Nợ, TK Có (tự lấy theo quỹ, lý do, đối tượng, chọn lại được), kèm cột Đối tượng, Công việc, Thành phẩm, VTHH theo cặp Nợ, Có khi tài khoản theo dõi chi tiết; lưu phải đủ tài khoản và mã chi tiết. Cột Thành tiền đổi thành Số tiền, tạm ẩn cột Khoản mục. Tuỳ chỉnh giao diện thêm Tuỳ chọn chung: Lý do nghiệp vụ hiển thị đầu phiếu.

## 26/11/2026
- T946: Danh mục cửa hàng: nút Tuỳ chỉnh cột nằm cùng hàng nút Đồng bộ lại, khu lọc thấp hơn, thông báo gọn hơn và ghi "gán quỹ" thay "map quỹ".
- T946: Danh mục cửa hàng, hộp Chi tiết cửa hàng: combo Công ty có nút X để bỏ trống công ty; đổi công ty hay bỏ trống thì bấm Lưu mới hỏi xác nhận. Cả xoá lẫn chuyển đều xoá mọi chứng từ đã phát sinh của cửa hàng ở công ty cũ, hộp xác nhận báo rõ bằng chữ đỏ. Xong thì cửa hàng không còn trong danh mục. Cửa hàng đã khoá sổ thì không cho xoá, chuyển.
- T945: Màn Chi phí NVL và Chi phí hoạt động (từ Trang chủ) cùng một khuôn: thẻ tổng số to, % trên doanh thu, mục Cách tính (NVL: Tồn đầu + Mua − Tồn cuối; hoạt động: Chi tiền mặt + Chi ngân hàng), dưới là bảng. Chi phí NVL luôn tính theo báo cáo nhập xuất tồn, bỏ chữ Tạm tính. Tháng chưa kiểm kê hiện dải nhắc có Bỏ qua, Xem chi tiết; Xem chi tiết liệt kê cửa hàng chưa kiểm kê kèm nút Kiểm kê ngày cuối tháng. Bỏ thanh tỷ lệ của T944.
- T943: Điện thoại gói Plus, Pro: Trang chủ tab Quản trị hiện dashboard nhà hàng như web (thẻ Doanh thu, Chi phí NVL, Chi phí hoạt động, Lợi nhuận; kênh; cơ cấu chi phí; tiền và ngân hàng; Kết quả kinh doanh, Thu chi 13 tháng; chi phí NVL, hao hụt so với định mức; công nợ; kết quả theo cửa hàng), số tiền đầy đủ theo đồng.
- T941: Gói Plus, Pro: màn Tổng quan thay bằng dashboard nhà hàng: thẻ Doanh thu, Chi phí NVL, Chi phí hoạt động, Lợi nhuận; doanh thu và biên LN gộp theo kênh; cơ cấu chi phí; tiền và ngân hàng; Kết quả kinh doanh và Thu chi 13 tháng; chi phí NVL và hao hụt NVL so với định mức cửa hàng; công nợ phải thu, phải trả; kết quả theo cửa hàng. Số tiền hiện đầy đủ theo đồng, rê chuột vào biểu đồ xem từng tháng, chọn năm, tháng trên hàng tab, có dải Thao tác nhanh.
- T944: Màn Chi phí NVL tháng (từ Trang chủ) hiện công thức thành 4 thẻ: Tồn đầu kỳ + Mua trong tháng − Tồn cuối kỳ = Chi phí NVL. Thẻ Chi phí NVL có thanh % trên doanh thu. Cột Tỷ lệ trên doanh thu có thanh màu: dưới 35% xanh, 35–40% vàng, trên 40% đỏ. Điện thoại xếp các thẻ theo chiều dọc.

## 25/11/2026
- T940: Lý do nghiệp vụ, Bảng giá không còn nút Xoá. Muốn ngừng dùng thì tắt Đang sử dụng. Form Bảng giá web có công tắc Trạng thái, điện thoại có ô Đang sử dụng và dòng Trạng thái khi xem.
- T937: Gói Standard, Cấu hình kế toán không còn bật tắt Giảm thuế GTGT. Giảm thuế theo cấu hình trên FABi; gói Plus, Pro mới tự chọn nghị quyết, % giảm, hiệu lực.
- T938: Gói Plus, Pro: Danh mục cửa hàng thêm cột Định mức chi phí NVL (%) và Định mức hao hụt (%) theo từng cửa hàng, nhập ở bảng hoặc trong hộp Chi tiết cửa hàng (có nút Lưu).
- Điện thoại: menu Nghiệp vụ tách Thu chi thành Thu tiền, Chi tiền, Chuyển quỹ. Thu tiền, Chi tiền có tab Tất cả, Tiền mặt, Ngân hàng, Báo cáo; Chuyển quỹ hiện thẳng danh sách chuyển quỹ và tab Báo cáo.
- Điện thoại gói Plus: Số dư ban đầu có 2 mục Tồn kho ban đầu và Dư quỹ tiền. Tồn kho ban đầu khai theo từng kho của cửa hàng đang chọn, chỉ hiện hàng có tồn đầu, phễu lọc theo kho và hàng hoá, thẻ hàng như thẻ xem phiếu. Dư quỹ tiền mở Danh mục Quỹ tiền.
- T936: Gói Plus, chứng từ bán hàng lập thủ công có công tắc Xuất định lượng (bật thì lưu xong tạo luôn phiếu xuất kho định lượng), nút Tạo xuất kho định lượng cho chứng từ chưa có phiếu, số phiếu ở Tham chiếu. Danh sách Xuất kho định lượng hiện thêm phiếu Xuất bán hàng, có số chứng từ bán hàng, và cảnh báo cả món của chứng từ thủ công chưa xuất định lượng. Danh sách Bán hàng thêm lọc Trạng thái xuất HĐĐT, Trạng thái xuất kho định lượng.
- Điện thoại, màn Báo cáo: tên nhóm ngắn (Bán hàng, Mua hàng, Tổng hợp, Sổ sách TT58). Tổng hợp bán hàng ghi Tổng cộng ở chân. Thẻ kho có lọc Kho và Hàng hoá bắt buộc, mỗi ô chọn một.
- T929: Điện thoại gói Plus, danh sách Nhập kho, Xuất huỷ, Xuất khác, Điều chuyển, Điều chỉnh hiện số tiền từng phiếu và Tổng cộng như Nhập mua. Kiểm kê giữ như cũ. Chứng từ tổng hợp dùng khung danh sách chuẩn, dòng phụ là diễn giải. Form lập Xuất, Nhập điều chuyển có thẻ đầu Ngày, Số phiếu, Từ kho, Đến kho, Diễn giải, chân Tổng tiền, Huỷ, Lưu phiếu.
- T930: Điện thoại gói Plus, xem phiếu kho và Chứng từ tổng hợp như phiếu Nhập mua: tiêu đề tên phiếu và số, thẻ đầu Tổng giá trị (CTTH: Tổng tiền), Thông tin chung nhãn trái giá trị phải, CTTH mỗi bút toán một thẻ. Chân có Xoá và Sửa phiếu, Điều chỉnh vẫn không có chân.
- T931: Điện thoại gói Plus, lập Nhập kho, Xuất huỷ, Xuất khác như phiếu Nhập mua: thẻ đầu Ngày, Số phiếu, Kho, Người thực hiện hoặc Người nhận, Diễn giải; thẻ mặt hàng, Tổng cộng, chân Tổng tiền, Huỷ, Lưu phiếu. Không hỏi quỹ khi lưu. Chứng từ tổng hợp mỗi bút toán một thẻ Diễn giải, TK Nợ, TK Có, Số tiền, có nút Thêm bút toán.
## 25/11/2026
- T935: Danh sách Xuất kho định lượng thêm cột Kênh bán, Mã đơn POS. Nút Tạo xuất kho định lượng: xuất bổ sung món thiếu hoặc tạo lại toàn bộ theo cửa hàng, thời gian, nhóm món, món; có bước xác nhận và thanh tiến trình. Dải cảnh báo món chưa tạo xuất kho định lượng hiện từ đầu, tạo lại toàn bộ chỉ làm số món thiếu giảm hoặc giữ nguyên.

## 24/11/2026
- T934: Báo cáo mới Bảng kê chi phí phân bổ nhiều kỳ (phân hệ Tổng hợp, gói Plus, Pro): mỗi dòng chi tiết của thẻ một hàng, có Mã thẻ, Tên mục chi phí, Loại thẻ, Số tháng PB, Số tháng đã PB (tính cả tháng đang xem), Số tháng còn lại, Nguyên giá, Đã PB tới đầu kỳ, Giá trị đầu kỳ, Phân bổ trong kỳ, Giá trị phân bổ luỹ kế, Giá trị còn lại. Chỉ hiện dòng còn giá trị đầu kỳ. Lọc theo Thời gian, Loại thẻ; xem tất cả cửa hàng thì có thêm ô lọc Cửa hàng. Báo cáo cũng hiện ở tab Báo cáo của phân hệ Chi phí phân bổ; tab này chỉ có từ gói Plus, gói Free không có báo cáo nào để hiện.
- T927: Điện thoại, xem phiếu Xuất huỷ trình bày như phiếu mua: tiêu đề tên phiếu và số phiếu, cửa hàng và nguồn ở đầu thẻ, số lớn là Tổng tiền vốn. Thông tin chung có Kho xuất, Lý do huỷ, Người thực hiện. Dòng hàng ghi Giá vốn, Tiền vốn, cuối danh sách có Tổng số lượng, Tổng tiền vốn.
- T926: Phiếu xuất điều chuyển máy tính: Kho nhận là mọi kho trừ kho xuất đang chọn. Bảng chi tiết như Phiếu mua hàng: tách cột Mã hàng, Tên hàng hoá, có Thêm hàng loạt, ĐVT chọn theo quy đổi của hàng.
- T925: Danh sách Thu chi máy tính, tab Chuyển quỹ bỏ cột Lý do, Tham chiếu, Nguồn.
- T924: Danh sách chứng từ (Thu chi, Mua hàng, Kho, Bán hàng, Công thức, Phiếu sản xuất, Hoá đơn điện tử): mở phiếu rồi đóng thì quay về đúng kỳ và bộ lọc đang xem, không trả về kỳ hiện tại.
- T916, T920: Phiếu chuyển quỹ không chọn được Đến quỹ trùng Từ quỹ, trên máy tính lẫn điện thoại. Lưu khi hai quỹ trùng hoặc thiếu Đến quỹ thì báo "Từ quỹ và Đến quỹ phải khác nhau". Điện thoại có thêm ô Đến quỹ.
- T917: Phiếu chuyển quỹ định khoản theo quỹ đã chọn: Nợ tài khoản quỹ đến, Có tài khoản quỹ đi. Quỹ tiền mặt là 1111, tài khoản ngân hàng là 1121. Sổ quỹ ghi dòng nộp tiền vào ngân hàng bằng số phiếu CQ.
- T918: In phiếu chuyển quỹ ra 1 tờ Phiếu chuyển quỹ có Từ quỹ, Đến quỹ, Người thực hiện. Phiếu chi, Phiếu thu vẫn chọn được trong danh sách mẫu.
- T919: Danh sách Thu chi máy tính, tab Chuyển quỹ có thêm cột Từ quỹ, Đến quỹ.
- T921: Điện thoại, tab Chuyển quỹ đổi 2 ô thành Tổng xuất đi, Tổng nhận vào. Bộ lọc có thêm dòng Quỹ, chọn quỹ thì 2 ô tính theo quỹ đó.
- T915: Xuất kho định lượng, đầu phiếu bỏ ô Cửa hàng vì góc trên phải đã có. Lưới chi tiết để nhóm Hàng hoá bên trái, Món bán bên phải, thêm cột Kho xuất. Gói Pro tách kho bar cho đồ uống, kho bếp cho món ăn. Nguồn phiếu ghi Xuất bán POS thay cho FABi.
- T922: Kho > Tồn kho ban đầu (gói Plus) đứng cuối thanh tab. Bỏ chip Cần xem lại; thanh lọc gọn như danh sách mua hàng. Thêm mới mở hộp tích chọn hàng, nút Sửa rồi Lưu để sửa số lượng, đơn giá, ĐVT; một mặt hàng có nhiều dòng khác ĐVT. Ô Kho hàng chỉ liệt kê kho của cửa hàng đang đứng. Xoá phiếu kiểm kê thì kho mở khoá lại.
- T914: Phiếu xuất huỷ có thêm ô Lý do huỷ, chọn từ danh mục Lý do nghiệp vụ dành cho Xuất kho. Nhân viên thực hiện đổi thành Người thực hiện, gõ chữ tự do, nằm hàng dưới cạnh Ghi chú.
- T913: Xuất kho định lượng, chi tiết phiếu bỏ cột Số lô. Kéo mép tiêu đề để giãn độ rộng cột, vd kéo rộng Ghi chú xem đủ nội dung. Trình duyệt nhớ độ rộng đã kéo.
- T910: Báo cáo mới Tổng hợp mua hàng theo hàng hoá ở nhóm báo cáo Mua hàng: mỗi mặt hàng một dòng với số lượng, đơn giá bình quân, thành tiền, chiết khấu, thuế, tổng tiền. Bấm mã hàng mở Bảng kê chi tiết mua hàng ở tab mới, cùng kỳ, lọc sẵn mặt hàng đó.
- T910: Bảng kê chi tiết mua hàng chỉ còn kiểu xem Chi tiết, bỏ nút Tổng hợp. Nút Bảng kê mua hàng ở trang chủ (web, điện thoại) mở báo cáo tổng hợp mới.
- T910: Đầu mọi báo cáo, bấm tên nhóm trên đường dẫn (vd Báo cáo / Mua hàng) về đúng nhóm báo cáo đó.
- T908: Xuất kho định lượng, bấm mã công thức mở công thức chế biến. Bảng tiêu đề 2 tầng trong form không còn tách màu ở cột #, Ghi chú, Xử lý. Xuất chế biến ghi đúng ĐVT của công thức (vd Bình). Danh mục ĐVT có thêm Bình.
- T907: Bán hàng, Xuất kho định lượng làm lại. Danh sách bỏ dòng đếm phiếu, thêm cột Mã hoá đơn (# và 5 ký tự cuối), cột Ghi chú gọn một dòng. Chi tiết phiếu có đầu phiếu 2 nhóm như Xuất bán POS, lưới chia nhóm cột Món bán, Hàng hoá. Món không trừ được nguyên vật liệu ghi rõ lý do và có nút đi sửa.
- T912: Kho gói Plus, Xuất điều chuyển và Nhập điều chuyển gom vào một tab Điều chuyển trên thanh tab, bên trong vẫn có hai tab con Xuất điều chuyển, Nhập điều chuyển.

## 23/11/2026
- T906: Trang Quản lý đơn vị kế toán, mở từ menu đơn vị hoặc menu avatar. Tab Đơn vị kế toán có nút Vào làm việc. Tab Cửa hàng FABi xem mọi cửa hàng của tài khoản, lọc đã gán, chưa gán, gán vào đơn vị, chuyển đơn vị. Chỉ chuyển hoặc bớt được cửa hàng chưa có chứng từ tạo thủ công. Cửa hàng lên sổ từ ngày bắt đầu làm việc của đơn vị nhận.
- T905: Điện thoại, Chi phí NVL xem một cửa hàng: nút Xem danh sách phiếu mua hàng nằm cuối danh sách, không đè thanh tab dưới. Dòng phiếu mua chỉ hiện tổng tiền, bỏ tiền hàng.
- T904: Thanh trên, menu đơn vị, "Xem tất cả đơn vị" mở màn Danh sách đơn vị: MST, tên, địa chỉ, cửa hàng, loại hình, gói dịch vụ. Chủ doanh nghiệp sửa được tên, MST, địa chỉ, thêm hoặc bớt cửa hàng FABi. Vai trò khác chỉ xem.
- T902: Chi phí NVL theo kiểm kê định kỳ, tháng đã qua mà cửa hàng chưa có phiếu kiểm kê thì hiện cảnh báo vàng, cửa hàng đó chưa tính chi phí. Có 2 nút: Lập phiếu kiểm kê, Chốt theo tồn hệ thống. Hộp chốt hiện trước chi phí sẽ ra rồi tạo phiếu kiểm kê ngày cuối tháng. Hộp Khoá sổ có cùng 2 nút ở bước Kiểm kê cuối tháng. Có trên cả điện thoại.

## 21/11/2026
- T897: Bán hàng, phiếu đồng bộ từ POS có số chứng từ kế toán riêng dạng XB2610-0001. Cột Mã hoá đơn mới ghi # và 5 ký tự cuối mã FABi, rê chuột xem đủ. Điện thoại, tham chiếu Xuất kho định lượng cũng ghi số XB.
- T898: Hộp đồng bộ (máy POS, thu chi FABi, Tiện ích) làm lại: mỗi cửa hàng một thẻ có ô tích, ô tìm, Chọn tất cả, Xoá lựa chọn, dòng Lưu ý ghi số cửa hàng và kỳ.
- T899: Thu chi, tab Chuyển quỹ không còn nút Đồng bộ lại.
- T887, T888: Xuất kho định lượng chuyển sang Bán hàng, ngay sau tab đầu. Kho gói Plus có lại Xuất điều chuyển, Nhập điều chuyển, bỏ Xuất chuyển kho.
- T886: Xuất kho định lượng có hàng lọc như Xuất huỷ: kỳ, ô tìm, phễu, lọc từng cột, Excel.
- T900: Tồn kho ban đầu có hàng lọc từng cột dưới tiêu đề bảng.
- T896: Kho > Tồn kho ban đầu, nút Excel > Nhập Excel mở hộp 3 bước. Chọn kho cần nhập ở bước 1, kho đã có phiếu kiểm kê hoặc đã khoá sổ thì bị chặn. Trùng mã hàng thì ghi đè, số lượng 0 xoá tồn đầu mã đó, đơn giá bắt buộc. Xuất Excel tải tồn đầu kho đang xem theo cùng khuôn.
- T895: File Excel ở Hàng hoá, Nhóm hàng hoá, Đối tượng, Nhóm đối tượng, Quỹ tiền, Lý do nghiệp vụ đổi khuôn. Tên file ghi danh mục và gói, vd Mau_nhap_Hang_hoa_Plus.xlsx. Có sheet Hướng dẫn và mỗi cột có danh sách một sheet DS (Mã, Tên) để tra, ô thả xuống chọn từ đó. Nút Xuất Excel ở danh sách tải đúng khuôn này, sửa xong nhập lại được.
- T894: Hộp Nhập Excel, nút Tải file mẫu và Tải xuống đổi màu khi rê chuột. Ô chọn tải tất cả, theo bộ lọc hay trang đang xem dùng kiểu ô chọn chung như các form khác.
- T891: Danh mục Nhóm hàng hoá có thêm 11 nhóm (Món nước, Món cơm, Tinh bột, Pha chế, Đồ ăn vặt...), Nhóm đối tượng thêm 5 nhóm theo bộ phận nhân viên. Tải dữ liệu đang có rồi nhập lại không còn báo lỗi nhóm. Quỹ tiền áp dụng tất cả cửa hàng, lý do FABi để nguyên trạng thái nhập lại không còn báo lỗi.
- T892: Nhập Excel ở Hàng hoá, Nhóm hàng hoá, Đối tượng, Nhóm đối tượng, Quỹ tiền, Lý do nghiệp vụ mở hộp lớn 3 bước, có ở cả 3 gói. Bước 1 kéo thả file, tải file mẫu, hoặc tải dữ liệu đang có để sửa hàng loạt. Bước 2 xem từng dòng sẽ thêm mới, cập nhật hay bị bỏ qua, kèm lý do lỗi. Mã đã có thì cập nhật, mã để trống thì tự sinh. Nhập xong hiện kết quả, tải được file lỗi. Danh sách tô các dòng vừa thêm, vừa sửa.

## 20/11/2026
- T890: Gói Standard, nút Excel > Nhập Excel ở Hàng hoá, Nhóm hàng hoá, Đối tượng, Nhóm đối tượng, Quỹ tiền, Lý do nghiệp vụ mở hộp nhập. Tải file mẫu có cột theo form Thêm mới, chọn file đã điền, hộp báo số dòng đạt và bảng lỗi theo dòng, cột. Bấm Nhập để thêm các dòng đạt.

## 19/11/2026
- T889: Mọi hộp thông báo, xác nhận cả 3 gói dùng một khuôn mới: biểu tượng và nhãn theo loại, tiêu đề nói lý do, số phiếu bấm mở được. Chỉ hộp xoá có nút đỏ. Toast thành thẻ trắng có loại, có nút. Lỗi chặn có số phiếu hiện thành hộp, kèm cách gỡ. Sửa phiếu nhập đã có phiếu chi trên máy tính giờ bị chặn như trên điện thoại. Đóng phiếu chưa lưu có nút Lưu rồi đóng. Điện thoại hiện hộp dạng tấm trượt từ đáy.

## 18/11/2026
- T885: Hàng bán trả lại: số tổng ở danh sách, form web, xem và lập trên điện thoại cùng tính từ dòng chi tiết của phiếu. Đơn vị GTGT theo % doanh thu: mỗi dòng ghi giảm thuế, Tổng tiền dòng đã trừ, cộng các dòng khớp tổng phiếu (cả lập Bán hàng điện thoại).
- T884: Điện thoại, xem Hàng bán trả lại: mặt hàng hiện đủ số lượng, đơn giá, VAT hoặc giảm thuế, tổng tiền; cuối phiếu có khối Tổng cộng như xem phiếu mua.
- T883: Nút đồng bộ ở danh sách Thu chi, Bán hàng thành nút xanh "Đồng bộ lại", cùng chỗ trên thanh công cụ của bảng, ngay trước nút Excel. Nhãn số phiếu thu chi chưa đồng bộ vẫn ở thanh tab.
- T879-T881: Tồn kho ban đầu làm lại theo mẫu mới. Chọn đúng 1 kho, 3 chip Có tồn đầu, Không có tồn đầu, Cần xem lại. Sửa số liệu qua Thiết lập hàng loạt, có Thay thế cả cột, Lấy giá nhập gần nhất, Chép sang kho khác, Xoá hàng loạt. Kho đã kiểm kê hoặc đã khoá sổ thì không cho thay đổi.

## 17/11/2026
- T876: Báo cáo Công nợ nhà cung cấp, Công nợ khách hàng bỏ cột Số đơn phát sinh ở màn hình, tờ in, file Excel, điện thoại.
- T877: Hai báo cáo công nợ: tiêu đề cột canh giữa.
- T878: Popup Lịch sử công nợ: dòng Đầu kỳ, Cuối kỳ in đậm.
- T875: Popup Chia sẻ hoá đơn to hơn, đủ chỗ, ô đính kèm PDF, XML không còn tràn ngang. Thêm biểu tượng ở thanh tab và các nút.
- T874: Popup Chia sẻ hoá đơn điện tử chia 3 tab Ứng dụng chat, Email, Liên kết. Tab Liên kết có mã QR tra cứu, nút sao chép liên kết. Popup không hiện số tiền.
- T871: Thẻ kho: tiêu đề 2 tầng, ô Chứng từ gộp hai cột Nhập, Xuất. Màn hình, tờ in, file Excel đổi theo.
- T872: Popup xem hoá đơn điện tử: tờ hoá đơn cao đủ nội dung, mã QR và khối chữ ký nằm trong khung viền.
- T594: Tờ in báo cáo: số phiếu, số tiền hiện đủ ký tự, không bị cắt; phần bề rộng dư dồn cho cột Diễn giải, tên hàng, đối tượng.

## 16/11/2026
- T870: Thẻ kho trên máy tính: cột Số phiếu tách thành Số phiếu nhập, Số phiếu xuất; thêm cột ĐVT sau Diễn giải. Tờ in và file Excel đổi theo.
- T869: Thẻ kho và báo cáo đang lọc: dòng Cộng phát sinh, Tổng trang để trống cột Tồn, không cộng dồn số dư.
- T868: Bảng dữ liệu báo cáo: dòng Tổng báo cáo nằm ở chân khung, sát trên thanh phân trang; Tổng trang ngay dưới dòng cuối.
- T867: Báo cáo dạng Bảng dữ liệu luôn có thanh phân trang; báo cáo có dòng tổng hiện thêm dòng Tổng trang ngay trên dòng Tổng báo cáo, ghim cuối mỗi trang.
- T865-T866: Báo cáo xuất nhập tồn gói Standard: tiêu đề còn 1 tầng (Đầu kỳ, Nhập trong kỳ, Xuất trong kỳ, Cuối kỳ), thêm dòng tổng số lượng.
- T864: Điện thoại, Danh mục > Bảng giá mua, bán có dữ liệu: danh sách mỗi bảng giá một thẻ, bấm xem các dòng giá, thêm, sửa, xoá bảng giá; dùng chung dữ liệu với web.
- T863: Điện thoại, màn Khác: nhóm Danh mục chỉ còn các mục như menu Danh mục web, chia 2 nhóm Đối tượng & Hàng hoá, Tài chính & Khác.
- T859-T862: Form bảng giá web phủ toàn màn, che cả menu trái; nút xoá dòng là dấu x đỏ như công thức chế biến; chưa bấm Sửa thì mọi ô đầu form bị khoá; nền xanh đi theo chuột, không tô cố định dòng vừa bấm.
- T858: Form công thức chế biến gói Plus: khung Thông tin chung và bảng nguyên vật liệu bo góc như chứng từ.
- T857: Điện thoại, màn Nghiệp vụ gói Plus, Pro: cuộn tới đáy, mục cuối không còn bị thanh menu dưới che.
- T856: Popup xem hoá đơn điện tử: tờ hoá đơn không còn bị cắt ngang; dòng Giảm trừ thuế chỉ một dấu (hết "--2.040"), cả file PDF tải về.

## 15/11/2026
- T855: Điện thoại, lập Bán hàng: có ô Kênh bán bắt buộc (trước Ngày chứng từ), tích Thanh toán ngay (chọn quỹ, lưu thì lập phiếu thu) và công tắc Xuất HĐĐT như web; bật công tắc thì nút ghi Lưu và Xuất HĐĐT. Màn xem Bán hàng có dòng Tham chiếu tới phiếu thu, bấm mở được; chứng từ bán hàng mẫu đã thu tiền mặt cũng có phiếu thu mẫu bên Thu chi. Hàng bán trả lại có ô Kênh bán (lấy theo chứng từ bán gốc), màn xem có dòng Kênh bán hàng. Bán hàng và Hàng bán trả lại của đơn vị tính GTGT theo tỷ lệ: mặt hàng không có ô VAT, Tổng cộng hiện Giảm trừ thuế.
- T854: Điện thoại, lập Bán hàng: phần đầu và chân phiếu như lập phiếu mua. Bán hàng và Hàng bán trả lại: mặt hàng thêm tay hiện cùng khuôn lập phiếu mua (Số lượng kèm ĐVT, Đơn giá, Chiết khấu, VAT, Tổng tiền, Nhân bản, Xoá); Tổng cộng nằm dưới danh sách.
- T853: Điện thoại, lập Hàng bán trả lại và Trả lại hàng mua từ chứng từ gốc: dòng mặt hàng giống hệt lập phiếu mua (ô trắng, ghi chú từng dòng, Tổng cộng đủ Thành tiền, Tiền chiết khấu, Tiền thuế); giá, chiết khấu, VAT giữ theo chứng từ gốc, chỉ sửa số lượng. Hàng bán trả lại bỏ Phương thức ở form lập và màn xem, web và điện thoại.
- T851: Mọi nút nhập, xuất Excel (danh sách chứng từ, danh mục, màn Báo cáo, sổ báo cáo điện thoại) dùng logo Excel đủ màu.
- T850: Kho gói Plus: tab Điều chuyển đổi thành Xuất chuyển kho, một phiếu chuyển giữa mọi kho, không hạch toán. Xuất, Nhập điều chuyển chỉ còn ở gói Pro.
- T849: Kho gói Plus, Pro có màn Xuất kho định lượng thay tab Xuất bán POS: mỗi phiếu Xuất bán POS sinh một phiếu, mở ra thấy món đã bán và nguyên vật liệu theo công thức chế biến kèm giá vốn; gói Pro có tab Hạch toán.
- T845-T848: Form công thức chế biến: dòng nguyên vật liệu cao vừa phải, chỉ chọn hàng có theo dõi tồn kho, Thêm mới thì đổi lại nguyên vật liệu được, cột Đơn vị tính chọn được đơn vị quy đổi.
- T844: Dấu vuông, favicon dùng logo hoá đơn và máy tính có dải iPOS.VN, viền xanh, bo góc.
- T843: Điện thoại, lập Hàng bán trả lại và Trả lại hàng mua: mỗi mặt hàng có đủ Số lượng, Đơn giá, Chiết khấu, VAT, Tổng tiền cùng khuôn với lập phiếu mua; chỉ sửa số lượng, các ô khác giữ theo chứng từ gốc.
- T842: Điện thoại, lập Hàng bán trả lại: ẩn địa chỉ, mã số thuế, người giao dịch, phương thức thanh toán và khối Tổng thanh toán ở đầu phiếu; tổng cộng nằm dưới danh sách mặt hàng và dòng Tổng tiền ghim ở đáy như lập phiếu mua.
- T841: Điện thoại, xem Hàng bán trả lại: thẻ đầu như phiếu mua (cửa hàng, nguồn chứng từ, tổng tiền khớp danh sách, khung thanh toán Đã trả / tổng); Thông tin chung bỏ địa chỉ, mã số thuế, người giao dịch, thanh toán, phương thức.
- T840: Điện thoại, mục Bán hàng: chứng từ huỷ bán không còn hiện hoá đơn gốc; Thông tin chung có dòng Tham chiếu như web: huỷ bán, hoá đơn thay thế trỏ tới chứng từ bán bị thay thế và ngược lại, hoá đơn điều chỉnh với chứng từ gốc, hàng bán trả lại; bấm số để mở.
- T839: Hoá đơn thay thế, điều chỉnh chưa phát hành có nhãn đỏ Dự thảo cạnh số chứng từ ở danh sách Bán hàng (web và điện thoại), cùng chỗ nhãn VAT; chữ Dự thảo màu đỏ ở chip loại hoá đơn trên form web, thẻ tổng tiền và hộp xem hoá đơn trên điện thoại.

## 14/11/2026
- T832: Điện thoại: Mua hàng bỏ tab Hoá đơn mua hàng, Trả lại hàng mua (hai mục này đã có riêng ở menu Nghiệp vụ); tab Chi phí mua hàng chỉ còn ở gói Pro. Các màn bán hàng (Xuất bán POS, Bán hàng, Hàng bán trả lại) có lại tab Báo cáo theo dõi như màn mua hàng.
- T838: Điện thoại, mục Bán hàng: chi tiết chứng từ chỉ ghi ngày, không giờ. Thông tin hoá đơn lần lượt Số hoá đơn (hoá đơn mới; chưa phát hành thì Dự thảo, bấm xem), Ngày hoá đơn, Ký hiệu, Loại điều chỉnh, Hoá đơn gốc (bấm số để xem) cho hoá đơn thay thế, điều chỉnh, huỷ bán.
- T836: Điện thoại, mục Bán hàng: chứng từ đã xuất hoá đơn điện tử chỉ còn nhãn VAT trên số chứng từ, bỏ dòng "Đã xuất HĐ ..." bên dưới; chứng từ chưa xuất vẫn ghi trạng thái.
- T835: Điện thoại, Bán hàng và Xuất bán POS: chứng từ đã xuất hoá đơn điện tử có nhãn VAT trên số chứng từ ở danh sách như web; ở chi tiết bấm số hoá đơn mở xem hoá đơn điện tử vừa màn điện thoại (chụm ngón để phóng to), trạng thái Hợp lệ ở tiêu đề, chỉ có Chia sẻ (mở bảng chia sẻ của máy kèm file PDF hoá đơn như chia sẻ file, ảnh) và Đóng.
- T834: Điện thoại, mục Bán hàng: chi tiết chứng từ đổi theo giao diện xem phiếu nhập mua (thẻ tổng tiền, Thông tin chung, Thông tin hoá đơn, thẻ hàng hoá, chân hai nút Trả lại, Xuất HĐĐT). Thẻ đầu: tổng tiền bên trái, nhãn Đã xuất HĐĐT kèm mã tra cứu bên phải, dưới là tình trạng thanh toán (đã thu / tổng) như phiếu mua; Thông tin chung bỏ mã số thuế, địa chỉ, thanh toán. Trả lại điền sẵn đơn giá đã trừ giảm giá, chiết khấu nên tổng trả không vượt số đã bán.
- T833: Điện thoại, menu Bán hàng bỏ tab Báo cáo theo dõi. Mục Bán hàng (gói Plus, Pro): danh sách chứng từ bán hàng lập tay như Xuất bán POS, nút lập chứng từ mới; mở chứng từ có Trả lại (lập Hàng bán trả lại điền sẵn, chỉ sửa số lượng, không quá số đã bán) và Xuất HĐĐT như web.
- T831: Điện thoại, gói Plus: menu Nghiệp vụ có mục Bán hàng ngay dưới Xuất bán POS, mở danh sách chứng từ bán hàng lập tay, nhập Excel (xem, lập mới); Xuất bán POS giữ chứng từ đồng bộ từ FABi.
- T830: Điện thoại, Hàng bán trả lại: lập phiếu có đủ ô như web (địa chỉ, mã số thuế, người giao dịch, kho nhập, đã thanh toán kèm phiếu chi, lập kèm hoá đơn, ghi chú), xem phiếu bỏ dòng diễn giải ở đầu. Thanh tab bán hàng bỏ tab Hàng bán trả lại, Bán hàng; gói Pro có mục Bán hàng riêng trong menu Nghiệp vụ, dưới Xuất bán POS.
- T829: Favicon và dấu logo vuông mới (hoá đơn và máy tính); thêm vào màn hình chính điện thoại thì hiện logo app có dải iPOS.vn.

## 13/11/2026
- T828: Ghi tăng bổ sung thẻ chi phí phân bổ (web) và Tạo thẻ bổ sung (điện thoại): mỗi chứng từ gốc một thẻ, mỗi dòng chứng từ một mục của thẻ, kể cả phiếu chi nhiều dòng. Web: các dòng cùng chứng từ gộp chung một ô Số chứng từ, Ngày chứng từ, Loại thẻ, Số thẻ, Ngày ghi tăng và một ô tích cho cả thẻ; nút Tạo đếm theo thẻ. Kéo giãn được độ rộng cột của form, phần mềm nhớ độ rộng đã kéo.
- T827: Điện thoại, danh sách thẻ chi phí phân bổ: khu tổng hợp có dải cảnh báo số khoản chi phí chờ tạo thẻ và tổng tiền (từ phiếu chi, hoá đơn mua hàng), nút Tạo thẻ bổ sung mở màn tạo thẻ hàng loạt như web. Hoá đơn mua hàng nhiều dòng thành một thẻ nhiều mục phân bổ (Loại thẻ, ngày phân bổ chung, mỗi mục một số tháng); phiếu chi mỗi dòng một thẻ.
- T826: Điện thoại, gói Plus, Pro: tab Hoá đơn mua hàng hiện lý do ở từng hoá đơn, lọc được theo lý do. Lập, sửa hoá đơn không có kho, thay bằng ô Lý do nghiệp vụ (nhãn Chi phí khi lý do là chi phí); dòng chi tiết gõ diễn giải tự do hoặc chọn hàng hoá, công cụ dụng cụ; chỉ hiện Tổng tiền; không có Trả hàng. Lý do Chi phí phân bổ nhiều kỳ thì nhắc trước, lưu xong báo và mở màn tạo Thẻ chi phí phân bổ. Hoá đơn lập trên điện thoại cũng vào chi phí trong tháng.
- T825: Chỉ gói Pro có ghi sổ. Gói Plus (kể cả doanh nghiệp TT58) không còn trạng thái Chưa ghi sổ, Đã ghi sổ, nút Ghi sổ, tab Ghi sổ ở mọi chứng từ, web và điện thoại; lưu phiếu là xong như gói Standard.
- T824: Điện thoại, Kho hàng, màn Nhập kho: thẻ danh sách, form lập và màn xem phiếu ghi Người thực hiện, Kho nhập; tiêu đề ghi Nhập kho hoặc Xuất khác theo tab; nhóm Kho ở menu Nghiệp vụ đổi tên KHO. Phiếu Nhập kho ghi theo giá nhập kho: thẻ mặt hàng như phiếu mua (Số lượng gộp ĐVT) nhưng không có Chiết khấu, VAT; không còn tự điền đối tượng. Xem phiếu Nhập kho trình bày như phiếu mua (thẻ đầu cửa hàng, nguồn, Tổng tiền; Thông tin chung; Hàng hoá, dịch vụ). Mở Nhập kho từ menu không còn tab Xuất khác, Báo cáo theo dõi. Phiếu mẫu ở web có Người thực hiện ở form, bản in khớp cột danh sách.
- T822: Hoá đơn mua hàng: ô Mã hàng có thêm tab CCDC; hoá đơn có dòng công cụ dụng cụ lý do chi phí chờ phân bổ, lưu xong mở thẻ chi phí loại Công cụ dụng cụ, điền sẵn Mã, Tên, ĐVT, Số lượng (vẫn đổi được loại thẻ). Ghi tăng thẻ chi phí phân bổ: danh sách khoản chờ tạo thẻ gồm cả hoá đơn mua hàng (gói Plus, Pro), dòng hàng CCDC mặc định loại Công cụ dụng cụ.
- T823: Danh sách, form xem/sửa và bản in chứng từ chỉ ghi ngày, không còn giờ phút (cả phiếu sản xuất, điều chuyển, Xuất bán POS, bản điện thoại); riêng phiếu kiểm kê vẫn ghi ngày giờ.
- T821: Gói Plus, Pro, thêm mã hàng ngay tại form chứng từ (hộp Thêm hàng hoá): chọn được Loại hàng hoá (mã tự sinh lại theo loại) và Nhóm hàng hoá. Gói Standard giữ như cũ.
- T821: Mua hàng có tab Hoá đơn mua hàng ở gói Plus, Pro (tiêu đề form ghi kèm "Mua hàng không qua kho"), cho chi phí dịch vụ, công cụ dụng cụ có hoặc chưa có hoá đơn, chưa trả tiền thì ghi công nợ. Form như phiếu mua nhưng không có kho, thay bằng ô Lý do nghiệp vụ lấy từ lý do chi, nằm cùng hàng Ghi chú dưới Địa chỉ, Người giao dịch; dải đáy chỉ có Tổng tiền; dòng chi tiết chọn mã hàng hoặc bỏ trống, gõ diễn giải; không có Trả hàng. Lý do được tích Là chi phí thì hoá đơn vào Sổ chi phí, Chi phí trong tháng và kết quả kinh doanh (tiền trước thuế); lý do Chi phí phân bổ nhiều kỳ thì lưu xong báo và mở màn tạo Thẻ chi phí phân bổ.
- T819: Điện thoại, xem phiếu mua hàng: menu ba chấm có Trả hàng, bấm mở Lập phiếu trả lại hàng mua điền sẵn nhà cung cấp, cửa hàng, kho và các dòng hàng của phiếu mua (không kèm hoá đơn). Phiếu trả lại không thêm được hàng, chỉ gõ lại số lượng (không quá số đã mua) hoặc xoá dòng. Hai phiếu hiện số của nhau ở dòng Tham chiếu.
- T820: Điện thoại, xem phiếu mua hàng: tab Hạch toán chỉ còn ở gói Pro, gói Plus và thấp hơn chỉ có Chi tiết, Lịch sử, như bản web.
- T818: Kho hàng, màn Nhập khác đổi tên Nhập kho (tab, tiêu đề, form Phiếu nhập kho, menu, sơ đồ nghiệp vụ, điện thoại). Danh sách chỉ gồm phiếu nhập kho thêm tay, không còn phiếu nhập thừa do kiểm kê (phiếu đó xem ở tab Kiểm kê, Nhập điều chỉnh). Cột Người tạo và ô Nhân viên thực hiện trên form đổi thành Người thực hiện. Bản in Phiếu nhập kho (Mẫu 01-VT, cùng mẫu phiếu mua hàng) ghi người giao hàng là Người thực hiện, kho nhập và cửa hàng của phiếu, để trống số hoá đơn.
- T817: Phiếu mua hàng, Chi phí mua hàng: ô chi phí ở từng dòng gõ được, ô tổng ở dưới tự bằng tổng các dòng; vẫn gõ được tổng rồi bấm Phân bổ để chia theo giá trị hàng. Bỏ chữ "Chưa phân bổ" cạnh nút Phân bổ.
- T816: Phiếu mua hàng, Tiện ích Trả hàng: phiếu trả lại hàng mua lập ra không thêm được hàng, chỉ gõ lại số lượng (không quá số lượng đã mua) hoặc xoá dòng, như hàng bán trả lại.
- T815: Gói Plus, chứng từ bán hàng lập thủ công: menu Tiện ích có Trả hàng, bấm mở Thêm hàng bán trả lại chép sẵn khách hàng, cửa hàng, kho, thanh toán và các dòng hàng của chứng từ bán (ngày chứng từ là hôm nay, số chứng từ tự sinh, số hoá đơn để trống). Phiếu trả lại không thêm được hàng, chỉ gõ lại số lượng (không quá số lượng đã bán) hoặc xoá dòng. Phiếu trả lại và chứng từ bán hiện số của nhau ở dòng Tham chiếu, bấm mở được; chứng từ bán còn phiếu trả lại thì phải xoá phiếu trả trước.
- T814: Báo cáo Tổng hợp bán hàng: mã hàng là liên kết, bấm mở Bảng kê chi tiết bán hàng ở tab trình duyệt mới, cùng kỳ và bộ lọc đang xem, lọc sẵn theo mặt hàng vừa bấm.
- T813: Gói Plus, chứng từ bán hàng: nút In có hai mẫu Phiếu xuất kho (mặc định, khổ A4 ngang, doanh nghiệp siêu nhỏ ghi Mẫu số 02-VT, hộ kinh doanh không ghi) và Hoá đơn bán hàng (có Khách hàng, Địa chỉ, Mã số thuế); ngày in không ghi giờ phút; bỏ Bảng kê bán hàng theo ngày và Hoá đơn GTGT. Bảng Hàng bán (lập thủ công và Xuất bán POS) thêm cột Giá vốn, Tiền vốn: trống cho tới khi chạy Tính giá vốn của tháng, chạy xong thì áp đơn giá vốn bình quân. Phiếu xuất kho in đơn giá, thành tiền theo giá vốn; bút toán giá vốn 632 ở tab Hạch toán Xuất bán POS bằng tổng Tiền vốn.
- T812: Danh mục Bảng giá: tab Giá nhập đổi thành Giá mua. Form bảng giá gọn lại: hàng 1 Loại bảng giá, Tên, Cửa hàng áp dụng; hàng 2 Áp dụng cho mọi nhà cung cấp (khách hàng) hoặc một nhà cung cấp (khách hàng). Góc phải là Số bảng giá (chỉ hiện khi xem, sửa) và Thời gian áp dụng gõ được Từ ngày, Đến ngày. Lưới bỏ cột nhà cung cấp, khách hàng, thêm cột Giá sau thuế, Ghi chú (danh sách cũng có cột Ghi chú; dòng dùng ĐVT khác ĐVT chính mà ghi chú trống thì tự ghi quy đổi, vd 1 Thùng = 24 Lon); một mặt hàng khai nhiều dòng, mỗi ĐVT một giá; ô Mặt hàng gõ tìm mã, tên như phiếu mua, hiện cả mã và tên. Đầu, chân form như phiếu thu chi: giữa đầu form có nhãn Thêm mới, Chi tiết bảng giá hoặc Đang chỉnh sửa kèm số bảng giá; bấm dòng ở danh sách mở chế độ xem (chân form Tiện ích gồm Sao chép, Xoá bảng giá và nút Sửa), bấm Sửa mới sửa được, Huỷ trả lại như cũ, Lưu về chế độ xem; khi sửa chân form có Huỷ, Lưu, Lưu và thêm. Bộ lọc danh sách: Thời gian áp dụng lọc bằng Từ ngày, Đến ngày.

## 12/11/2026
- T811: Điện thoại, danh sách Người sử dụng: mỗi thẻ hiện hai dòng riêng "Quyền: ..." và "Cửa hàng: ...".
- T810: Màn Người sử dụng: form chi tiết bỏ ô Kho, bỏ Người tạo, Ngày tạo, Người cập nhật, Ngày cập nhật. Bốn thông tin này hiện sẵn thành cột ở danh sách.
- T809: Form Thêm người sử dụng bỏ dòng phụ dưới tiêu đề, ẩn Thông tin hệ thống và Đăng nhập gần nhất (chỉ hiện khi xem người có sẵn, Đăng nhập gần nhất nằm cuối Thông tin hệ thống). Đồng ý chia sẻ thông tin cá nhân thành nút bật tắt trong khối Trạng thái.
- T808: Biểu tượng trên tab trình duyệt bo tròn 4 góc, có khung viền xanh.
- T807: Danh mục Quy đổi ĐVT: cột Từ ĐVT, Đến ĐVT và ô chọn trong form chỉ hiện tên đơn vị tính. Tỷ lệ quy đổi, diễn giải hiện và gõ theo tiêu chuẩn định dạng số ở Cấu hình kế toán. Form bỏ mã dưới tiêu đề và nút gập khối; Đang sử dụng chuyển xuống khối Trạng thái như các danh mục khác. Điện thoại: thẻ hiện diễn giải (vd 1 Thùng = 24 Lon) và hàng hoá áp dụng, bỏ mã và số kiểu tiền.
- T806: Biểu tượng trên tab trình duyệt đổi sang icon kế toán iPOS.VN.
- T805: Gói Plus, danh sách Bán hàng: hai chip đổi tên thành Đồng bộ từ POS, Lập thủ công.
- T804: Màn Thẻ chi phí phân bổ bỏ cột Mã, danh sách còn Số thẻ, Tên, Loại.
- T803: Thanh trên có thêm nút Hỗ trợ (Tài liệu hướng dẫn, Góp ý, Lấy mã hỗ trợ, Phím tắt), nút tải ứng dụng bằng mã QR, nút đổi ngôn ngữ. Chuông mở khung thông báo chia 3 thẻ Vận hành, Nhắc nhở, Hệ thống, có số chưa đọc, lọc Chỉ hiện chưa đọc, Đọc hết; bánh răng mở Cài đặt thông báo; cuối khung có Xem tất cả thông báo. Điện thoại: bấm chuông ở Trang chủ mở màn Thông báo; màn Khác thêm Cài đặt thông báo, nhóm Hỗ trợ, nút đổi ngôn ngữ.
- T802: Gói Plus, danh sách Bán hàng: bỏ cột Trạng thái xuất HĐĐT. Chứng từ đã có hoá đơn điện tử có nhãn VAT nhỏ cạnh số chứng từ; bấm số ở cột Số hoá đơn để xem hoá đơn. Tab Tất cả, Xuất bán POS cũng vậy, chứng từ POS lấy hoá đơn FABi đã xuất tại máy POS. Số chứng từ Xuất bán POS chỉ hiện 5 ký tự cuối, rê chuột xem đủ. Tab Bán hàng có thêm cột Thao tác: Xuất HĐĐT cho chứng từ chưa xuất, Xem hoá đơn.
- T801: Gói Plus, danh sách Bán hàng: bộ lọc giống Mua hàng, các ô Cửa hàng, Nguồn, Kênh bán, Phương thức thanh toán, Hàng hoá, Theo dõi tồn kho tích chọn được nhiều; ô Khách hàng gõ để tìm. Thêm ô Loại chứng từ: Xuất bán POS, Xuất bán, Hoá đơn điều chỉnh, Hoá đơn thay thế, Huỷ bán hàng. Form hoá đơn thay thế, điều chỉnh: hàng Lý do, Email cách đều các ô trên, ô Email thẳng cột Số hoá đơn. Chứng từ Huỷ bán bỏ ô Ghi chú.

## 11/11/2026
- T800: Menu Hoá đơn (nay tên Hoá đơn điện tử, icon tờ hoá đơn), tab Hoá đơn điện tử: Bộ lọc nâng cao thêm Mã tra cứu, Số hoá đơn, Tên khách, Mã số thuế (gõ gần đúng), Mẫu số - Ký hiệu, Trạng thái hoá đơn, Trạng thái thuế, Loại hoá đơn (tích chọn nhiều, gõ để tìm). Menu ⋯ Gửi email mở popup điền email: điền sẵn email trên hoá đơn hoặc đã gửi lần trước, bấm mũi tên thấy email đã dùng (trên hoá đơn, đã gửi lần trước, hoá đơn khác của cùng khách), sửa sang email khác được, email sai dạng không gửi được. Popup Chia sẻ hoá đơn rộng, cao hơn, hết phải cuộn. Bỏ nút Tải lại. Tab Thông báo sai sót: tích chọn thông báo mới hiện nút Gửi CQT, Gửi email, Xoá; không chọn thì danh sách lên sát thanh lọc. Cột Xem TBSS có tiêu đề Thao tác. Popup Xem TBSS của thông báo chưa gửi có nút Gửi CQT.
- T799: Menu Hoá đơn điện tử có thêm hoá đơn máy tính tiền mẫu (ký hiệu C26MAB) thay thế, điều chỉnh, cả đã phát hành chưa gửi CQT và dự thảo, để thử Gửi CQT, Phát hành và Gửi CQT. Tab Hoá đơn điện tử: bấm số 00000000 của hoá đơn dự thảo xem được mẫu hoá đơn.
- T788: Gói Plus, màn Kê khai thuế: hoá đơn thay thế, điều chỉnh kê khai về kỳ của hoá đơn gốc. Tờ khai kỳ gốc chưa nộp tự cộng chênh lệch doanh thu, bước Kê khai doanh thu có bảng hoá đơn, hoá đơn bị thay thế gạch đi. Kỳ gốc đã nộp thì danh sách tờ khai nhắc số doanh thu, thuế thay đổi, kèm link Lập tờ khai bổ sung.
- T798: Menu Hoá đơn điện tử, tab Điều chỉnh thay thế: hoá đơn điều chỉnh, thay thế có thêm cột Trạng thái HĐĐT (Đã phát hành, Dự thảo), Trạng thái thuế như tab Hoá đơn điện tử. Cột Thao tác thành menu ⋯: hoá đơn dự thảo có Phát hành, Gửi CQT, Phát hành và Gửi CQT; hoá đơn đã phát hành chỉ Gửi CQT (chỉ hoá đơn máy tính tiền). Bấm số 00000000 của hoá đơn dự thảo xem được mẫu hoá đơn. Cột Thao tác cố định bên phải khi cuộn ngang.
- T797: Menu Hoá đơn điện tử, tab Điều chỉnh thay thế và Thông báo sai sót có thanh lọc như tab Hoá đơn điện tử: Thời gian (mặc định tháng này), Tìm kiếm, ô Loại hoặc Trạng thái thuế, nút Lọc. Thông báo sai sót mẫu trỏ đúng hoá đơn có trong tab Hoá đơn điện tử, không còn hoá đơn tháng 9 không tìm thấy.
- T796: Popup Thông báo hoá đơn có sai sót: các ô nằm chung một khung, nhãn và ô thẳng hàng, thêm ô Địa chỉ, Email nhận TBSS lấy sẵn theo hoá đơn, thêm nút Lưu và gửi CQT. Tab Thông báo sai sót: cột Trạng thái thuế (Chưa gửi, CQT chấp nhận, CQT từ chối), nút Xem TBSS mở mẫu 04/SS-HĐĐT khổ ngang có In thông báo, Gửi email. Tab Hoá đơn điện tử: hoá đơn có TBSS chưa gửi hiện dấu chấm than, hoá đơn dự thảo ghi số 00000000. Tab Điều chỉnh thay thế: bấm Số HĐ xem hoá đơn, Số chứng từ thành cột riêng.
- T793: Hoá đơn điện tử: nút Tải PDF, Tải XML (popup xem hoá đơn, menu ⋯) mở hộp Lưu của máy để chọn thư mục, trình duyệt không hỗ trợ thì tải về thư mục Tải xuống. Chọn nhiều hoá đơn rồi bấm Tải XML, Tải PDF: nhận một file zip, mỗi hoá đơn một file. Chia sẻ PDF mở popup chọn Zalo, Messenger, Telegram, Gmail, nội dung tin nhắn soạn sẵn sửa được; Chrome, Edge, điện thoại mở bảng chia sẻ của máy với file PDF và nội dung kèm sẵn, máy khác tải PDF, chép nội dung rồi mở ứng dụng.
- T795: Menu Hoá đơn điện tử có sẵn hoá đơn mẫu thay thế, bị thay thế, điều chỉnh, bị điều chỉnh, cả đã phát hành và dự thảo. Cột Loại hoá đơn ghi "Hoá đơn bị thay thế", "Hoá đơn bị điều chỉnh"; cột Trạng thái HĐĐT chỉ còn Dự thảo hoặc Đã phát hành. Hoá đơn gốc đang có hoá đơn thay thế, điều chỉnh dự thảo hiện dấu cảnh báo ở cột Loại hoá đơn, rê chuột thấy số hoá đơn dự thảo chờ phát hành.
- T794: Hoá đơn đã bị điều chỉnh không lập thay thế được, hoá đơn thay thế không điều chỉnh được: mục Thay thế, Điều chỉnh ở menu ⋯ mờ đi, rê chuột thấy lý do.
- T792: Popup Xuất hoá đơn điện tử nhiều chứng từ: nhãn "Ngày hoá đơn", "Ký hiệu" có dòng phụ "Áp dụng cho tất cả" bên dưới, màn thấp không còn bị che. Ô ngày hoá đơn từng dòng cao bằng ô ký hiệu, hết vênh. Dòng Cộng luôn nằm ở đáy danh sách khi cuộn.
- T791: Danh sách Bán hàng gói Plus: cột Loại chứng từ ghi "Xuất bán POS" cho chứng từ đồng bộ từ FABi (trước để trống). Mở chứng từ rồi đóng thì quay về đúng tab đang đứng (Tất cả, Xuất bán POS, Bán hàng), không nhảy về Tất cả. Cột Số hoá đơn tách thành hai cột Mẫu số - Ký hiệu và Số hoá đơn.
- T787: Mọi form chứng từ gọn hơn: khoảng cách giữa các khối và lề trên dưới hẹp lại, bảng chi tiết rộng thêm. Form hoá đơn thay thế, điều chỉnh ẩn ô Ghi chú; ô Lý do thu lại, Email nhận hoá đơn nằm cùng hàng bên phải, sửa được.
- T790: Chứng từ bán hàng có nút Thêm hàng loạt dưới bảng hàng như phiếu mua hàng: tích nhiều hàng một lần, mỗi hàng thành một dòng số lượng 1, giá bán theo danh mục. Lưu chứng từ mua, bán bắt buộc chọn Kho ở đầu phiếu, xem lại không còn trống ô Kho xuất. Tab Bán hàng thêm 6 chứng từ lập tay mẫu tháng 10, 3 chứng từ đã xuất HĐĐT, 3 chứng từ chưa xuất. Form chứng từ bán hàng có ô Email nhận hoá đơn dưới ô Số hoá đơn, ẩn cùng các ô hoá đơn khi tắt Xuất HĐĐT. Chứng từ bán hàng mẫu đã xuất HĐĐT: tiền hoá đơn khớp chứng từ, giảm trừ thuế tính theo tỷ lệ của từng hàng.
- T787: Menu Hoá đơn điện tử, menu ⋯ của hoá đơn đã phát hành có Thay thế, Điều chỉnh: mở form như chứng từ bán hàng, chép sẵn chứng từ gốc, dòng hoá đơn gốc trên cùng kèm link xem, ô lý do bắt buộc, chân form Lưu dự thảo, Lưu và phát hành. Lưu hoá đơn thay thế sinh kèm Huỷ bán ghi âm; ba chứng từ tham chiếu lẫn nhau. Hoá đơn điều chỉnh: chọn Điều chỉnh tăng, giảm cùng dòng hoá đơn gốc, gõ số dương hoặc âm ở số lượng, đơn giá, ô tiền đều được, phần mềm tự đưa dòng về đúng chiều; không sửa khách hàng, kho, kênh bán, người mua, chỉ sửa ngày, ký hiệu hoá đơn, lý do, dòng hàng. Dự thảo phát hành, xoá được ở menu ⋯; hoá đơn gốc chuyển Bị thay thế, Bị điều chỉnh. Danh sách bán hàng thêm cột Loại chứng từ, Tham chiếu. Thẻ Hoá đơn điện tử ở Cấu hình kế toán bỏ chọn mẫu số, tự theo phương pháp tính thuế.
- T784: Cấu hình kế toán xếp 2 cột: Hoá đơn điện tử và Giảm thuế GTGT bên phải, Đánh số chứng từ dồn lên bên trái. Thẻ Hoá đơn điện tử chia khung Kết nối, Thông tin mặc định, Mẫu số ký hiệu theo cửa hàng; bỏ công tắc giảm thuế và ô tích gửi email.

## 10/11/2026
- T789: Bấm số hoá đơn, biểu tượng mắt (form bán hàng, danh sách bán hàng, menu Hoá đơn điện tử) mở thẳng bản hoá đơn điện tử; mũi tên quay lại mở Thông tin hoá đơn điện tử, gọn lại: Số hoá đơn, Mẫu số - Ký hiệu, Ngày hoá đơn, thông tin VAT trên hoá đơn, Tổng tiền trước thuế, Tiền thuế, Giảm trừ thuế (chỉ hoá đơn bán hàng mẫu 2 có giảm trừ), Tổng tiền hoá đơn; thông tin hiện thẳng không chia khung, dòng nào trống thì ẩn. Nút Xem hoá đơn điện tử mở bản hoá đơn nhà cung cấp trả về, có Tải PDF, Tải XML, Chia sẻ PDF, In hoá đơn. Chưa kết nối iPOS Invoice hoặc thông tin hoá đơn chưa khớp thì không xem, không tải được.
- T785: Danh sách bán hàng thêm cột Khách hàng; form thêm mới có ô Kênh bán bắt buộc. Xuất HĐĐT từ danh sách luôn ra bảng ngày, ký hiệu, người mua từng chứng từ, bấm Thay đổi mới mở form VAT. Form VAT có kính lúp tra mã số thuế lấy tên đơn vị, địa chỉ.
- T785: Bán hàng lập tay: "Phát hành" đổi thành "Xuất HĐĐT". Bấm Xuất HĐĐT (chân form, link Xuất trên dòng chưa xuất, chọn một dòng) mở form thông tin hoá đơn: Ngày hoá đơn, Mẫu số - Ký hiệu, người mua Cá nhân hoặc Công ty. Form lập bỏ ô Xuất HĐ cho, thay bằng ô tích Người mua không lấy hoá đơn kèm link Thay đổi thông tin VAT; nút trên form bỏ chữ phím tắt; nút Xuất HĐĐT ở danh sách bỏ số đếm.
- T786: Menu lớn Hoá đơn điện tử ngay trên Kê khai thuế (gói Plus, Pro), 3 tab. Hoá đơn điện tử: danh sách hoá đơn đã phát hành từ chứng từ bán hàng, lọc thời gian, tìm nhanh, chip Đã phát hành, Dự thảo, lọc từng cột, cột Mẫu số - Ký hiệu ghép như màn xuất (vd 1C26TAA); menu ⋯ từng hoá đơn (Gửi CQT, Tải XML, Tải PDF, Gửi email, Tạo TBSS…), chức năng không dùng được thì mờ; chọn nhiều để Gửi CQT, Tải XML, Tải PDF. Điều chỉnh thay thế: theo dõi cặp hoá đơn gốc và hoá đơn mới. Thông báo sai sót: lưu nháp, gửi CQT, xoá. Bỏ tab Hoá đơn điện tử, Điều chỉnh thay thế ở Bán hàng.
- T785: Bán hàng gói Plus, chứng từ lập tay: công tắc Phát hành HĐĐT thay ô Lập kèm hoá đơn; ô Xuất HĐ cho (Sửa mở thông tin người mua Cá nhân, Công ty) và ô tích Người mua không lấy hoá đơn, tự tích với khách lẻ, cá nhân; ký hiệu lấy theo cửa hàng rồi khai báo chung; dải tổng có Tiền trước thuế, Tiền thuế, Tổng tiền hoá đơn; nút Lưu và phát hành. Chứng từ đã xuất không sửa, không xoá, số hoá đơn bấm mở xem hoá đơn. Danh sách: cột Trạng thái xuất HĐĐT, tích nhiều dòng bấm Xuất HĐĐT, popup sửa ngày, ký hiệu, người mua từng dòng.
- T784: Hệ thống, Cấu hình kế toán, thẻ Hoá đơn điện tử: chỉ kết nối iPOS Invoice, bỏ ô chọn nhà cung cấp. Thêm tên người mua khi khách không lấy hoá đơn (mặc định "Bán cho người tiêu dùng"), mẫu số và ký hiệu chung, công tắc áp dụng giảm thuế GTGT theo nghị quyết đang khai. Bảng cửa hàng chọn mẫu số, ký hiệu riêng; để trống thì theo khai báo chung. Nhận ký hiệu máy tính tiền (chữ M ở vị trí thứ 4). Popup phát hành lấy mẫu số, ký hiệu theo khai báo này.

## 09/11/2026
- T783: Hộp chào mừng ở Trang chủ có hai nút "Bắt đầu ngay" và "Xem hướng dẫn", thay cho "Bỏ qua" và "Khám phá ngay". Câu thông báo nêu rõ 3 thông tin sẽ xem: Kết quả kinh doanh, Quỹ tiền, Kê khai thuế. Tiêu đề không còn ngắt dòng giữa "iPOS Accounting".
- T782: Thẻ chi phí phân bổ dư đầu kỳ: lịch phân bổ bắt đầu từ tháng của Ngày bắt đầu làm việc khai ở Hệ thống, Thông tin đơn vị; số kỳ là số tháng còn phân bổ, mỗi kỳ bằng phần còn lại chia đều. Ngày bắt đầu phân bổ của thẻ dư đầu kỳ chỉ xem, cả web và điện thoại. Form thêm, sửa thẻ trên điện thoại có ô số tiền, ô ngày cùng kiểu phiếu thu chi. Danh sách thẻ trên điện thoại có thêm thẻ dư đầu kỳ Chi phí trả trước để thử.
- T780: Đơn vị tính GTGT theo % doanh thu, Xuất bán POS tính Giảm thuế GTGT theo từng món: món không tích Giảm thuế theo quy định ở Danh mục hàng hoá thì không giảm, món bán lẻ tính theo tỷ lệ bán lẻ. Danh sách, chi tiết phiếu, báo cáo bán hàng, điện thoại cùng số. Bảng chi tiết có cột Giảm thuế theo quy định, ẩn sẵn.

## 08/11/2026
- T779: Phiếu chuyển quỹ lưu đúng Từ quỹ, Đến quỹ đã chọn, mở lại không còn về quỹ mặc định. Màn xem phiếu chuyển quỹ trên điện thoại hiện Từ quỹ và Đến quỹ trong cùng một khung.

## 07/11/2026
- T778: Icon trên tab trình duyệt và dấu logo ở góc sidebar đổi sang logo mới: tờ chứng từ, đồng tiền, máy tính, sao vàng, dải xanh iPOS.vn.
- T777: Trang đăng nhập, slide 4 đổi sang hình nhóm lập ngân sách bên máy tính bỏ túi, cùng tone xanh cam với 3 slide kia.
- T775: Điện thoại, xem phiếu chuyển quỹ không còn dòng Địa chỉ và Tháng ghi nhận chi phí; nhãn "Lý do thu" đổi thành "Lý do".
- T774: Trang đăng nhập có chữ giới thiệu mới ở slide 1, 2, 4 và nút chọn ngôn ngữ có cờ ở góc phải (Tiếng Việt, English, 한국어, 中文). Bản mẫu chưa dịch, chọn ngôn ngữ chỉ đổi cờ.
- T773: Trang đăng nhập, hình minh hoạ cột trái to theo bề ngang cột và chiều cao màn, không còn nhỏ trên màn rộng.
- T772: Trang đăng nhập, cột trái đổi sang nền sáng có lưới ô bo góc, khối nghiêng và vòng cam như video hướng dẫn iPOS Inventory. Slider dùng 4 hình minh hoạ cùng tone xanh của app thay cho ảnh chụp màn hình, chữ canh giữa, nút chuyển slide tròn.
- T770: Kho > Tính giá vốn thành màn danh sách: lọc theo tháng, kho, nhóm, hàng hoá; bảng Đầu kỳ, Nhập trong kỳ, Giá vốn theo công thức (II + IV) ÷ (I + III), dòng Cộng, xuất Excel. Nút Chạy tính giá mở hộp chọn kho, tháng, nhóm, hàng; đang chạy có thanh tiến trình và nút Huỷ. Chạy xong báo số mã thành công, mã lỗi; Xem mã lỗi ra bảng mã hàng, kho, lý do lỗi, xuất Excel được.
- T769: Trang đăng nhập làm lại theo bố cục iFaster. Bên trái là slider 4 ảnh màn hình của app, tự chuyển. Bên phải có logo trên cùng, khung nhắc dùng tài khoản FABi, nút mắt xem mật khẩu, ô Nhớ đăng nhập, link Thử mở từ FABi, dòng Đăng ký sử dụng ngay. Trang Quên mật khẩu dùng chung khung. Điện thoại ẩn slider.
- T768: Gói Standard, thẻ Giá vốn nguyên vật liệu ở trang chủ đổi tên thành Chi phí nguyên vật liệu, các màn liên quan ở web và điện thoại đổi theo. Web: xem mọi cửa hàng thì ra bảng cửa hàng, bấm một cửa hàng (hoặc đã chọn cửa hàng ở thanh trên) thì ra bảng mặt hàng NVL gồm Mã hàng, Tên hàng, ĐVT, Tồn đầu kỳ, Mua trong kỳ, Tồn cuối kỳ, Sử dụng trong kỳ, Giá gần nhất, Chi phí NVL. Màn có nút xanh Kiểm kê ngay, bỏ ô lọc tháng (lấy tháng theo trang chủ).
- T767: Gói Standard, giá vốn NVL ở trang chủ chỉ còn 2 phương pháp chung cả công ty: Kiểm kê định kỳ (Tồn đầu + Mua trong tháng − Tồn cuối) và Tổng chi phí mua hàng trong tháng. Chọn ở Hệ thống > Thông tin đơn vị, Danh mục cửa hàng không còn ô chọn. Thẻ Chế độ kế toán thêm Ngày bắt đầu làm việc, bỏ Năm làm việc hiện tại; gói Standard ẩn Ngày đầu năm tài chính.
- T765: Web gói Plus, danh sách Bán hàng có cột Trạng thái phát hành (Chưa phát hành, Đã phát hành) và cột Số hoá đơn. Dòng chưa phát hành có nút Phát hành, mở form như ở chi tiết. Chọn nhiều chứng từ rồi bấm Phát hành HĐĐT thì popup kiểm tra thông tin người mua từng chứng từ, sửa hoặc bỏ chọn dòng thiếu. Gửi xong có bảng kết quả từng hoá đơn và nút phát hành lại dòng lỗi.
- T764: Điện thoại, Công nợ khách hàng gói Plus, Pro hiện dạng thẻ giống Công nợ nhà cung cấp: khách còn nợ, khách trả thừa, đã tất toán tách nhóm, tổng nợ phải thu ghim dưới đáy. Nút Thu tiền mở phiếu thu điền sẵn khách và lý do Thu Nợ.
- T764: Điện thoại, nút Thanh toán ở Công nợ nhà cung cấp mở phiếu chi điền sẵn nhà cung cấp.
- T763: Cấu hình kế toán gói Plus, Pro có thẻ Hoá đơn điện tử: nhà cung cấp, tài khoản kết nối, ký hiệu hoá đơn từng cửa hàng. Web gói Plus, màn Bán hàng: chứng từ lập tay, nhập Excel có nút Xuất hoá đơn điện tử ở chi tiết; danh sách có ô chọn nhiều chứng từ, nút Xuất hoá đơn điện tử, cột Hoá đơn điện tử. Popup xem trước người mua, ký hiệu, tổng tiền rồi Phát hành.
- T762: Web gói Plus, danh sách Bán hàng bỏ chip Đã đồng bộ, Chưa đồng bộ; thay bằng tab Tất cả, Xuất bán POS (hoá đơn FABi), Bán hàng (chứng từ lập tay, nhập Excel). Các tab dùng chung một bảng và các nút Đồng bộ, Excel, Tuỳ chỉnh cột.
- T761: Danh mục Bảng giá: mỗi lần khai giá là một bảng giá có mã BGxxxx, tên, nhiều mặt hàng. Danh sách hiện từng mặt hàng kèm mã, tên bảng giá. Bấm dòng mở form giống Thêm mới với cả bảng giá, sửa được nhiều mặt hàng một lần, có nút Xoá. Lưới Chi tiết giá có phễu lọc dòng như phiếu mua hàng. Mặt hàng đã có giá ở bảng giá khác cùng thời gian, cửa hàng thì hỏi lại trước khi lưu.
- T760: Web gói Plus, Công thức chế biến: danh sách hiện mỗi nguyên vật liệu một dòng, lọc nhanh bằng chip trạng thái, thanh lọc giống danh mục hàng hoá. Form dùng hết bề rộng màn hình, hai khối thông tin; nguyên vật liệu có quy đổi đổi được đơn vị tính; có nút Thêm dòng, Thêm hàng loạt.
- T760: Web gói Plus, Công thức chế biến: phễu mở Bộ lọc nâng cao giống danh mục hàng hoá, có thêm Nguyên vật liệu, Kênh áp dụng; các ô chọn gõ tìm được. Form xếp Đơn vị tính cùng dòng Ngày áp dụng, đơn vị tính hiện cả mã và tên; dòng mới tìm được nguyên vật liệu theo mã hoặc tên.
- T760: Công thức chế biến, sơ chế bỏ trạng thái Nháp ở mọi gói và điện thoại, chỉ còn Đang hoạt động, Không hoạt động.
- T760: Lịch chọn ngày: chữ nút Đầu tháng không còn lấn viền.
- T760: Bộ lọc nâng cao ở mọi màn: mở ô chọn khác thì ô đang mở tự đóng, hai hộp không còn đè nhau.
- T760: Form công thức: panel Thêm hàng hoá không còn bị phủ tối.

## 06/11/2026
- T758: Phiếu hàng bán trả lại có cột như màn Bán hàng: giảm giá, chiết khấu, phí dịch vụ, thuế suất hoặc giảm thuế GTGT. Mặc định chỉ hiện Mã hàng, Tên hàng, ĐVT, Số lượng, Đơn giá, Thành tiền, cột khác bật ở Tuỳ chỉnh giao diện. Phiếu Bán hàng gói Plus thêm cột Phí vận chuyển, ẩn sẵn. Đáy form phiếu trả lại và chứng từ bán hàng thêm tay hiện dạng phép tính như Xuất bán POS: Tiền hàng − Giảm giá − Chiết khấu + Phí dịch vụ = Doanh thu tính thuế, trừ giảm thuế hoặc cộng thuế GTGT ra Tổng thanh toán. Dải này chỉ hiện mục có cột đang hiện trên bảng hàng.
- T757: Phiếu mua hàng có nút tích Chi phí mua hàng cạnh Nhận kèm hoá đơn. Tích thì dải đáy form có ô số tiền và nút Phân bổ, chia chi phí vào từng mặt hàng theo giá trị hàng. Lưới hàng hiện cột Chi phí mua hàng, cộng vào Giá trị nhập kho.
- T759: Web gói Plus, Công thức chế biến ở Danh mục đổi bố cục: danh sách 7 cột có Mã sản phẩm, Mô tả, Trạng thái; form toàn trang một cột giữa, bảng nguyên vật liệu lọc được từng cột, đóng khi đã sửa thì hỏi lại.
- T756: Điện thoại, form sửa công thức: ô sửa được nền trắng, ô không sửa được nền xám. Danh sách hết hở hai bên, dấu cộng nút thêm nằm giữa nút.
- T756: Điện thoại, Công thức chế biến và Công thức sơ chế làm lại theo app IVT: danh sách có tab trạng thái và phễu lọc; chi tiết, thêm, sửa là màn toàn trang; sửa được cửa hàng, kênh áp dụng và nguyên vật liệu. Gói Plus mở được từ Danh mục. Thêm công thức, cả trên web, không còn hỏi chọn cửa hàng trước.
- T755: Các màn bán hàng đổi tên cột Doanh thu trước thuế thành Doanh thu tính thuế.
- T754: Cấu hình kế toán có thẻ Giảm thuế GTGT cho hộ kinh doanh, doanh nghiệp tính GTGT theo % doanh thu: bật tắt giảm thuế, chọn nghị quyết (mới nhất 204/2025/QH15), % giảm mức tỷ lệ, hiệu lực từ ngày đến ngày. Hết hiệu lực thì không giảm. Bật thì Danh mục hàng hoá có ô tích Giảm thuế theo quy định, không bắt buộc. Chứng từ bán hàng tính tiền giảm từng dòng = doanh thu tính thuế × % thuế GTGT của hàng × % giảm, hàng không tích thì không giảm.
- T753: Gói Plus, màn Xuất bán POS đổi tên Bán hàng. Danh sách có cột, ô lọc Nguồn: FABi, Thủ công, Excel, và nút Thêm mới. Chứng từ FABi vẫn chỉ xem như gói Standard. Chứng từ thêm tay có Thông tin chung như phiếu mua hàng, đổi sang khách hàng, kho xuất. Bảng hàng cùng cột với Xuất bán POS: giảm giá, % CK, % phí dịch vụ, doanh thu trước thuế, tiền thuế. Trên thanh tab có ô Chiết khấu, Phí dịch vụ (theo % hoặc số tiền), Thuế GTGT cho cả bill, áp xuống mọi dòng như phiếu mua hàng.
- T753: Doanh nghiệp tính thuế GTGT theo % doanh thu ở mọi gói (trước đây gói Plus, Pro luôn coi là khấu trừ): chứng từ, báo cáo bán hàng ẩn Thuế suất, Tiền thuế, hiện Giảm thuế GTGT như hộ kinh doanh. Doanh nghiệp khấu trừ vẫn hiện Thuế suất, Tiền thuế.

## 05/11/2026
- T751, T752: Màn Người dùng đổi tên thành Người sử dụng. Bảng có thanh lọc như danh sách thu chi: nút phễu, ô tìm theo tên hoặc email, nút Lọc; bộ lọc nâng cao có Chức vụ, Trạng thái, Xác thực. Nút Tuỳ chỉnh cột nằm cạnh nút Thêm mới; Xác thực, Người tạo, Ngày tạo, Người cập nhật, Ngày cập nhật mặc định ẩn. Chỉ bấm icon cây bút mới mở chi tiết. Trong chi tiết, Cửa hàng, Kho chọn nhiều ở hộp hai ngăn, để trống là được xem tất cả; bỏ Tên đăng nhập, Bộ phận, Bắt buộc xác thực hai lớp, Hiệu lực từ ngày; thêm Xác thực, Đăng nhập gần nhất, thông tin người tạo, người cập nhật. Nút Thêm mới tạo tài khoản luôn, không gửi thư mời. Trạng thái còn Đang sử dụng, Không hoạt động. Điện thoại đổi tên, nút Thêm mới và form theo web.
- T750: Danh mục Quỹ tiền gói Standard, Plus: quỹ dùng cho nhiều cửa hàng đổi khối Phương thức thanh toán từ FABi thành Theo cửa hàng, đầu mỗi cửa hàng có ô Số dư. Nhập số dư ban đầu tổng thì hệ thống chia đều cho từng cửa hàng; sửa số từng cửa hàng thì số dư tổng tự cộng lại. Thông tin chung gọn còn 2 hàng.
- T749: Điện thoại, Danh mục cửa hàng: nút Đồng bộ FABi mở màn chọn cửa hàng FABi để lên sổ như web, tích sẵn mọi cửa hàng chưa dùng, nút Lên sổ N cửa hàng. Bỏ nút Thêm từ FABi riêng và tuỳ chọn khai số dư ngay sau khi lên sổ. Màn chọn đang mở thì ẩn nút Đồng bộ FABi để không đè nút Lên sổ.
- T748: Phiếu xuất điều chuyển bỏ ô Cửa hàng nhận, chọn thẳng Kho nhận của cửa hàng khác; cột Đơn giá, Thành tiền đổi thành Giá vốn, Tiền vốn. Lưu phiếu xuất thì tự có phiếu nhập điều chuyển ở cửa hàng nhận, trạng thái Chờ nhập. Phiếu nhập điều chuyển bỏ nút Thêm mới, chỉ sinh từ phiếu xuất; Tham chiếu chuyển xuống dưới; mở phiếu Chờ nhập là sửa được số thực nhận rồi bấm Nhập kho để chuyển Đã nhập; phiếu đã nhập vẫn Sửa được số thực nhận; bỏ mục Sao chép. Phiếu xuất điều chuyển Đã nhập không sửa, không xoá được.
- T747: Phiếu Xuất điều chỉnh, Nhập điều chỉnh đổi tên cột Đơn giá, Thành tiền thành Giá vốn, Tiền vốn.
- T746: Form chứng từ bỏ nút Ghi sổ, Bỏ ghi sổ ở chân form, mọi phiếu.
- T745: Phiếu xuất khác làm như Phiếu xuất huỷ: bỏ người nhận, địa chỉ, mã số thuế; đầu phiếu có Kho xuất bắt buộc chọn. Bảng chi tiết chỉ còn Mã hàng, Tên hàng, ĐVT, Số lượng, Giá vốn, Tiền vốn; đáy form chỉ Tổng tiền. Danh sách bỏ cột Người nhận, Tiền thuế, đổi Diễn giải thành Ghi chú, có thêm lọc Kho, Hàng hoá, Nhóm hàng hoá.
- T743: Bảng Người dùng có cột Hành động, nút Sửa đổi thành icon cây bút.
- T742: Hệ thống, Vai trò đổi tên thành Chức vụ. Màn phân quyền web chọn phân hệ ở ô thả xuống, bảng hiện từng tính năng, ô không có thao tác thì mờ và không bật được. Form Người dùng bỏ ô tự gõ Chức vụ.
- T744: Form chứng từ bỏ nhãn trạng thái Chưa ghi sổ, Đã ghi sổ, Lỗi hạch toán ở đầu form, mọi phiếu.
- T741: Phiếu xuất huỷ làm như Phiếu nhập khác: bỏ đối tượng, người giao / nhận, địa chỉ, mã số thuế; đầu phiếu có Kho xuất bắt buộc chọn. Bảng chi tiết chỉ còn Mã hàng, Tên hàng, ĐVT, Số lượng, Giá vốn, Tiền vốn; đáy form chỉ Tổng tiền. Danh sách đổi cột Diễn giải thành Ghi chú, bỏ cột Tiền thuế, có thêm lọc Kho, Hàng hoá, Nhóm hàng hoá.
- T740: Danh sách Phiếu nhập khác đổi tên cột Diễn giải thành Ghi chú.
- T739: Danh sách Phiếu nhập khác bỏ cột Tiền thuế.
- T738: Danh sách Phiếu nhập khác có thêm lọc Kho, Hàng hoá, Nhóm hàng hoá trong Bộ lọc nâng cao, ghim ra hàng lọc được.
- T737: Phiếu nhập khác bỏ đối tượng, người giao / nhận, địa chỉ, mã số thuế; đầu phiếu có Kho nhập bắt buộc chọn. Bảng chi tiết bỏ cột Kho và thuế, chỉ còn số lượng, đơn giá, thành tiền; đáy form chỉ Tổng tiền.

## 04/11/2026
- T736: Kho, Tồn kho ban đầu sửa ngay trên bảng, không còn màn thêm, sửa: nút + xanh ở tiêu đề bảng thêm dòng mới, mỗi dòng có nút xoá; ĐVT chọn được đơn vị quy đổi, đơn giá đổi theo. Nút Thêm hàng loạt tích nhiều mặt hàng một lần. Cột ô tích luôn ở đầu bảng, tích dòng thì hiện nút Xoá N dòng. Có lọc nhóm hàng hoá và ô lọc dưới tiêu đề mọi cột.
- T735: Tab Báo cáo Thu chi gói Plus (và khối Sổ sách, báo cáo cuối sơ đồ Quy trình) thêm Công nợ khách hàng, Công nợ nhà cung cấp, bỏ Sổ công nợ S4a-DNSN.
- T732: Tab Lịch sử của phiếu (web và điện thoại) gọn hơn: mỗi thao tác một dòng tên, người làm, giờ; dữ kiện ngắn thay câu dài; mỗi chỗ sửa một hàng cũ → mới kèm số tiền chênh.
- T733: Màn thu chi gói Plus giống gói Standard, chỉ thêm tab Đính kèm: lý do, đối tượng chọn ở đầu phiếu, có chi trả nợ nhà cung cấp, tháng tính chi phí, lưu là ghi sổ luôn, không còn bút toán. Màn lập phiếu thu chi điện thoại chưa đổi theo.
- T731: Khối Sổ sách, báo cáo cuối sơ đồ Quy trình liệt kê đủ mọi báo cáo như tab Báo cáo của phân hệ.
- T730: Mọi màn Quy trình bỏ cột Tiện ích liên quan và Thiết lập & Thao tác dưới sơ đồ, chỉ còn Danh mục liên quan. Sơ đồ Mua hàng bỏ ô Nhận hoá đơn đầu vào.
- T729: Tab Báo cáo của phân hệ Mua hàng không còn Sổ công nợ S4a-DNSN. Sổ vẫn xem được ở phân hệ Tiền và màn Báo cáo.
- T728: Phiếu trả lại hàng mua có thêm cột Giá trị xuất kho ở cuối bảng chi tiết.
- T727: Phiếu trả lại đổi tên thành Phiếu trả lại hàng mua, đáy form chỉ còn Tổng tiền, ô tích đổi thành Xuất kèm hoá đơn. Chi tiết phiếu mua có Tiện ích, Trả hàng: mở phiếu trả lại điền sẵn nhà cung cấp, kho, dòng hàng. Hai phiếu hiện mã của nhau ở Tham chiếu.
- T726: Màn xem chi tiết, thêm mới, sửa chứng từ bỏ tab Ghi sổ. Gói Pro vẫn có tab Hạch toán.
- T725: Gói Plus không còn Hoá đơn bán hàng ở phân hệ Bán hàng, chỉ gói Pro có.
- T725: Mọi màn chứng từ bỏ tab Tất cả, Chưa ghi sổ, Đã ghi sổ, Lỗi hạch toán; danh sách luôn hiện tất cả phiếu. Trên điện thoại, mục Chứng từ chưa ghi sổ ở trang chủ mở danh sách tất cả phiếu.
- T724: Danh mục Bảng giá chia 2 tab Giá nhập, Giá bán. Bộ lọc có Trạng thái, mặc định Đang hoạt động; bỏ lọc Loại giá, ĐVT, Đơn giá, VAT. Thêm mới mở sẵn loại giá của tab đang xem.
- T724: Công thức chế biến thêm bộ lọc Kênh áp dụng.
- T723: Danh mục Bảng giá: Thêm mới mở form khai giá một lần cho nhiều mặt hàng, nhiều nhà cung cấp, khách hàng cùng một thời gian áp dụng. Giá nhập có nhà cung cấp, giá bán có khách hàng (để trống là mọi khách hàng). Chọn lại được ĐVT quy đổi, đơn giá tự quy theo. Áp dụng theo cửa hàng thay cho kho. Form chừa menu bên trái.
- T723: Panel thêm, sửa công thức chế biến, sơ chế rộng như form Thêm bảng giá, chừa menu bên trái.
- T722: Danh mục Đơn vị tính có nút Đồng bộ FABi. Quy đổi ĐVT hiện mã kèm tên ở cột Từ ĐVT, Đến ĐVT; bộ lọc bỏ Tỷ lệ, Diễn giải. Danh mục Hàng hoá, Đối tượng, Kho bỏ cột Chức năng.
- T722: Công thức chế biến, sơ chế: thêm, sửa mở panel bên phải như Hàng hoá. Bỏ mã công thức, tổng chi phí, đơn giá, chi phí; chọn lại đơn vị tính khi có quy đổi; Thêm hàng loạt nguyên vật liệu; Trạng thái ở cuối, thêm mới bật sẵn. Áp dụng theo cửa hàng thay cho kho. Bỏ dải giải thích ở đầu danh sách công thức.
- T721: Gói Plus mở thêm theo roadmap: Hoá đơn bán hàng, Xuất hoá đơn điện tử, Hoá đơn điều chỉnh, thay thế, Xuất, nhập điều chuyển kho, Tự động đồng bộ dữ liệu kho, Nhận hoá đơn đầu vào, Đối soát bán hàng với POS, Đối chiếu xuất kho với định lượng. Báo cáo bán hàng, Báo cáo doanh thu có lại ở gói Plus, Pro. Gói Standard không đổi.
- T721: Gói Plus không còn hiện màn, nhãn, ghi chú của gói Pro: bỏ màn khoá mời nâng cấp, phân hệ Chi phí, giá thành, việc và thẻ cảnh báo gói Pro ở Trang chủ, bước gói Pro ở Khoá sổ.
- T721: Gói Plus gọn tiếp. Kho bỏ Xuất bán POS, Xuất bán hàng, Chuyển kho, Công thức chế biến, Tính giá thành đơn giản. Ẩn phân hệ Tài sản cố định, Tiện ích. Khoá sổ chuyển từ Tổng hợp sang Hệ thống như gói Standard.
- T721: Kho gói Plus xếp tab theo luồng: Tồn kho ban đầu, Nhập khác, Điều chuyển, Xuất huỷ, Xuất khác, Kiểm kê, Tính giá vốn. Tab Điều chuyển có hai tab con Xuất điều chuyển, Nhập điều chuyển.
- T721: Doanh nghiệp gói Plus, Pro nộp TNDN theo tỷ lệ trên doanh thu (trường hợp 1, 3 của TT58) không còn hiện Báo cáo kết quả kinh doanh B02-DNSN.

## 03/11/2026
- T720: Doanh nghiệp gói Standard, Plus chọn ngành nghề tính thuế ở hàng hoá, nhóm hàng theo bảng TT58 riêng, không dùng chung danh sách hộ kinh doanh. Danh mục hàng hoá hiện cột Thuế GTGT, Thuế TNDN. Sổ S1, S3a-DNSN tính TNDN theo tỷ lệ mới: ăn uống 2%, bán lẻ 1% (trước ghi nhầm 1,5% và 0,5%). Thuế GTGT khấu trừ thì cột, ô Thuế GTGT là thuế suất người dùng tự chọn (KCT, 0, 5, 8, 10%), không theo ngành nghề; thuế TNDN trên thu nhập tính thuế thì ẩn cột, ô Thuế TNDN.
- T719: Danh mục gói Plus giống gói Standard, thêm Đơn vị tính, Quy đổi ĐVT, Công thức chế biến, Bảng giá. Không còn hiện Mục chi phí, Công việc, Tiền tệ, Tỷ giá, Loại thuế, Bút toán tự động, Hệ thống tài khoản, Nhóm kho. Hàng hoá bỏ cột Giá bán, Kho bỏ cột Nhóm kho, Quỹ tiền có cột Số dư ban đầu. Form hàng hoá bỏ Giá mua, Giá bán, ĐVT phụ, Mã vạch, Hạch toán, Kho mặc định, Tồn tối thiểu, Tồn tối đa, Nhà cung cấp.
- T718: Phiếu chi, chi ngân hàng gói Standard chọn lý do Thanh toán công nợ nhà cung cấp thì phần Chi tiết hiện các phiếu mua còn nợ của nhà cung cấp đó. Mỗi phiếu có Mã chứng từ, Ngày chứng từ, Giá trị đơn, Đã thanh toán, Công nợ, Thanh toán. Tích phiếu muốn trả, số Thanh toán tự bằng công nợ, sửa được để trả một phần. Dòng Tổng ghim dưới, chữ to, đậm. Lưu xong phiếu mua giảm công nợ. Cả máy tính và điện thoại.
- T717: Xuất bán POS gói Standard chỉ hiện một danh sách hoá đơn, không còn chip Tất cả, Đã đồng bộ, Chưa đồng bộ và nút Đồng bộ lại. Điện thoại bỏ ô lọc Trạng thái. Hướng dẫn nhanh bỏ các bước giới thiệu chip.
- T716: Điện thoại, danh sách Xuất bán POS nhóm theo ngày, dưới mỗi ngày là từng đơn POS thay cho từng món. Mỗi thẻ ghi Mã hoá đơn POS rút gọn 5 ký tự cuối (vd #MRSBM), khách hàng, cửa hàng, Thành tiền, bên phải là Tổng tiền in đậm. Bấm thẻ vẫn mở chi tiết đơn như cũ.
- T715: Tab Lịch sử của phiếu trên máy tính và điện thoại theo bản E. Bỏ cột lọc bên trái, chỉ còn một dòng tóm tắt số thao tác, số người, lần sửa gần nhất. Mỗi thao tác là một thẻ ghi Thao tác, Người làm, Thời điểm, Nội dung. Lần sửa có bảng Trước và Sau (máy tính 3 cột, điện thoại mỗi chỗ sửa một khối), dòng bị xoá có nhãn đỏ, đổi tổng tiền thì hiện số chênh, cuối thẻ có khối Lý do sửa.

## 02/11/2026
- T714: Tab Lịch sử của phiếu và danh mục trên máy tính vẽ lại giống app. Bên trái là tổng số thao tác, lần sửa gần nhất và hai nhóm lọc: theo thao tác (Tạo, Sửa, Lưu hoặc Ghi sổ, Xoá) và theo người làm. Bên phải là dòng thời gian theo ngày, lần sửa hiện giá trị cũ gạch ngang và giá trị mới.
- T713: Nhật ký thao tác trên web có hàng lọc ngay dưới hàng tiêu đề, lọc được cả 9 cột. Cột ngày chọn khoảng ngày, cột Chức vụ, Thao tác, Tên chứng từ, Cửa hàng chọn từ danh sách, các cột còn lại gõ chữ. Hàng lọc lọc tiếp trên kết quả sau khi bấm Lọc.
- T712: Gói Standard không còn mục Gói thuê bao ở thanh tab Hệ thống, menu tài khoản và menu thanh bên, trên cả máy tính và điện thoại. Vẫn mở được từ nút Nâng cấp, So sánh gói và nhãn gói cạnh logo. Tab Nhật ký thao tác chuyển xuống cuối. Cấu hình kế toán đổi nhãn Định dạng số thành Tiêu chuẩn định dạng số.
- T138: Thêm đơn vị kế toán, popup đổi tiêu đề thành "Khai báo đơn vị". Chọn Hộ kinh doanh thì chọn tiếp Nhóm doanh thu và Phương pháp thuế TNCN; chọn Doanh nghiệp thì chọn Phương pháp thuế GTGT và TNDN, như Hệ thống, Thông tin đơn vị. Cách tính thuế gói đang dùng chưa kê khai được thì hiện cảnh báo nâng cấp. Lựa chọn tự điền sẵn khi mở Kê khai thuế. Cả máy tính và điện thoại.
- T138: Thêm đơn vị kế toán, popup Kết nối dữ liệu FABi chia 2 bước trên cả máy tính và điện thoại. Bước 1 chọn Hộ kinh doanh hay Doanh nghiệp, điền mã số thuế, tên, địa chỉ (có Tra cứu) và tích cửa hàng. Bước 2 chọn ngày bắt đầu làm việc, xem tiền về quỹ nào, dữ liệu sẽ đồng bộ, bấm Đồng bộ dữ liệu ngay. Thông tin đã khai tự điền sẵn khi mở Kê khai thuế.
- T138: Màn đang thiết lập sổ sách từ FABi (máy tính, điện thoại), dòng cam dưới Doanh thu bán hàng và Thu chi tiền đổi thành "Đang tiếp tục đồng bộ. Xem tiến độ tại Trang chủ."
- T138: Khi chọn cách tính thuế gói đang dùng chưa kê khai được (bước Thông tin kê khai thuế và Hệ thống, Thông tin đơn vị), cảnh báo đổi thành "Tính năng kê khai thuế chưa hỗ trợ cho cách tính thuế này tại gói Accounting Standard. Vui lòng nâng cấp lên Accounting Plus để trải nghiệm." Doanh nghiệp gợi ý thêm Accounting Pro. Ô Hộ kinh doanh bỏ "Chế độ kế toán TT152". Thông tin đơn vị bỏ cảnh báo khi đổi loại hình. Màn mở từ FABi bỏ "chỉ với 1 chạm" (máy tính) và hàng Miễn phí, Dữ liệu an toàn (điện thoại).
- T711: Danh mục cửa hàng, hộp Chi tiết cửa hàng cho chọn lại công ty của cửa hàng, trên cả máy tính và điện thoại. Chọn công ty khác thì hiện cảnh báo toàn bộ số liệu của cửa hàng (chứng từ, sổ sách, số dư, báo cáo) sẽ chuyển sang công ty mới, bấm Chuyển sang công ty mới mới đổi.
- T710: Cấu hình kế toán có thêm mục Quy định chữ số và dấu phân cách, chọn Việt Nam (1.234.567,89) hoặc Quốc tế (1,234,567.89). Bấm Lưu thì số trên chứng từ, danh sách, báo cáo và cách gõ số ở các ô nhập đổi theo kiểu đã chọn, trên cả máy tính và điện thoại.
- T709: Chân thanh bên hiện phiên bản web thay cho nút Thu gọn: bản phát hành ghi số phiên bản, bản thử ghi ngày và mã bản dựng. Bấm vào mở hộp Có gì mới, liệt kê thay đổi 3 ngày gần nhất. Muốn thu gọn hoặc mở rộng thanh bên, rê chuột vào đường kẻ giữa thanh bên và nội dung, bấm nút tròn mũi tên vừa hiện.
- T700: Điện thoại theo tích Chi phí phân bổ nhiều kỳ như máy tính. Danh mục Lý do nghiệp vụ hiện tích ở dòng phụ và màn chi tiết. Phiếu chi lý do có tích này lưu xong mở tạo thẻ chi phí phân bổ. Nhãn Chi phí, ô Tháng ghi nhận chi phí ở phiếu chi (máy tính, điện thoại) theo tích Là chi phí đã sửa trong danh mục.
- T708: Danh mục Lý do nghiệp vụ có thêm thông tin Nguồn ở danh sách và form chi tiết, trên cả máy tính và điện thoại: lý do có sẵn là FABi, lý do tự thêm là Thủ công. Lý do FABi không xoá được, chỉ sửa được Là chi phí, Chi phí phân bổ nhiều kỳ, Nhóm lý do. Lý do thủ công sửa, xoá được.
- T138: Điện thoại, màn mở từ FABi gộp 2 trang giới thiệu thành 1, gọn vừa một màn: bỏ câu mô tả dưới tiêu đề, bỏ ảnh app, hàng cam kết còn Miễn phí, Dữ liệu an toàn.
- T706: Thu chi trở lại cách đồng bộ FABi cũ: bên phải thanh tab có nhãn cam báo số phiếu thu chi chưa đồng bộ và nút Đồng bộ. Bấm nhãn mở hộp liệt kê phiếu, có cột Mã phiếu FABi, Lý do, Nguyên nhân kèm link Map quỹ, Mở khoá sổ. Bỏ chip Chưa đồng bộ ở Thu chi trên máy tính và điện thoại. Hướng dẫn nhanh Thu chi sửa theo. Xuất bán POS giữ nguyên.

## 31/10/2026
- T705: Ô chọn mã hàng ở phiếu nhập, xuất khác, phiếu mua và các phiếu dòng nguyên vật liệu chia 2 tab. Tab Thực đơn hiện mọi mặt hàng từ FABi, kể cả món không theo dõi tồn kho, không có nút thêm mới. Tab NVL hiện nguyên vật liệu có theo dõi tồn kho, mở sẵn khi chưa chọn hàng. Có cả trên điện thoại.
- T704: Hộp Thông tin kê khai thuế: hộ kinh doanh chọn được đủ nhóm 1 tới 4; doanh nghiệp chọn riêng thuế GTGT (trực tiếp, khấu trừ) và thuế TNDN (theo doanh thu, theo lợi nhuận). Gói Standard chọn phần chưa kê khai được thì báo gói Plus, Pro mới đáp ứng. Hộp gọn hơn, ô mã số thuế và tên đơn vị chung một hàng. Hệ thống, Thông tin đơn vị chọn được như trên; đơn vị chưa khai thì để trống phần Thông tin kê khai. Nút Thiết lập thông tin ở Kê khai thuế mở Thông tin đơn vị.
- T703: Hướng dẫn nhanh màn Thu chi và Xuất bán POS trên máy tính tự mở hộp Đồng bộ, chỉ từng mục trong hộp. Sau đó tự bấm chip Chưa đồng bộ, giải thích cột mã FABi, Nguyên nhân, Xử lý và các cột còn lại. Hết hướng dẫn thì hộp đóng, chip về như cũ.
- T702: Thẻ chi phí phân bổ, form thêm mới không còn 2 cột Đã PB tới hiện tại, Còn lại hiện tại. Xem, sửa thẻ đã có vẫn hiện.
- T701: Hướng dẫn nhanh màn Thu chi và Xuất bán POS (gói Standard) có thêm bước bấm nút Đồng bộ, xem chip Chưa đồng bộ (Xuất bán POS thêm chip Đã đồng bộ) và lưu ý các lý do chứng từ chưa đồng bộ.
- T699: Thu chi, chip Chưa đồng bộ có thêm cột Lý do, cột Loại ghi Thu tiền mặt, Chi ngân hàng như danh sách thường. Tab Tiền mặt chỉ hiện phiếu tiền mặt, tab Ngân hàng hiện phiếu ngân hàng; hộp Đồng bộ cũng theo tab. Bảng đồng bộ của Thu chi, Xuất bán POS kéo giãn được cột, nút Excel giống danh sách thường, cột tiền nằm cuối và đứng yên khi cuộn ngang.
- T700: Danh mục Lý do nghiệp vụ thêm tích Chi phí phân bổ nhiều kỳ ở form chi tiết và cột danh sách. Chỉ chọn một trong hai tích Là chi phí, Chi phí phân bổ nhiều kỳ, bỏ cả hai được, lý do mới mặc định không tích. Sửa tích ở lý do có sẵn thì danh sách giữ lại. Phiếu chi chọn lý do có tích Chi phí phân bổ nhiều kỳ thì gợi ý tạo thẻ chi phí. Ghi tăng thẻ, Ghi tăng bổ sung và Khoá sổ nhận mọi phiếu chi có lý do tích này. Lý do Chi phí chờ phân bổ chuyển sang tích này.
- T698: Thu chi, nút Đồng bộ thu chi FABi chuyển xuống thanh công cụ danh sách, thành nút vuông nằm cạnh nút Excel như Xuất bán POS.
- T697: Thu chi có hàng chip Tất cả, Chưa ghi sổ, Đã ghi sổ, Chưa đồng bộ (gói Standard không có Chưa ghi sổ). Chip Chưa đồng bộ liệt kê phiếu FABi chưa vào sổ kèm nguyên nhân, link xử lý, nút Đồng bộ lại và Xuất Excel; bỏ nhãn vàng của T691. Xuất bán POS thêm chip Đã đồng bộ, Chưa đồng bộ, mỗi dòng một món (tên, mã món, ĐVT, số lượng bán). Hộp Đồng bộ thu chi chọn thêm phiếu thu hay phiếu chi. Điện thoại xem được hai trạng thái, không có nút đồng bộ.
- T695: Nhật ký thao tác. Web: bấm vào ô ngày thao tác để chọn từ ngày đến ngày, mặc định hôm nay; nút phễu mở Bộ lọc nâng cao có thêm Tài khoản, Tên chứng từ, Ngày chứng từ. Điện thoại: mở màn chưa có thẻ, bấm phễu mở bảng lọc trượt lên đủ 6 điều kiện, bấm Lọc mới hiện thẻ. Sửa lỗi giao diện điện thoại của Nhật ký làm lệch kiểu chữ, khoảng cách ở một số màn khác.
- T694: Nhật ký thao tác trên web có nút Lọc. Mở màn chưa hiện dữ liệu, chọn điều kiện rồi bấm Lọc mới ra bảng. Khung chi tiết bên phải chỉ mở khi bấm một dòng. Bảng giãn hết bề ngang trên màn rộng.
- T693: Nhật ký thao tác vẽ lại. Web: mở ra lọc sẵn hôm nay, bảng 9 cột (ngày giờ, tài khoản, chức vụ, thao tác, tên chứng từ, số chứng từ, ngày chứng từ, cửa hàng, thiết bị), cuộn ngang khi hẹp. Bấm dòng mở khung bên phải gồm Thông tin chi tiết, Chứng từ, Lịch sử thao tác ghi thành câu, chỉ có nút Đóng. Điện thoại: chạm thẻ mở bảng chi tiết trượt từ dưới lên. Mỗi gói chỉ hiện thao tác, chứng từ có trong gói đó: Standard không có ghi sổ, khoá sổ, duyệt.

## 30/10/2026
- T692: Thanh bên bỏ mục Thao tác nhanh (trang chủ vẫn giữ khối Thao tác nhanh). Gói Standard, Thông tin đơn vị: ẩn ô Phương pháp tính giá xuất kho, Nhóm doanh thu chỉ còn Nhóm 1, Nhóm 2. Màn Kê khai thuế có nút Thiết lập thông tin mở hộp Thông tin kê khai: mã số thuế, tên hộ kinh doanh, người nộp thuế, điện thoại, email, danh sách điểm bán. Bấm nhãn Bổ sung MST (gói Free, Standard) mở thẳng hộp này, không vào lập tờ khai.
- T691: Thu chi có tiện ích đồng bộ thu chi FABi bên phải thanh tab, dùng chung mọi tab. Nhãn vàng báo số phiếu thu chi chưa đồng bộ, bấm mở bảng từng phiếu với cột Lý do (chưa map quỹ, kỳ đã khoá sổ) và link xử lý. Nút Đồng bộ chọn kỳ, cửa hàng rồi báo số phiếu vào sổ, số còn chờ.
- T138, T687: Điện thoại, trang 2 màn mở từ FABi thêm dòng dễ nâng cấp lên gói Plus (hộ kinh doanh), Pro (doanh nghiệp). Popup Kết nối: hai dòng tiền về quỹ thẳng hàng, mũi tên không đè chữ. Trang chủ điện thoại trong lúc chứng từ FABi đổ về: dòng Doanh thu và thẻ Quỹ tiền báo "Đang đồng bộ x / y chứng từ", số liệu tăng dần như bản web. Chip cạnh lợi nhuận đổi thành "Đang tính toán" (cả web).
- T689: Nhật ký thao tác mở cho gói Standard. Web: thanh lọc theo thao tác, tài khoản, cửa hàng, loại phiếu, kết quả, nút Cần chú ý; bảng thêm cửa hàng, loại phiếu, số và ngày chứng từ, số tiền, kết quả, thiết bị, bỏ cột IP; bấm dòng mở khung bên phải ghi ai làm, làm ở đâu, chứng từ, nội dung thay đổi trước và sau, lịch sử của phiếu. Điện thoại: thẻ theo ngày, chip lọc, trang chi tiết đủ các mục như web.
- T687: Kết nối FABi lần đầu: lấy xong danh mục là vào Trang chủ, chứng từ đổ về tiếp. Trong lúc đổ về, Trang chủ có dải vàng báo tổng chứng từ đã về; dòng Doanh thu và từng quỹ báo "Đang đồng bộ x / y chứng từ", số tăng dần; vòng tồn quỹ và hai biểu đồ 13 tháng làm mờ tới khi xong. Popup Kết nối hiện tích xanh danh mục, hai dòng chứng từ báo đổ về tiếp ở Trang chủ. Đồng bộ xong thì bỏ chữ Tạm tính cạnh lợi nhuận.
- T138: Điện thoại, màn giới thiệu khi mở từ FABi gọn chữ, còn 2 trang: trang 1 tiêu đề và ảnh app, trang 2 bốn dòng giá trị ngắn, cam kết miễn phí một hàng, nút Bắt đầu kết nối dữ liệu. Popup Kết nối dữ liệu FABi nằm gọn một màn: câu giải thích ngắn, tiền về quỹ còn 2 dòng (Tiền mặt; Ngân hàng, ví điện tử), một dòng số đơn bán, phiếu thu chi sẽ lấy thay khung bên. Màn Dữ liệu đã sẵn sàng bỏ danh sách danh mục.
- T138: Hộ kinh doanh khai mã số thuế ở Kê khai thuế: cửa hàng đầu tiên mặc định là trụ sở chính (địa điểm kinh doanh chính), bấm Chính ở dòng khác để chọn lại.
- T675: Điện thoại, màn có Hướng dẫn nhanh có nút bóng đèn trên đầu màn, màn chưa xem có chấm cam. Bấm thì chạy tour khoanh từng chỗ, bong bóng chỉ vào như bản web. Thu chi, Sổ quỹ tiền mặt, Kê khai thuế, Xuất bán POS, Kiểm kê khoanh đủ từng bước.
- T138: Hướng dẫn Trang chủ, bước Kê khai thuế có nút "Cập nhật nhanh thông tin mã số thuế"; điền xong mã số thuế là về Trang chủ khen, không còn bong bóng mời lập tờ khai. Màn mở từ FABi: nút chỉ còn "Bắt đầu kết nối dữ liệu".
- T138: Điện thoại, đang theo hướng dẫn mà mở form quỹ thì dải Hướng dẫn nằm yên dưới đầu form, hết nhảy qua lại với tiêu đề màn phía sau (sửa thêm cho iPhone).
- T138: Điện thoại, bong bóng hướng dẫn Trang chủ viền xanh, chữ đậm, không còn chìm vào thẻ trắng phía sau; chỗ khoanh viền xanh; dải Tiếp tục hướng dẫn nền xanh. Bước cuối hướng dẫn có nút Bỏ qua. Đang theo hướng dẫn mà đóng form quỹ chưa lưu thì tự về Trang chủ sang bước sau; đóng hỏi kê khai, hộp lập tờ khai chưa nộp thì về chỉ vào nút Xem lại hướng dẫn.
- T686: Web, màn chưa bấm Hướng dẫn lần nào (vd Khoá sổ, Gói thuê bao) hết rung cả trang lúc nút Hướng dẫn nhấp nháy.
- T685: Web, các màn Hệ thống có Hướng dẫn nhanh riêng: Người dùng, Vai trò và phân quyền, Nhật ký thao tác, Thông tin đơn vị, Cấu hình kế toán, Khoá sổ, Gói thuê bao. Bấm Hướng dẫn thì tour khoanh đúng nút, ô, bảng trên màn.

## 29/10/2026
- T138: Web, bước hướng dẫn Kết quả kinh doanh khoanh trọn cả biểu đồ 13 tháng, không còn bị đáy màn cắt. Điện thoại: màn giới thiệu khi mở từ FABi có nút Quay lại cạnh nút Tiếp từ trang 2; mọi khung khen "Tuyệt vời" viền xanh như khung khen ở màn tờ khai.
- T682: Thu chi, phiếu mẫu "Tiền nhà 6 tháng" đổi số thành PC2610-0260. Lập phiếu chi tiền mặt mới không còn ra hai phiếu cùng số PC2610-0261 trong danh sách. Thẻ chi phí trả trước TPB2610-0011 trên web ghi chứng từ gốc theo số mới.
- T681: Web, Hướng dẫn nhanh chạy kiểu tour như Trang chủ: màn tối, khoanh sáng đúng chỗ, bong bóng nằm cạnh. Bấm Tiếp thì máy tự làm từng bước: mở form phiếu, chọn cửa hàng, bấm Lưu, khoanh phiếu vừa lưu ở đầu danh sách. Bấm vào vùng tối không tắt, chỉ nút Bỏ qua mới tắt. Bỏ qua hoặc Xong thì trả lại như lúc bấm: đóng form, về đúng màn, tab, cửa hàng cũ, xoá phiếu mẫu. Bỏ dải bước dưới thanh tab và số cam.
- T680: Web, nút la bàn đổi thành nút bóng đèn có chữ Hướng dẫn, nền cam. Bước có khung cam thì phần còn lại của màn tối đi. Khung cam quanh hàng tab không còn bị cắt cạnh trên. Bước kế vào bước trong phiếu thì tự mở phiếu, ra ngoài thì tự đóng. Nút tắt đóng luôn phiếu hướng dẫn đã mở.
- T676: Web, dải Hướng dẫn nhanh đi theo vào form phiếu: bấm Ghi một khoản chi hay Thêm mới thì dải nằm ngay dưới thanh đầu form, số cam chỉ vào phần đầu phiếu, bảng Chi tiết, nút Lưu. Lưu xong form đóng, dải sang bước kế. Thu chi, Kiểm kê có thêm bước trong form. Xuất bán POS: số cam bước Tổng cộng chỉ vào ô Tổng cộng dưới bảng.
- T679: Web, bấm nút la bàn thì hiện dải hướng dẫn mỏng dưới thanh tab, mỗi lần một bước, có nút Bước trước, Bước kế. Số cam đánh thẳng lên nút thật của màn, bước đang xem có viền cam. Nút Xem đủ hướng dẫn mở khung nổi bên phải. Hướng dẫn gọi nơi giữ tiền là Quỹ tiền.
- T674: Web, báo cáo mà phần đầu nằm thay thanh tab (phân hệ Báo cáo, Sổ quỹ tiền mặt, báo cáo mở từ tab Báo cáo của phân hệ) có nút la bàn Hướng dẫn nhanh cạnh nút In. Màn Tất cả báo cáo có nút cạnh ô Tìm báo cáo. Khung mở sát dưới thanh trên. Gói Standard có hướng dẫn riêng cho Sổ quỹ tiền mặt.
- T138: Đổi chữ màn mở từ FABi, popup kết nối, màn chờ, câu chào và 3 bước hướng dẫn theo bản PhuongXT chỉnh. Đơn vị chưa có mã số thuế thấy nhãn cam Bổ sung MST ở đầu màn (web, điện thoại), bấm mở Thông tin đơn vị. Kê khai thuế lần đầu bắt buộc nhập CCCD/MST. Bước hướng dẫn thấy trọn khối kèm biểu đồ; lời khen ở bước nộp tờ khai nổi bật hơn.
- T678: Nút trợ lý ✦ góc dưới phải nhấn giữ rồi kéo được sang chỗ khác, để khỏi che ô tổng tiền cuối danh sách. Máy đang dùng nhớ vị trí mới. Bấm nút thì khung chat mở ngay cạnh nút.
- T673: Web có nút la bàn cuối thanh tab ở mọi phân hệ (trừ Trang chủ). Bấm mở khung Hướng dẫn nhanh bên phải: màn này để làm gì, sơ đồ khung màn đánh số khớp từng bước, lưu ý, sơ đồ Đi tiếp theo Quy trình. Lần đầu mở một màn thì nút nhấp nháy. Gói Standard có hướng dẫn riêng cho Thu chi, Quỹ tiền, Kê khai thuế, Xuất bán POS, Kiểm kê; màn khác dùng hướng dẫn chung theo kiểu màn.
- T138: Điện thoại, khi đang làm việc từ hướng dẫn (ghi chi, nhập số dư quỹ, kê khai) có dải mỏng "Hướng dẫn 2/3 · Tiếp tục" ngay dưới tiêu đề màn thay nút dài ở đáy. Trang chủ bỏ dòng nhắc "Chưa trừ tiền nhà, điện…" kèm nút Ghi khoản chi, web và điện thoại.
- T138: Hướng dẫn Trang chủ: ghi khoản chi, nhập số dư quỹ (mở thẳng form quỹ tiền mặt, khoanh ô Số dư ban đầu), lập tờ khai xong thì về Trang chủ, khoanh đúng chỗ vừa đổi và báo "Tuyệt vời…". Khai xong thông tin kê khai thì danh sách tờ khai khoanh cột doanh thu, tiền thuế, mời lập tờ khai. Danh sách Kê khai thuế thêm cột Doanh thu tính thuế, Giảm trừ, Thuế GTGT, Thuế TNCN. Điện thoại cũng vậy: mỗi tờ khai hiện 4 số liệu; danh mục Quỹ tiền gói Standard lưu được số dư ban đầu.
- T138: Mở từ FABi: màn giới thiệu mới (gói Standard miễn phí trọn đời, 4 thẻ giá trị, nút Bắt đầu kết nối dữ liệu). Popup kết nối còn 1 bước: chọn cửa hàng, ngày bắt đầu làm việc, xem tiền FABi về quỹ nào; lấy dữ liệu xong về thẳng Trang chủ. Loại hình, mã số thuế chỉ hỏi khi mở Kê khai thuế, gọn một màn.
- T138: Trang chủ sau khi khởi tạo có hướng dẫn từng bước (Doanh thu, Quỹ tiền, Kê khai thuế) kèm nút làm ngay; nút la bàn để xem lại. Đơn vị mới thấy nhãn Lợi nhuận tạm tính, nút Ghi khoản chi, nhắc nhập số dư két.
- T138: Gói Standard không còn chữ Dùng thử. Tên phần mềm trên giao diện đổi thành iPOS Accounting.
- T138: Điện thoại, màn mở từ FABi chia 3 trang, vuốt hoặc bấm Tiếp. Popup Kết nối dữ liệu, Thông tin kê khai thuế: lựa chọn xếp 1 cột, ô mã số thuế rộng đủ.
- T138: Thêm đơn vị kế toán dùng popup kết nối 1 bước như mở từ FABi (cửa hàng chưa dùng kế toán, ngày bắt đầu làm việc, tiền về quỹ nào), cả web và điện thoại; xong vào thẳng Trang chủ, không hiện hướng dẫn từng bước.
- T138: Popup Kết nối dữ liệu FABi có nút Để sau: bỏ đơn vị đang tạo, quay lại màn trước (màn giới thiệu FABi, hoặc màn đang mở lúc bấm Thêm đơn vị kế toán).

## 28/10/2026
- T672: Web có nút trợ lý ✦ góc dưới phải. Bấm mở khung chat Trợ lý IACC bản mẫu: gõ hàng vừa mua, vd "12 kg thịt bò giá 250k", trợ lý trả bảng hàng, số lượng, đơn giá, thành tiền và nút Lập phiếu mua. Có 3 câu gợi ý bấm thử, nút gửi ảnh trả hoá đơn mẫu.

## 27/10/2026
- T669: Gói Standard: bỏ nút chuông thông báo trên thanh trên (trước đó mở trang khoá Tiện ích). Mở màn ngoài gói bằng đường dẫn thì về màn đầu phân hệ hoặc Trang chủ, không còn trang mời Nâng cấp lên Plus/Pro. Khởi tạo dữ liệu từ FABi, bước Đơn vị: phải nhập tên mới bấm Tiếp tục được.

## 26/10/2026
- T668: Mở từ FABi trên điện thoại, màn Giao diện kế toán IACC: ảnh minh hoạ là trang chủ app, đánh số 1–5; nút Quay lại, Dùng thử luôn nằm sát đáy màn thành 2 ô.
- T667: Khởi tạo dữ liệu từ FABi, màn Đang lấy dữ liệu: lấy cả phiếu thu, phiếu chi tiền từ FABi bên cạnh doanh thu; hiện danh sách việc (danh mục, doanh thu, thu chi tiền, ghi sổ) với dấu xong, đang chạy. Màn xong ghi số chứng từ và phiếu thu chi đã lấy.
- T666: Khởi tạo dữ liệu từ FABi: nút Quay lại, Tiếp tục luôn nằm sát đáy popup, không phải cuộn mới thấy.
- T665: Khởi tạo dữ liệu từ FABi, bước Đơn vị: hộ kinh doanh thấy ô CCCD/MST, không bắt buộc; doanh nghiệp phải nhập mã số thuế mới bấm Tiếp tục được.
- T664: Mở từ FABi, màn Giao diện kế toán IACC dùng ảnh thật trang chủ gói Standard, đánh số 1–5 lên ảnh; thêm mục Thuế và sổ sách, sửa chữ mục Thanh phân hệ, Tổng quan, Chứng từ tự sinh.
- T663: Khởi tạo dữ liệu từ FABi chỉ còn gói Standard, kèm dòng Gói Plus, Pro sắp ra mắt mở bảng so sánh ở tab mới. Dưới thẻ gói tách Quản lý kinh doanh và Kê khai thuế (tích xanh hoặc cảnh báo theo loại hình, nhóm, cách tính thuế); doanh nghiệp có thêm câu hỏi cách tính thuế. Màn Gói thuê bao: Plus, Pro gắn nhãn Sắp ra mắt, bỏ nút Nâng cấp.
- T662: Điện thoại, sửa phiếu mua chưa thanh toán: tích Đã thanh toán hiện ô Quỹ thanh toán như khi tạo mới, không bật bảng Thanh toán. Bấm Lưu thì lập luôn phiếu chi số còn nợ, phiếu mua thành Đã thanh toán.

## 24/10/2026
- T661: Điện thoại, phiếu mua đã thanh toán, bấm Sửa phiếu: hộp báo không còn ghi lặp số phiếu chi.
- T660: Điện thoại, chi tiết phiếu kiểm kê bỏ nút ba chấm: Xoá, Sao chép, Sửa hiện thẳng ở thanh dưới. Phiếu Xuất, Nhập điều chỉnh không còn nút Sửa. Mọi màn chi tiết phiếu trên điện thoại bỏ Xuất Excel.
- T660: Điện thoại, chi tiết phiếu kiểm kê: nút Sao chép, Sửa nằm ngay thanh dưới cùng, nút ba chấm chỉ còn Xoá. Phiếu đã sinh phiếu điều chỉnh thì không có nút Sửa.
- T659: Điện thoại, Lập phiếu kiểm kê: bấm chọn kho mở bảng trượt từ dưới lên, chạm là chọn, không còn bung cả màn hình và nút Áp dụng.
- T658: Điện thoại, phiếu mua đã thanh toán (một phần hoặc đủ) không sửa được: bấm Sửa phiếu hiện hộp báo kèm số phiếu chi, nút Mở phiếu chi để xoá phiếu chi trước. Xoá phiếu chi trả ngay thì phiếu mua về Chưa thanh toán.
- T657: Điện thoại, Lập phiếu kiểm kê: cửa hàng nằm cùng hàng với nhãn Kiểm kê định kỳ, bỏ nhãn Phiếu mới, bỏ dòng Số chứng từ, Diễn giải đổi thành Ghi chú. Điện thoại và web: phiếu kiểm kê đã sinh phiếu Xuất, Nhập điều chỉnh thì không sửa được nữa (vẫn xoá được).
- T656: Điện thoại, sửa phiếu mua cùng bố cục với tạo mới; tích Đã thanh toán ở màn sửa mở bảng Thanh toán. Bảng Thanh toán bỏ hai nút Tiền mặt, Chuyển khoản: chọn quỹ trong một danh sách gồm quỹ tiền mặt và ngân hàng.
- T656: Điện thoại, phiếu mua hàng: chọn kho nhận mở bảng thấp như chọn nhà cung cấp, chạm là chọn. Thẻ hàng hoá hai cột, đơn vị tính nằm trong ô Số lượng, tiền chiết khấu và VAT nằm dưới ô. Chi tiết phiếu ẩn dòng chiết khấu, VAT bằng 0. Tạo mới: tích Nhận kèm hoá đơn cạnh Đã thanh toán, thẻ đầu gọn hơn, Tổng tiền ghim ngay trên nút Lưu khi tạo mới và sửa.
- T654: Điện thoại, danh sách chứng từ không còn gãy dòng trên máy hẹp (360px). Thu chi dòng trên chỉ còn số phiếu và nhãn FABi, quỹ chuyển xuống dòng dưới cạnh đối tượng (vd "Tiền mặt · Bà Nguyễn Thị Hạnh"). Chữ nhỏ hơn một chút ở Thu chi, Mua hàng, Xuất bán POS, Kiểm kê, Nhập kho, Xuất kho. Ô Tổng thu, Tổng chi không còn rớt chữ "đ" xuống dòng.
- T655: Điện thoại, tạo mới phiếu mua hàng: tên ô bên trái, giá trị bên phải; cửa hàng hiện cạnh chip Thủ công; ô tích Đã thanh toán, tích thì chọn quỹ (tiền mặt hoặc ngân hàng); Thông tin hoá đơn VAT bật bằng công tắc. Chi tiết phiếu mua: thẻ đầu gọn, tab Chi tiết gồm Thông tin chung, Thông tin hoá đơn, Hàng hoá; bỏ số phiếu nhập, địa chỉ, mã số thuế, người giao dịch, tổng số lượng, Lịch sử thanh toán. Bấm Thanh toán sửa được số tiền ở mọi gói, Lập phiếu chi là có phiếu ngay. Chi tiết phiếu thu chi bỏ chip loại phiếu.
- T653: Điện thoại, danh sách Thu chi, Mua hàng, Xuất bán POS, Kiểm kê, Nhập kho, Xuất kho cùng một kiểu: mỗi ngày một thẻ trắng, đầu thẻ ghi ngày và tổng tiền hoặc số chứng từ; thẻ tổng không còn khoảng ngày. Thu chi dòng số phiếu kèm nhãn Tiền mặt, Ngân hàng, Chuyển quỹ, FABi, cỡ chữ bằng mua hàng. Xuất bán POS gom món theo ngày.
- T652: Điện thoại, danh sách Thu chi gọn như Lịch sử thu chi: thẻ tổng bỏ khoảng ngày, hai ô Tổng thu, Tổng chi nền trắng. Mỗi ngày một thẻ trắng, mỗi chứng từ ghi diễn giải và số tiền, dòng dưới là số phiếu, đối tượng, quỹ. Bỏ vòng tròn mũi tên màu.
- T650: Điện thoại, phiếu thu chi: Ghi chú tự lấy theo lý do thu, chi; Diễn giải từng dòng (cả dòng thêm mới) tự lấy theo ghi chú, đều sửa được. Phiếu thu đổi nhãn Người nộp thành Người giao dịch.
- T650: Điện thoại, phiếu thu chi: thẻ Chi tiết gọn hơn, dòng mới không tô nền, các ô thấp hơn. Tạo mới thì Tổng cộng ghim ngay trên nút Lưu, không còn dòng "Đang chỉnh sửa". Phiếu mới có sẵn 1 dòng chi tiết, không phải bấm Thêm dòng; chỉ một dòng thì không hiện chữ "Dòng 1".
- T650: Điện thoại, màn tạo mới, sửa phiếu thu chi theo bố cục mới: tên ô bên trái, giá trị bên phải, thẻ Đối tượng, thẻ Chi tiết, một nút Lưu. Phiếu mới chưa có dòng chi tiết, bấm Thêm dòng để nhập số tiền. Bỏ khung số tiền ở đầu màn, ô Số phiếu, ô Địa chỉ. Gói Standard dùng chung form, nhập được nhiều dòng.

## 23/10/2026
- T651: Điện thoại, chi tiết phiếu Xuất bán POS có đủ thông tin như web: thẻ Đơn hàng POS (thêm Số đơn POS), Khách hàng (tên công ty, mã số thuế, người mua, địa chỉ khi khách lấy hoá đơn), Hoá đơn (số, ký hiệu, ngày, mã tra cứu có nút chép; khách không lấy hoá đơn ghi "Không có thông tin HĐĐT"). Hàng hoá có số thứ tự, mã cạnh tên, tổng dòng bên phải, bên dưới là số lượng × đơn giá, giảm giá, thuế. Khung tổng nền xám tách Giảm giá và Chiết khấu, bỏ dòng Phiếu giảm giá. Trạng thái ghi "Đã đồng bộ" như web.
- T647: Web, chi tiết chứng từ (thu chi, mua hàng, kiểm kê, xuất, nhập điều chỉnh, bán hàng, kho) bỏ ô Số phiếu ở cột bên phải. Số phiếu chỉ hiện ở tiêu đề giữa sau khi lưu. Thẻ chi phí phân bổ bỏ ô Số thẻ, số thẻ hiện ở tiêu đề.
- T649: Điện thoại, gói Plus hộ kinh doanh xem, lập phiếu không còn tab Hạch toán, Bút toán rỗng. Link cũ có `?goi=M` mở gói Pro.
- T648: Gói Plus doanh nghiệp có lại bước ghi sổ: chi tiết phiếu có Chưa ghi sổ, Đã ghi sổ, tab Ghi sổ, nút Ghi sổ, Bỏ ghi sổ. Gói Standard và Plus hộ kinh doanh lưu phiếu là xong. Gói Standard doanh nghiệp bỏ cột Khoản mục, Công việc trên phiếu; điện thoại xem Báo cáo kết quả kinh doanh bản lãi lỗ đơn giản như web.
- T646: Gói Standard không còn bước ghi sổ. Chi tiết phiếu (web, điện thoại) bỏ nhãn Chưa ghi sổ, Đã ghi sổ, tab Ghi sổ, nút Ghi sổ và Bỏ ghi sổ; lưu phiếu là xong, xoá phiếu không phải bỏ ghi sổ trước. Danh sách chứng từ, Xuất bán POS (web, điện thoại) bỏ trạng thái ghi sổ, phiếu đồng bộ hiện Đã đồng bộ.
- T645: Điện thoại, danh sách Thẻ chi phí phân bổ: bộ lọc có Kỳ số liệu chọn tháng của năm tài chính (mặc định tháng hiện tại) thay cho Thời gian, công tắc Ẩn thẻ hết phân bổ (mặc định bật). Thẻ ghi tăng sau tháng đang chọn bị ẩn. Thẻ tổng và từng thẻ có Phân bổ tháng này, Còn lại; từng thẻ có ngày ghi tăng, ngày bắt đầu phân bổ.
- T642: Bỏ gói Free, còn 3 gói. Gói Standard mới miễn phí, có tính năng của gói Free cũ. Gói Plus có tính năng của Standard cũ. Plus và Pro cũ gộp thành Pro. Màn Gói thuê bao còn 3 thẻ, bảng so sánh 3 cột. Trình duyệt đang chọn gói cũ tự chuyển sang gói mới tương ứng.
- T644: Điện thoại, màn Thêm thẻ chi phí dư đầu kỳ dùng chung bố cục với Thêm thẻ chi phí. Thẻ đầu kỳ có thêm Giá trị đã phân bổ, Giá trị còn cần phân bổ, Số tháng đã phân bổ, Số tháng còn phân bổ và nhóm Thông tin mua nhập tay. Ô nhập ở cả hai màn có viền.
- T643: Điện thoại, danh sách Thẻ chi phí phân bổ: nút Ghi tăng đổi tên Thêm mới. Gói Free bấm thì chọn Thẻ chi phí hoặc Thẻ chi phí dư đầu kỳ, gói khác mở thẳng màn Thẻ chi phí dư đầu kỳ.

## 22/10/2026
- T641: Web, chi tiết phiếu Xuất bán POS: Số đơn POS và Thời gian xuất, Kênh bán hàng và Thanh toán, Số hoá đơn và Ký hiệu nằm chung một hàng. Bỏ ô Ngày chứng từ. Ghi chú chuyển vào nhóm Hoá đơn, dưới Mã tra cứu.
- T640: Web, chi tiết phiếu Xuất bán POS bỏ tab Ghi sổ, chỉ còn tab Hàng bán.
- T632: Gói Free, Thông tin đơn vị (web, điện thoại) chọn loại hình Doanh nghiệp thì Thông tư áp dụng là TT58, không sửa được; phương pháp thuế GTGT, TNDN cố định theo % doanh thu. Báo cáo theo dõi ở Kê khai thuế hiện Sổ doanh thu bán hàng hoá, dịch vụ (S1-DNSN). Báo cáo kết quả kinh doanh giữ bản đơn giản ở nhóm Kế toán tổng hợp, không theo mẫu B02-DNSN.
- T633: Điện thoại, lập phiếu chi với lý do Chi phí chờ phân bổ: lưu xong hiện bảng nhắc tạo thẻ, bấm Tiếp tục mở màn Tạo thẻ chi phí phân bổ đã điền sẵn tên, số tiền, ngày, chứng từ gốc. Web đã có từ trước.
- T634: Điện thoại, bấm Thu tiền hoặc Chi tiền ở Thao tác nhanh trang chủ thì sheet trượt lên từ đáy để chọn tiền mặt hay ngân hàng.
- T635: Mua hàng, mục Báo cáo theo dõi (web, điện thoại) đổi Sổ chi tiết mua hàng thành Bảng kê chi tiết mua hàng.
- T636: Điện thoại, trang chủ gói Free: thanh nhắc tháng chưa khoá sổ rộng bằng các thẻ khác.
- T637: Web, chi tiết phiếu Xuất bán POS: mỗi ô có nhãn bên trái, giá trị bên phải trên cùng một hàng, giữ 3 nhóm Đơn hàng POS, Thông tin khách hàng, Hoá đơn. Bỏ nút Đóng ở chân phiếu, bấm Esc hoặc nút X để đóng.
- T638: Điện thoại, Lịch sử thu chi, Sổ quỹ tiền mặt, Sổ tiền gửi ngân hàng bớt màu. Tồn đầu, tồn cuối chữ đen, tiền thu xanh lá, tiền chi đỏ, chuyển quỹ chữ đen. Dòng giao dịch không còn biểu tượng bên trái.
- T639: Điện thoại, lập phiếu mua mới không còn ô Phiếu nhập và khối điền chung chiết khấu, thuế GTGT ở đầu danh sách hàng. Chiết khấu, thuế nhập theo từng dòng hàng.
- T552: Điện thoại, lưu phiếu thu chi tiền mặt, ngân hàng, kiểm kê, phiếu kho xong thì hiện bảng Lưu phiếu thành công giống phiếu mua: số phiếu, số tiền, đối tượng, nút Xem chi tiết, Lập phiếu mới, Đóng.
- T631: Điện thoại, lập phiếu thu chi: ô Quỹ không còn dính sát hàng Ngày chứng từ, Số phiếu.
- T628: Điện thoại, danh sách Xuất bán POS và báo cáo Bảng kê chi tiết bán hàng không còn chia nhóm theo ngày. Mỗi thẻ là một dòng hàng: tên hàng, mã khách hàng, số phiếu, ngày, số lượng, thành tiền.
- T629: Điện thoại, phiếu mua chọn Tiền mặt ngay hoặc Chuyển khoản ngay thì ô Quỹ hiện ngay trong phiếu, tự điền quỹ của cửa hàng. Lưu phiếu thì tự lập phiếu chi trả hết, hai phiếu tham chiếu nhau. Bảng Lưu phiếu thành công có nút Xem chi tiết, Lập phiếu mới, Đóng.
- T630: Điện thoại, Thanh toán ngay phiếu mua tự điền đủ số còn nợ. Gói Free không sửa được số tiền, gói khác sửa được để trả một phần.
- T627: Trang chủ gói Free (web, điện thoại), Thao tác nhanh mặc định thay ô Sổ quỹ bằng Kê khai thuế. Máy đã lưu Tuỳ chỉnh thì bấm khôi phục mặc định để thấy.
- T626: Điện thoại, mở một báo cáo thì bảng Bộ lọc báo cáo bật lên ngay; bấm Áp dụng mới hiện số liệu. Đóng bộ lọc khi chưa Áp dụng thì màn báo cáo hiện lời nhắc và nút Chọn điều kiện lọc.
- T623: Điện thoại, phân hệ Kê khai thuế (gói Free, Standard) có giao diện app: thẻ tờ khai cần nộp, danh sách tờ khai theo năm, tìm kiếm, bộ lọc Năm, Loại tờ khai, Trạng thái, nút nổi Lập tờ khai, kê khai 4 bước toàn màn hình; tab Báo cáo theo dõi hiện các sổ TT152 áp dụng với đơn vị. Gói Standard dùng chung màn tờ khai hộ kinh doanh như gói Free, cả trên web. Đổi tên: "Thu, chi tiền" thành "Thu chi", "Danh sách thẻ chi phí" thành "Chi phí chờ phân bổ", "Danh sách tờ khai" thành "Kê khai thuế".
- T625: Điện thoại, Chi phí phân bổ: danh sách thẻ không chia nhóm theo ngày. Mỗi thẻ: số thẻ và diễn giải bên trái, diễn giải dài có dấu ba chấm; trạng thái và số tiền canh phải.
- T624: Điện thoại, Bảng kê chi tiết bán hàng, Công nợ nhà cung cấp, Tổng hợp nhập kho, Chi tiết nhập kho, Báo cáo xuất nhập tồn trình bày giống Bảng kê chi tiết mua hàng.
- T624: Báo cáo xuất nhập tồn gói Free chỉ hiện số lượng trên web, bản in và điện thoại. Gói khác trên điện thoại hiện số lượng trên, tiền dưới. Bỏ báo cáo Tổng hợp nhập xuất tồn trùng nội dung.
- T583: Điện thoại, Chi phí phân bổ: danh sách thẻ giống màn Mua hàng. Hàng lọc có phễu, khoảng ngày, cửa hàng. Thẻ tổng cộng, thẻ nhóm theo ngày ghi tăng. Mỗi dòng ghi số thẻ, nhãn trạng thái, tên khoản, số tiền. Lọc trạng thái nằm trong phễu, nút nổi Ghi tăng.
- T622: Điện thoại, gói Free: màn Bán hàng chỉ còn tab Xuất bán POS như web.
- T621: Điện thoại, phiếu thu, phiếu chi: bảng Chọn đối tượng, Chọn lý do, Chọn quỹ giống bảng Chọn nhà cung cấp, Chọn quỹ của phiếu mua. Nút thêm, tải lại chỉ còn biểu tượng, bấm thêm mở bảng nhập chồng lên, quỹ có số dư.
- T620: Chi tiết Xuất bán POS: cụm Hoá đơn cùng nền trắng như các cụm khác; nhãn đơn không có hoá đơn đổi thành "Không có thông tin HĐĐT".
- T620: Chi tiết chứng từ Xuất bán POS: đơn khách lẻ hoặc không lấy hoá đơn vẫn hiện đủ nhãn Địa chỉ, Mã số thuế, Người mua hàng, Số hoá đơn, Ký hiệu, Ngày hoá đơn, Mã tra cứu; ô không có dữ liệu ghi `—`. Tiêu đề Hoá đơn có nhãn "Không lấy hoá đơn GTGT".
- T616: Điện thoại, phiếu mua: Thanh toán ngay chỉ cho chọn quỹ tiền mặt của cửa hàng lập phiếu. Tab Lịch sử của các phiếu thẳng mép như phiếu thu chi. Ô chiết khấu áp chung rộng hơn, nhập 1.000.000 đủ chỗ. Sheet Chọn nhà cung cấp còn một icon tải lại, sheet Thêm nhà cung cấp có nút X để đóng.
- T615: Điện thoại, Báo cáo kiểm kê không còn đơn giá và số tiền: thẻ hiện số lượng lệch, khối tổng đếm số mặt hàng lệch. Tổng hợp bán hàng ghi Tổng doanh thu thuần, bỏ dòng số lượng và doanh thu.
- T618: Chi tiết chứng từ (thu chi, mua hàng, bán hàng, kho, kiểm kê, Xuất bán POS, tab Hạch toán): kéo mép phải tiêu đề cột để giãn độ rộng cột như ở danh sách, cả khi xem và khi sửa. Độ rộng nhớ trên trình duyệt theo từng màn.
- T617: Gói Free, tháng chọn ở trang chủ thành tháng làm việc: mở báo cáo, danh sách chứng từ, Thẻ chi phí phân bổ đều lọc sẵn đúng tháng đó. Báo cáo Kết quả kinh doanh gói Free chỉ còn một cột số liệu tháng đang xem.
- T614: Điện thoại, phiếu mua hàng thêm mới mặc định không tích Nhận kèm hoá đơn. Phiếu mua gọi là Chiết khấu như web thay cho Giảm giá: dòng Chiết khấu của từng mặt hàng (nhập theo % hoặc theo đ), ô Chiết khấu áp cho tất cả dòng, dòng tổng và màn xem phiếu ghi Tiền chiết khấu.
- T610: Điện thoại, màn xem phiếu mua: nút Thanh toán mở sheet Thanh toán ngay và sheet Chọn quỹ như màn sửa. Lập phiếu chi xong mở luôn phiếu chi vừa lập.
- T609: Điện thoại, phiếu mua màn sửa và thêm mới: thanh tab Phiếu nhập, Lịch sử nằm dưới khung Thanh toán; ô Thuế GTGT áp chung chọn bằng sheet; sheet chọn nhóm hàng, thêm nhà cung cấp thấp hơn sheet phía sau.
- T613: Chi tiết chứng từ Xuất bán POS: nhãn "Đã đồng bộ"; đầu phiếu chia 3 cụm Đơn hàng POS, Thông tin khách hàng, Hoá đơn. Có thêm Số đơn POS, khách lấy hoá đơn GTGT, Mã tra cứu kèm nút sao chép; Kho xuất đổi thành Cửa hàng. Chân phiếu bỏ Phiếu giảm giá, thay bằng dải phép tính từ Tiền hàng tới Doanh thu tính thuế, Tổng thanh toán.
- T612: Điện thoại, bấm Thu tiền, Chi tiền ở thao tác nhanh trang chủ hiện menu nhỏ ngay dưới ô, có biểu tượng, chọn Thu tiền mặt hay Thu ngân hàng, giống nút Lập phiếu thu ở Tất cả quỹ. Tiến độ kiểm kê theo cửa hàng (gói Free) có tiêu đề cột Kiểm kê lần cuối và bỏ số mặt hàng đã kiểm, giống web.
- T608: Điện thoại gói Free, phiếu thu, phiếu chi: dưới Số tiền là ô Diễn giải, bỏ khung gợi ý, ô Ghi chú và mục Chi tiết. Lưu phiếu thì số tiền và diễn giải thành dòng chi tiết, diễn giải là ghi chú phiếu. Phiếu cũ từ 2 dòng vẫn hiện Chi tiết, không thêm dòng được.
- T606: Điện thoại, Tổng hợp bán hàng và Báo cáo kiểm kê trình bày như Bảng kê mua hàng: thẻ gom theo nhóm hàng, theo kho, khối tổng ghim đáy màn hình, bỏ dạng bảng.

## 21/10/2026
- T611: Điện thoại: danh sách, báo cáo chỉ ghi ngày tháng, bỏ thứ. Thao tác nhanh Thu tiền, Chi tiền ở trang chủ hỏi chọn Tiền mặt hay Tiền gửi ngân hàng. Chi phí NVL ở trang chủ ghi đúng cách tính của từng cửa hàng; màn chi tiết đổi được cách tính ngay tại chỗ như web, cách Giá thành nhập tay có ô nhập giá thành từng món; bấm một cửa hàng thì bộ lọc cửa hàng và tiêu đề đổi theo cửa hàng đó. Tiến độ kiểm kê ở khối Hao hụt kiểm kê ghi ngày kiểm kê cuối thay cho số lệch. Đang xem Tất cả cửa hàng mà thêm mới chứng từ thì hiện bảng chọn cửa hàng trước, phiếu lập đúng cửa hàng vừa chọn, không còn tự vào một cửa hàng.
- T605: Gói Free, thẻ chi phí phân bổ (web và điện thoại) chỉ còn loại Chi phí trả trước: ô Loại thẻ, Ghi tăng hàng loạt và danh sách thẻ ẩn Công cụ dụng cụ, Tài sản cố định.
- T602: Điện thoại, tab Nghiệp vụ: dòng Mua hàng bỏ chip cam "Nợ 138,2 tr".
- T601: Điện thoại, phiếu mua hàng khớp đủ mẫu đã chốt. Màn xem: tab ghi "Hạch toán", thẻ bút toán ghi "Giá trị hàng nhập kho", "Thuế GTGT được khấu trừ"; bỏ ô tìm hàng; kho nhập lấy đúng kho của cửa hàng. Màn sửa, thêm mới, hộp thanh toán ngay, chọn và thêm nhà cung cấp, chọn hàng: chỉnh lại bố cục, chữ, khoảng cách cho khớp mẫu.
- T597: Phiếu mua hàng (web và điện thoại): ô Số hoá đơn chỉ nhận chữ số, không dấu chấm, phẩy; ô Ký hiệu tự viết hoa, chỉ nhận chữ và số, tối đa 7 ký tự; gõ tìm ở cột Mã hàng tự viết hoa. Ô mã trên mọi form danh mục (web và điện thoại), cột Mã thẻ chi phí phân bổ, ô Khoản mục phiếu thu chi điện thoại cũng tự viết hoa.
- T604: Điện thoại, phiếu thu chi: bảng chọn đối tượng, chọn lý do cùng kiểu bảng chọn nhà cung cấp của phiếu mua (ô tìm, nút Thêm mới, số lượng, chữ viết tắt, mã). Form thêm đối tượng, thêm lý do cùng kiểu form Thêm nhà cung cấp, lưu xong chọn luôn. Phiếu kiểm kê: sheet chọn hàng cùng kiểu phiếu mua, tích hàng rồi bấm Thêm n dòng.
- T603: Điện thoại, chi tiết phiếu xuất, nhập điều chỉnh: nhãn nguồn chứng từ cạnh tên cửa hàng, bỏ Tổng thanh toán; có dòng Tham chiếu mở phiếu kiểm kê gốc; Ghi chú nằm riêng phía dưới; danh sách hàng chỉ hiện số lượng; menu ba chấm chỉ còn Xuất Excel.
- T600: Điện thoại, phiếu mua hàng làm lại theo Figma. Màn xem có Tổng tiền màu theo tình trạng, khung Thanh toán với thanh tiến độ, 3 tab Phiếu nhập, Hạch toán, Lịch sử. Màn sửa, thêm mới có nhãn trên ô nhập, công tắc Nhận kèm hoá đơn, Giảm giá và Thuế GTGT áp chung. Có sheet chọn hàng hoá, chọn và thêm nhà cung cấp. Chọn Tiền mặt ngay hoặc Chuyển khoản ngay thì chuyển sang lập phiếu chi điền sẵn.
- T599: Tờ báo cáo, mẫu in chứng từ bỏ dòng "Ký hiệu chờ kế toán trưởng duyệt".
- T593: Xem trước in và bản in báo cáo: mã, tên hàng, số phiếu ở mọi cột là chữ đen thường, bấm không mở chi tiết. Màn báo cáo thường vẫn bấm được.
- T595: Hộp Tuỳ chỉnh báo cáo rõ chữ hơn. Menu trái: mục đang chọn là nút bo tròn nền xanh chữ trắng, icon to hơn.
- T594: Báo cáo đổi khổ Dọc, Ngang tự cân bề rộng cột và cỡ chữ. Số, ngày, mã, số phiếu luôn đủ ký tự trên một dòng, không đè cột bên, không tràn khỏi tờ. Tên dài xuống tối đa 2 dòng. Cỡ chữ chọn tay là mức tối đa, khổ chật thì tự giảm.
- T598: Điện thoại, sửa phiếu thu chi giữ nguyên các dòng chi tiết đang có, không còn mất dòng. Dòng vừa thêm có nền xanh nhạt để phân biệt.
- T596: Mẫu in và báo cáo ghi "Cửa hàng" thay cho "Bộ phận": dòng đầu trang phiếu nhập, xuất kho, Bảng kê mua hàng, Địa chỉ (cửa hàng) trên phiếu xuất kho, sổ theo dõi TSCĐ, CCDC tại nơi sử dụng.
- T592: Web, phiếu mua hàng: ô Thuế GTGT trên thanh tab rộng hơn, hiện đủ chữ "Nhiều mức".
- T591: Thao tác nhanh (điện thoại và web) và menu Thu, chi tiền ghi đồng nhất "Thu ngân hàng", "Chi ngân hàng" thay cho Báo có, Uỷ nhiệm chi, Thu/Chi tiền gửi ngân hàng.
- T590: Điện thoại, thẻ chi phí phân bổ làm lại: khối đầu thẻ có Ngày ghi tăng, bỏ khu vực Thông tin thẻ; Mục phân bổ thành danh sách các mục như dòng hàng phiếu mua, trường theo loại (CCDC có số lượng, đơn giá; TSCĐ có số hiệu, mô tả; thẻ dư đầu kỳ có giá trị, số tháng đã phân bổ) và nhãn Ngừng phân bổ. Tab Lịch phân bổ lọc theo mục, gom theo năm, kỳ Đã / Chờ / Ngừng phân bổ. Tab Lịch sử cùng khuôn phiếu thu chi. Sửa thẻ: sửa từng mục, gõ lại tiền từng kỳ, lưu mà tổng lệch thì hỏi điều chỉnh về kỳ cuối. Web gói Free, Standard: kỳ sau tháng hiện tại ghi Chờ phân bổ.
- T587: Web, hộp Tuỳ chỉnh báo cáo làm lại. Tab Cột gom SL, Giá trị theo nhóm (Tồn đầu kỳ, Nhập, Xuất...), có ô tìm cột, tick cả nhóm. Gom nhóm được tối đa 3 cấp, chọn bằng nút, chuyển Chi tiết / Tổng hợp ngay trong hộp. Người ký sửa theo dòng, có xem trước chân trang khi in. Cỡ chữ chọn bằng dãy nút.
- T588: Điện thoại, form Lập phiếu kiểm kê làm lại theo khung phiếu mua hàng: tồn thực tế tự điền bằng tồn hệ thống (âm thì 0), sửa được; mỗi mặt hàng hiện chênh lệch kèm nhãn Thừa, Thiếu và cách xử lý Nhập, Xuất điều chỉnh; cuối phiếu đếm số mặt hàng chênh lệch, thừa, thiếu. Màn Kiểm kê có 4 tab Kiểm kê, Xuất điều chỉnh, Nhập điều chỉnh, Báo cáo; Nghiệp vụ bỏ mục Điều chỉnh kho.
- T589: Điện thoại, lập và sửa phiếu thu chi: mỗi dòng chi tiết lấy diễn giải làm tiêu đề, nút Thêm dòng viền nét đứt, dòng Tổng cộng chỉ hiện khi phiếu có từ 2 dòng.
- T586: Phiếu mua hàng, bán hàng mẫu đã thanh toán hoặc thanh toán một phần có phiếu chi, thu mẫu đi kèm bên Thu chi. Dòng Tham chiếu trên chi tiết phiếu hiện số phiếu, bấm mở được, hai chiều.
- T585: Web, chi tiết chứng từ có một dòng "Tham chiếu" cuối phần thông tin chung, liệt kê các chứng từ liên quan (phiếu chi, thu; thẻ chi phí; phiếu điều chỉnh; phiếu nhập, xuất; phiếu gốc), bấm số để mở.
- T584: Web, xem chi tiết chứng từ: Chứng từ trước, Chứng từ sau thành 2 nút mũi tên bên trái nút Tiện ích, không còn nằm trong menu Tiện ích.
- T582: Điện thoại, mọi danh sách chứng từ Bán hàng (gồm Xuất bán POS) và mọi tab Kho cùng khung với Mua hàng: thanh tiêu đề, hàng tab, hàng lọc, thẻ tổng, sắp xếp, nhóm theo ngày. Danh sách kho không hiện tiền.
- T581: Điện thoại, thẻ phiếu trong danh sách Mua hàng có viền mảnh, tách rõ khỏi nền.
- T580: Web, chi tiết phiếu mua hàng có nhãn tình trạng thanh toán (Chưa thanh toán, Thanh toán một phần, Đã thanh toán) ở góc phải thanh Thanh toán.
- T579: Điện thoại, bấm chọn khoảng ngày ở Xuất bán POS, bộ lọc danh sách, bộ lọc báo cáo trên iPhone hiện đủ hộp lịch giữa màn, hết cảnh chỉ thấy một dải nền tối.
- T578: Web, báo cáo bỏ ô lọc "Ẩn dòng không phát sinh". Báo cáo luôn ẩn dòng không phát sinh, phễu lọc không còn đếm ô này.
- T572: Điện thoại, màn Nghiệp vụ: phân hệ Thu chi chỉ còn mục Thu, chi tiền. Chuyển quỹ mở ở tab Chuyển quỹ trong danh sách, số dư ban đầu khai ở Danh mục Quỹ tiền.
- T576: Web, mọi sổ, báo cáo có phần đầu mới: tên báo cáo kèm sao ghim, dòng kỳ, cửa hàng, điều kiện lọc ngay dưới tên; nút Xuất, Tuỳ chỉnh, In cùng hàng tên; thanh lọc có ô Tìm và ô Cửa hàng (khi xem tất cả cửa hàng); bảng số liệu bỏ tiêu đề lặp; tờ in ghi Tên, Thời gian, Cửa hàng không lặp.
- T573: Điện thoại, chi tiết phiếu Xuất bán POS dạng biên lai, không còn tab: thẻ Thông tin đơn thêm cửa hàng, kênh bán hàng, PTTT; danh sách hàng hoá có ô tìm, VAT % chỉ hiện khi thuế khấu trừ; cuối phiếu đủ các khoản tiền hàng, giảm giá, phí dịch vụ, phí vận chuyển, doanh thu trước thuế, thuế, tổng tiền.
- T562: Điện thoại, danh sách chứng từ mua hàng có lại nút Thêm mới, giống danh sách Thu chi.
- T563: Điện thoại, nút quay lại lùi đúng 1 bước, hết cảnh qua lại giữa hai màn.
- T564: Điện thoại, hàng tab Chứng từ mua hàng, Báo cáo theo dõi chữ cùng cỡ với Thu chi.
- T565: Điện thoại, phiếu thu chi lập mới và sửa không đổi được cửa hàng, loại phiếu.
- T555: Điện thoại, phiếu thu chi mọi gói có dòng chi tiết và nút Thêm dòng. Từ 2 dòng, số tiền đầu phiếu là tổng các dòng.
- T566: Điện thoại, sổ S1a hiện tên ngắn "Sổ doanh thu bán hàng" ở thanh đầu và danh sách báo cáo.
- T567: Điện thoại, báo cáo kết quả kinh doanh nền trắng.
- T568: Điện thoại, Sổ quỹ, Sổ ngân hàng: 4 thẻ tồn, thu, chi gọn như Lịch sử thu chi.
- T571: Điện thoại, chọn khoảng ngày để lọc dùng hộp lịch mới ở Xuất bán POS, bộ lọc danh sách chứng từ, Thu chi và bộ lọc báo cáo: 4 kỳ nhanh Tháng trước, Tháng này, Tuần trước, Tuần này; cột số tuần; bấm ngày đầu rồi ngày cuối. Bộ lọc danh sách không còn mục "Tất cả" thời gian.
- T570: Điện thoại, Xuất bán POS: thêm ô tìm theo số, ghi chú, tên món và các nút lọc Khách hàng, Thanh toán, Hàng hoá, Tồn kho như bản web; nút Xoá lọc bỏ hết điều kiện.
- T569: Điện thoại, danh sách Thu chi: Bộ lọc có thêm dòng Loại phiếu (Thu, Chi tiền mặt, Thu, Chi ngân hàng, Chuyển quỹ), chọn được nhiều loại, chỉ hiện loại của tab đang chọn.
- T557: Phiếu mua hàng, bán hàng: ô Hạn thanh toán chọn ngày bằng lịch như ô Ngày chứng từ, vẫn gõ tay được.
- T556: Xem trước khi in báo cáo: cột Số phiếu chữ thường, màu đen như ô khác, không bấm được, không tràn sang cột bên.
- T561: Bộ lọc nâng cao: icon lịch ô Thời gian không đè nút ghim; bỏ kéo thả đổi chỗ ô lọc. Tuỳ chỉnh cột vẫn kéo thả được.
- T558: Xem phiếu Xuất bán POS: chân phiếu như Mua hàng, nút In phiếu bên trái, Đóng bên phải, dải tổng có Tiền hàng, Tiền thuế GTGT.
- T559: Sidebar: chip Ctrl K ở nút tìm kiếm gọn, căn phải.
- T560: Trang chủ web, thẻ Quỹ tiền ghi đủ số tiền, không rút gọn "tr".
- T551: Điện thoại, danh sách Thu chi: thẻ tổng ghi đủ Tổng thu, Tổng chi, bỏ số tổng gộp.
- T553: Điện thoại, sổ S1a-HKD: phần báo cáo có thẻ tiêu đề kèm Tổng cộng, doanh thu theo ngày. Nút Xuất báo cáo ra Excel ở đáy màn.
- T554: Điện thoại, danh sách chứng từ mua hàng: thẻ tổng, nhóm theo ngày kèm tổng ngày, mỗi dòng có số hàng hoá và nhà cung cấp.
- T539: Điện thoại, lập chứng từ: danh sách chọn hàng hoá, lý do có nút ⊕ thêm mới và ↻ tải lại thay nút xanh to. Phiếu thu, phiếu chi thêm được lý do ngay tại phiếu, lưu xong chọn luôn. Không còn tạo kho mới ở danh mục Kho và tại phiếu, không tạo quỹ tại phiếu. Phiếu thu, phiếu chi xếp lại ô: Ngày chứng từ, Số phiếu, Quỹ, Lý do, rồi Đối tượng, Địa chỉ, Người giao dịch, Ghi chú. Xem phiếu thu, phiếu chi: menu Thao tác chứng từ bỏ Bỏ ghi sổ và In phiếu; gói Free không còn tab Đính kèm; đầu màn chỉ ghi cửa hàng, bỏ ngày giờ; tab Chi tiết bỏ dòng Quỹ trùng khung quỹ; nhãn Chi phí nằm dưới tên lý do chi, chỉ hiện ở lý do chi phí; nhãn loại phiếu to hơn, nhãn Thủ công/FABi nhỏ cạnh tên cửa hàng, khoảng trống dưới thanh đầu gọn lại, dòng chứng từ liên quan ghi chung là Tham chiếu (cả phiếu kiểm kê), hỏi xoá phiếu là popup nhỏ trên nền phiếu, sửa phiếu không mất lý do, sao chép mang đủ nội dung phiếu gốc, xoá thẻ chi phí mở từ Tham chiếu có hỏi xác nhận, danh sách thu chi nút "Thêm mới" chỉ hiện loại phiếu của tab đang chọn, tab Chi tiết bỏ dòng Số phiếu.
- T529: Điện thoại, báo cáo: bộ lọc lọc thật dữ liệu, số tổng và tồn tính lại theo điều kiện lọc. Mọi báo cáo có hàng tên và hàng lọc giống Sổ quỹ tiền mặt. Thẻ Tổng cộng danh sách thu chi nền trắng. Sổ quỹ bỏ đường kẻ thừa trên Tồn cuối ngày.
- T541: Bộ lọc nâng cao: ô Thời gian hiện đủ chữ hai ngày, icon kéo và icon lịch không còn đè lên chữ.
- T542: Menu nút Thêm mới ở Thu chi: Thu tiền, Chi tiền dùng icon nét mũi tên tải xuống, tải lên.
- T543: Xuất bán POS: số chứng từ chữ xanh, bấm vào mở chi tiết phiếu.
- T544: Nút Excel, Xuất Excel, Tuỳ chỉnh cột ở mọi màn dùng chung icon với Thu chi.
- T545: Hộp Chọn cửa hàng trước khi lập chứng từ theo khung hộp thoại chung.
- T546: Phiếu mua hàng, ô Chiết khấu: nút chọn kiểu ghi "%" và "đ"; đổi kiểu thì cụm Chiết khấu đứng yên.
- T547: Chi tiết phiếu: ô ĐVT là ô chọn, chỉ có ĐVT chính và ĐVT quy đổi của mã hàng dòng đó. Dòng chưa chọn mã hàng thì khoá ô.
- T548: Bảng chi tiết trong form phiếu: hàng tiêu đề và hàng Tổng cộng nền xám đậm hơn.
- T549: Nút phễu ở màn danh mục: số đếm nằm ở góc nút; ô để giá trị mặc định (vd Trạng thái Đang hoạt động) không tính là đang lọc.
- T535: Hàng lọc mọi danh sách web: phễu đầu, các ô lọc, nút Lọc cuối. Ô chọn nhiều giữ rộng 220px, chọn nhiều hiện chip tên đầu và +N. Hộp chọn hai ngăn Chưa chọn | Đã chọn có ô tìm riêng mỗi ngăn. Bộ lọc nâng cao xếp lưới 3 cột, ghim ô ra hàng lọc, kéo thả đổi thứ tự.
- T528: Điện thoại, phiếu mua hàng: chọn hàng xong hiện ngay thẻ điền số lượng, đơn giá, giảm giá, VAT, tổng tiền, ghi chú, có nút nhân bản dòng. Ô % bỏ số 0 đứng đầu. Ô Số hoá đơn, Ký hiệu bỏ gạch dưới.
- T536: Điện thoại, tab Lịch sử của màn xem phiếu thành dòng thời gian theo ngày: ai làm, lúc nào, trường nào đổi từ gì sang gì. Thẻ ở màn xem và lập phiếu thu chi cách mép 16px, bo 4 góc. Nút quay lại ở thẻ chi phí phân bổ đổi sang mũi tên ←.
- T538: Điện thoại, trang chủ: ô chọn cửa hàng ghi "CH:" thay "CN:".
- T538: Điện thoại, lập phiếu thu, phiếu chi: bấm chỗ nào trên dải số tiền cũng nhập được. Danh sách chọn đối tượng lấy từ danh mục, mỗi dòng ghi mã và loại; nút ⊕ mở form thêm đối tượng, lưu xong chọn luôn; mở danh sách không còn bị phóng to trên iPhone. Ô Địa chỉ bỏ nhãn Tự điền. Tháng ghi nhận chi phí chỉ hiện ở phiếu chi có lý do chi phí. Diễn giải đổi thành Ghi chú.
- T537: Phiếu mua hàng: ô Chiết khấu đứng trước ô Thuế GTGT trên thanh tab.
- T527: Điện thoại, Lịch sử thu chi: mỗi ngày hiện Dư đầu ngày ở trên, giao dịch cũ trước mới sau, Dư cuối ngày ở dưới. Chi tiết phiếu thu chi bản Free chỉ còn tab Chi tiết và Lịch sử. Chi tiết phiếu kho bỏ tab "Chi tiết (n)" thừa.
- T530: Danh sách chứng từ bán hàng, Chi phí phân bổ bỏ khung xem chi tiết ở dưới bảng. Mở phiếu bằng đúp chuột vào dòng.
- T532: Danh sách Báo cáo: báo cáo con dùng icon nét, nhóm báo cáo giữ icon khối. Menu nút Thêm mới bỏ ô nền xám quanh icon.
- T533: Icon khối trên web đổi từ xanh cam sang xanh đậm nhạt, giống điện thoại.
- T534: Ô chọn khoảng ngày ở hàng lọc: icon lịch không còn dính sát chữ ngày.
- T531: Danh sách Chi phí phân bổ và các danh mục kiểu chứng từ: bảng nằm sát hàng lọc, không còn khoảng trống lớn ở giữa.

## 20/10/2026
- T526: Điện thoại, lập phiếu: ở Tất cả chi nhánh bấm thêm mới thì chọn chi nhánh trước, phiếu sau trong phiên dùng lại chi nhánh đó. Ô quỹ chỉ hiện quỹ đúng loại tiền và chi nhánh. Ô nhập nền trắng, ô chỉ đọc nền xám. Phiếu mới để trống, phiếu lưu giữ trong phiên, F5 về dữ liệu mẫu. Chip loại thu chi có màu. Gói Free chỉ có Diễn giải và Thành tiền.


- T524: Form toàn màn hình của thẻ chi phí phân bổ lúc xem đổi nút Tiện ích, Sửa, Đóng sang cỡ thường, chân form cao bằng lúc bấm Sửa.

- T510, T511: Mọi màn danh sách web (chứng từ, danh mục, báo cáo, Danh mục cửa hàng) dùng chung một hàng lọc: nút phễu có số ô đang lọc, các ô lọc ngoài, nút Lọc. Đổi điều kiện thì nút Lọc hiện chấm cam, bấm Lọc mới tải lại. Ô Thời gian mở bảng chọn 2 tháng. Ô chọn nhiều hiện tên đầu và "+N". Nút Thêm mới màu xanh, có nhiều loại thì thả menu chọn. Tải từ HĐĐT, FABi, iPOS Inventory thành nút vuông Đồng bộ. Excel, Tuỳ chỉnh cột xuống hàng 2 bên phải.

- T519: Điện thoại, trang chủ gói Free: chip Năm, Tháng mở bảng chọn trượt từ dưới lên như chip cửa hàng. Khối Quỹ tiền có vòng tròn ở giữa, mỗi quỹ có nhãn tên và % kéo ra quanh vòng. Nút Tất cả quỹ mở bảng nhỏ ghi số tồn từng quỹ. Nút Tạo phiếu mua hàng, Thanh toán nhà cung cấp, Kiểm kê ngay đổi chữ xanh, icon như bản web.

- T520: Điện thoại: icon khối bỏ chi tiết màu cam, đổi sang xanh đậm, xanh nhạt như icon màn Báo cáo. Hộp Lãi lỗ theo cửa hàng: cột 3 cửa hàng thẳng hàng.

- T521: Điện thoại, danh sách Thu chi, chứng từ và Báo cáo: chỉ nút phễu mở bộ lọc, các ô bên phải tô xám, chỉ để xem điều kiện đang lọc. Bộ lọc có thêm Chi nhánh, Trạng thái. Báo cáo nào cũng có nút phễu. Bấm kính lúp ở báo cáo không còn nền vàng.

- T522: Điện thoại, màn xem, sửa, tạo phiếu: hết dải trống hai bên, kéo xuống cuối thấy đủ nội dung, không bị thanh nút đáy che.

- T523: Form chi tiết phiếu thêm khoảng cách 12px giữa hàng tab và lưới chi tiết. Thẻ chi phí phân bổ toàn màn hình bỏ hiệu ứng trượt và will-change để chữ rõ nét ngang phiếu thu chi; nhãn ô màu xám, cỡ chữ ô nhập 14px.

- T518: Form toàn màn hình lúc xem đổi các ô nhập sang nền trắng chữ đậm thay vì nền xám; lúc sửa giữ nền xám. Thẻ chi phí phân bổ đổi chân form sang nền trắng và dùng icon nét mảnh.

- T517: Biểu tượng góc trái form phiếu chứng từ (ChungTuForm, Xuất bán POS, Ghi tăng hàng loạt) đổi sang bộ icon nét mảnh như phiếu thu chi.

- T516: Lưới chi tiết mọi phiếu toàn màn hình ôm theo số dòng, kẻ dọc mờ đồng bộ ở tiêu đề, thân và dòng tổng; tiêu đề cột số căn phải; nền tiêu đề xám nhạt; chữ và đường kẻ đậm rõ hơn.

- T515: Gói Free, Quy trình chi phí phân bổ bỏ nút Tất cả báo cáo ở giai đoạn Theo dõi thẻ chi phí; nút Thẻ chi phí phân bổ ở mục Chưa chi tiền gọn bằng nút Chi tiền mặt; ô mở form tạo mới mang dấu +, ô mở danh sách mang dấu >.

- T514: Gói Free, Quy trình chi phí phân bổ: bấm Thẻ CPPB dư đầu kỳ mở thẳng form ghi tăng đầu kỳ. Chi tiền mặt, Chi ngân hàng gọn trên 1 hàng. Thêm mục Chưa chi tiền cần ghi nhận chi phí trả trước với nút Thẻ chi phí phân bổ để tạo thẻ cho khoản thanh toán sau. Nút giai đoạn 3 đổi thành Quản lý thẻ chi phí phân bổ.

- T512: Danh sách thẻ chi phí phân bổ có 2 nút riêng Ghi tăng, Ghi tăng đầu kỳ đứng cạnh nhau như nút Thu tiền, Chi tiền ở Thu chi. Ghi tăng bổ sung mở từ dải cảnh báo khi còn khoản chi chưa tạo thẻ.

- T513: Form phiếu trên máy tính: lưới chi tiết có khung viền đủ 4 cạnh, bo góc. Chân phiếu lúc thêm mới, sửa đổi sang nền trắng như lúc xem; nút Lưu và thêm màu xanh.

- T505: Điện thoại, màn Nghiệp vụ và màn Khác có đầu trang nền xanh như danh sách Báo cáo; màn Khác thêm ô tìm danh mục, thiết lập. Bảng Kết quả kinh doanh trang chủ điện thoại thẳng cột số tiền. Máy tính: khối Mua hàng và Hao hụt kiểm kê có nút Xem sổ; 2 nút dưới biểu đồ Quỹ tiền căn giữa; cột số thứ tự danh sách chứng từ đổi thành # và gọn hơn; bấm ô ở thanh lọc ngang chỉ để gõ, bấm phễu mới mở bảng chọn; lưới chi tiết phiếu nằm gọn trong khung.

- T506, T509: Gói Free ẩn báo cáo Thẻ kho (bấm hàng ở Xuất nhập tồn vẫn mở được), Tổng hợp xuất kho, Chi tiết xuất kho. Quy trình kho gói Free bỏ bước Theo dõi nhập xuất. Thẻ Mặt hàng giá vốn cao ở trang chủ Free dẫn sang Xuất nhập tồn.

- T508: Bộ lọc báo cáo trên máy tính bỏ ô Tìm trong báo cáo và bộ lọc Đơn vị tính; mở báo cáo mặc định ẩn dòng không phát sinh.

- T507: Màn Gói thuê bao ghi đủ chế độ kế toán của từng gói: Standard TT58 và TT152, Plus và Pro TT133 và TT99.
- T504: Danh sách chứng từ, bộ lọc nâng cao có lại mục Cấu hình tham số lọc. Bật ô nào thì ô đó hiện trên thanh công cụ, tối đa 4 ô, kéo để đổi thứ tự. Thời gian, Tìm kiếm cũng tắt được.

- T503: Trang chủ gói Free trên máy tính: bảng Kết quả kinh doanh thẳng cột số tiền, % và mũi tên ở mọi dòng. Vòng tròn Quỹ tiền to hơn, 2 biểu đồ cột 13 tháng cao hơn. Ba dòng chi phí nền trắng, các dòng có đường kẻ ngăn, góc nền không còn khuyết.

- T339: Trang chủ gói Free trên máy tính, Tiến độ kiểm kê theo cửa hàng xếp cửa hàng chưa kiểm, lệch nhiều lên đầu. Có hơn 4 cửa hàng thì chỉ hiện 4, thêm dòng Đã kiểm x/y cửa hàng và nút Xem tất cả mở hộp đủ danh sách.

- T502: Gói Free, Báo cáo kiểm kê trên máy tính và điện thoại bỏ các cột Tồn đầu, Nhập trong kỳ, Xuất trong kỳ, Tồn cuối hệ thống, Tồn cuối thực tế, chỉ còn số lượng Thừa, Thiếu.

- T501: Gói Free, Danh mục đối tượng lại có loại Khách hàng: danh sách hiện các khách hàng có sẵn, thêm mới ở danh mục hoặc ở nút thêm đối tượng trong chứng từ chọn được loại Khách hàng.

- T494: Mọi báo cáo trên máy tính, cuộn bảng dài thì dòng tổng cộng cuối bảng (Cộng phát sinh, Tồn cuối kỳ...) luôn hiện ở đáy, dòng Tồn đầu kỳ, Số dư đầu kỳ luôn hiện ngay dưới tiêu đề cột.

- T492: Phiếu mua hàng, góc phải thanh tab có ô Thuế GTGT và Chiết khấu. Chọn thuế suất thì áp cho mọi dòng, dòng thêm sau tự lấy mức đó (vẫn chọn lại được trên dòng). Chiết khấu chọn theo % (tối đa 100%) thì áp cho mọi dòng, chọn theo số tiền thì tự chia cho các dòng theo thành tiền.

- T491: Sổ quỹ tiền mặt và danh sách phiếu ở màn Chi phí hoạt động (trang chủ gói Free) bấm số phiếu mở chứng từ chi tiết. Báo cáo kết quả kinh doanh gói Free bấm dòng Doanh thu mở Tổng hợp bán hàng. Màn Chi phí NVL: tên cửa hàng hiện màu liên kết, số phiếu nhập mua, phiếu xuất huỷ, điều chỉnh bấm mở chứng từ. Gói Free ẩn báo cáo Công nợ khách hàng. Bấm từ báo cáo này sang báo cáo khác (vd Xuất nhập tồn sang Thẻ kho) có nút quay lại đúng báo cáo vừa xem.

- T483: Trang chủ gói Free, Chi phí hoạt động cộng từ phiếu chi thật (tiền mặt, ngân hàng) có lý do là chi phí; bấm từng lý do mở ngay trong màn danh sách phiếu chi tiền mặt, ngân hàng của lý do đó, tổng đúng bằng số trên dòng. Thẻ Chi phí hoạt động, lợi nhuận, lãi lỗ 13 tháng, lãi lỗ theo cửa hàng ở trang chủ đổi theo. Nút Lập phiếu chi ở màn này cho chọn chi tiền mặt hay chi ngân hàng. Thu chi có thêm phiếu chi mẫu trả thuê mặt bằng ngày 05 và lương cuối tháng cho từng cửa hàng.

- T482: Trang chủ gói Free (máy tính, điện thoại): dòng "Giá vốn nguyên vật liệu" đổi tên thành "Chi phí nguyên vật liệu".

## 19/10/2026

- T488: điện thoại bỏ in chứng từ (web vẫn in được); trang chủ điện thoại gói Free nút và hộp biểu đồ đổi tên thành Hiệu quả kinh doanh 13 tháng.

- T480 (điện thoại): Lịch sử thu chi, mỗi ngày có Dư cuối ngày ở đầu nhóm và Dư đầu ngày ở cuối nhóm; lọc Khoản thu, Khoản chi không đổi hai số dư.

- T481 (điện thoại): Màn xem phiếu mua gộp 3 dòng tổng tiền vào chung khung chân trắng với hàng nút thao tác như chi tiết Xuất bán POS. Danh sách cuộn trọn vẹn phía trên khung chân, không bị che dòng hàng cuối.

- T477 (điện thoại): Bảng kê mua hàng bỏ dòng phụ dưới tiêu đề. Hiện lại hàng ô điều kiện lọc Thời gian và Kho/CN ở đầu danh sách giống màn Sổ quỹ tiền mặt.

- T476 (điện thoại): Bảng kê chi tiết bán hàng đổi thẻ tổng thành 4 ô gồm Số đơn, SL bán, Doanh thu, TB/đơn. Báo cáo Bán hàng theo ngày đổi thẻ tổng thành 3 ô Số đơn, Doanh thu, TB/đơn.

- T432 (điện thoại): Báo cáo S1a-HKD chỉ còn một dòng Tổng cộng, ghim ở đáy bảng, không che dòng cuối; bảng kéo hết chiều cao màn, không còn khoảng trống bên dưới.

- T468 (điện thoại): Xem phiếu kiểm kê đổi khối thẻ tổng thành 3 thẻ Thiếu, Thừa, Khớp trên một hàng kèm số lượng mặt hàng. Xem phiếu mua ghim khối tổng tiền ở đáy màn tab Chi tiết trên hàng nút chân. Bảng thanh toán nhà cung cấp đổi phần trả từ quỹ thành 1 ô chọn, bấm mở bảng trượt chọn quỹ kèm số dư. Chi tiết đơn Xuất bán POS bỏ dòng ngày giờ, kênh bán, cửa hàng dưới mã đơn.

- T445 (điện thoại): Bảng kê mua hàng làm lại theo mẫu D. Danh sách phiếu gom theo ngày, mỗi ngày có tiêu đề ngày và tổng tiền. Từng phiếu hiện số phiếu bấm mở phiếu gốc, tổng tiền và tên nhà cung cấp. Bấm thẻ bung chi tiết từng mặt hàng và trạng thái thanh toán. Khối tổng tiền mua hàng ghim cố định ở đáy màn hình.

- T433 (điện thoại): Sổ quỹ tiền mặt và Sổ tiền gửi ngân hàng tách thẻ tổng thành 4 ô Tồn đầu, Thu, Chi, Tồn cuối trên một hàng. Danh sách theo ngày hiển thị Tồn đầu ngày ở đầu nhóm và Tồn cuối ngày ở cuối nhóm dưới các dòng thu chi.

- T19: Khoá sổ gói Free khoá được riêng từng cửa hàng hoặc nhiều cửa hàng. Trên máy tính, màn Khoá sổ là bảng các tháng của cửa hàng chọn ngay trên màn (chọn năm, lọc Chưa khoá sổ, Đã khoá sổ), nút Khoá sổ mở hộp kiểm tra của tháng, khoá tháng sau thì khoá luôn các tháng trước còn thiếu; Mở khoá ở tháng khoá gần nhất. Khoá sổ hàng loạt, Mở khoá hàng loạt cho chọn tháng, tìm, lọc, chọn nhiều cửa hàng. Lịch sử khoá sổ lọc ở từng cột. Phiếu chỉ xem, không xoá theo tháng khoá của cửa hàng trên phiếu.

- T475 (điện thoại): Phiếu chi đã có thẻ chi phí phân bổ bấm Sửa thì báo Không sửa được, có nút Mở thẻ; xoá phiếu hoặc xoá thẻ thuộc kỳ đã khoá sổ thì báo không xoá được như bản máy tính; xoá phiếu xoá luôn thẻ; thẻ mở từ phiếu xoá xong về phiếu để sửa. Hộp xác nhận (Không sửa được, Xoá phiếu) không còn bị màn xem phiếu che.

- T474: Ô chọn có lựa chọn dài (vd Nhóm lý do trong Bộ lọc) không còn giãn hết bề ngang màn: danh sách rộng theo ô, chữ dài xuống dòng, các lựa chọn có khoảng cách, đường kẻ ngăn.

- T473: Danh mục có thêm Nhóm lý do nghiệp vụ, gồm 6 nhóm chi phí hợp lý như Sổ S2c-HKD (mã NLD01 đến NLD06), cột Dùng cho (thu hay chi) và số lý do mỗi nhóm; nhóm không sửa, không xoá. Danh mục Lý do nghiệp vụ có cột Nhóm lý do: lý do là chi phí tự xếp vào nhóm theo tên (vd tiền điện vào Chi phí dịch vụ mua ngoài, tiền lương vào Chi phí tiền lương), tích Là chi phí thì tự chọn nhóm, chọn lại được; Bộ lọc có ô Nhóm lý do chọn theo tên nhóm.

- T472: Hệ thống: gói Free không còn tab Người dùng, Vai trò và phân quyền (menu tài khoản cũng bỏ mục Người dùng); tab Gói thuê bao nằm cuối thanh tab ở mọi gói.

- T471: Thêm, sửa đối tượng: chọn Tổ chức hoặc Cá nhân bằng nút chọn tròn ngay cạnh tên khối Thông tin chung. Tổ chức nhập MST/CCCD chủ hộ (bắt buộc), Cá nhân nhập CCCD; sau đó Mã, Tên, Loại, Nhóm đối tượng như cũ. Câu báo thiếu ô giữ nguyên chữ viết tắt (MST, CCCD).

- T470: Gói Free, Danh mục đối tượng chỉ còn 2 loại Nhà cung cấp và Nhân viên (máy tính, điện thoại); thêm mới chỉ chọn được 2 loại này.

- T469: Thêm mới hàng hoá ở danh mục, ngay trong phiếu (máy tính, điện thoại) hay hộp thêm nhanh: Nhóm ngành nghề con chọn sẵn 301-5 Dịch vụ ăn uống, tự điền Thuế GTGT 3%, Thuế TNCN 1,5% (hộ kinh doanh TT152, TT58); đổi được.
- T467, T430 (điện thoại): Màn xem phiếu mua gom danh sách hàng vào tab Chi tiết, bỏ tab Hàng hoá, xếp lại các tab Chi tiết, Thanh toán, Lịch sử (gói có hạch toán thêm Hạch toán); menu ⋯ bỏ mục Sửa chứng từ và Thanh toán ngay; nút Sửa mặt hàng chỉ hiện khi vào form sửa phiếu. Xem kiểm kê chỉ còn tab Chi tiết và Lịch sử. Danh sách Xuất bán POS đưa trạng thái ghi sổ lên dòng đầu, dòng cuối hiện ngày xuất bên trái và tiền bên phải. Chi tiết đơn Xuất bán POS căn trái ô Thời gian xuất, nút Đóng màu xanh chính. Đổi biểu tượng lọc danh sách chứng từ đồng bộ với bản máy tính.

- T466: Hàng lọc dưới tiêu đề cột (máy tính): mọi cột chữ (Nhà cung cấp, Cửa hàng, Diễn giải, Kênh bán, Nhóm hàng hoá...) bấm phễu có Bộ lọc văn bản, ô Tìm kiếm và danh sách giá trị để tích, gồm (Chọn tất cả) và (Trống); áp cho danh sách chứng từ, Xuất bán POS, phiếu sản xuất, điều chuyển, bảng chi tiết trong phiếu và hộp Thêm hàng loạt. Cột số, cột ngày giữ kiểu lọc cũ.

- T465: Phiếu mua hàng, phiếu kiểm kê (máy tính): khi thêm mới, sửa có nút Thêm hàng loạt cạnh Thêm dòng. Hộp chọn hiện bảng hàng hoá (Hàng hoá, Đơn vị tính, Nhóm hàng hoá, Loại) có ô lọc từng cột, phân trang, tích nhiều hàng hoặc chọn tất cả rồi Xác nhận để thêm vào phiếu; hàng đã có trong phiếu không chọn lại.

- T464: Form chứng từ (máy tính): Ngày chứng từ ở mọi màn (mua hàng, bán hàng, kho...) có lịch để chọn ngày như phiếu thu chi; phiếu điều chuyển, sản xuất có giờ thì chọn ngày vẫn giữ giờ. Ngày hoá đơn hiện đủ năm. Điện thoại: Ngày áp dụng công thức chọn bằng lịch.

- T463: Phiếu mua hàng, chứng từ bán hàng có hoá đơn (máy tính): Số hoá đơn đứng đầu, Mẫu số HĐ và Ký hiệu HĐ gộp thành một ô Ký hiệu (vd 1C26TMM, ký tự đầu là mẫu số), rồi Ngày hoá đơn; tab Hoá đơn cũng vậy.

- T462: Gói Free, Quy trình Mua hàng: bước Sổ sách, báo cáo đứng trước bước Theo dõi công nợ; bấm Chi tiền mặt, Chi ngân hàng ở bước Trả tiền nhà cung cấp mở phiếu chi điền sẵn lý do Thanh toán công nợ nhà cung cấp.

- T449 (điện thoại): 4 màn phiếu mua làm lại theo mẫu phương án D. Màn xem phiếu có thẻ tổng quan, 4 tab và danh sách hàng dạng thẻ có nút sửa. Màn lập và sửa có thông tin hoá đơn, danh sách hàng dạng thẻ. Bảng trượt Sửa mặt hàng cho phép sửa chiết khấu, VAT, tổng tiền bằng nút bút và ghi chú. Bảng trượt Thanh toán hiển thị số dư từng quỹ và lập phiếu chi.

- T461: Gói Free, tab Quy trình các phân hệ bỏ chú thích màu (Hàng vào, Hàng ra, Điều chỉnh; Tiền vào, Tiền ra, Nội bộ) ở góc phải và chấm màu trước tên ô.

- T460: Gói Free, tab Quy trình các phân hệ: dòng mô tả của từng ô luôn nằm dưới tên ô. Quy trình Bán hàng bỏ ô Đơn POS từ FABi, bước 1 chỉ còn Xuất bán POS.

- T459: Gói Free, tab Quy trình của Bán hàng còn 3 bước: bước Doanh thu bán hàng mở Tổng hợp bán hàng, Bảng kê chi tiết bán hàng; bỏ bước Xuất kho nguyên liệu (xem ở phân hệ Kho).

- T458: Gói Free, nhóm báo cáo bán hàng chỉ còn Tổng hợp bán hàng và Bảng kê chi tiết bán hàng; Bán hàng theo ngày từ gói Standard trở lên.

- T457: Báo cáo Bán hàng theo ngày, Tổng hợp bán hàng, Bảng kê chi tiết bán hàng có bộ lọc Kênh bán (Tại quán, Mang về, App giao đồ ăn); Số hoá đơn theo ngày cũng đếm theo kênh đang lọc.

- T456: Đổi tên báo cáo Bảng kê mua hàng theo hàng hoá thành Bảng kê chi tiết mua hàng, Chi tiết bán hàng thành Bảng kê chi tiết bán hàng.

- T455: Báo cáo Chi tiết bán hàng có cột Kênh bán (Tại quán, Mang về, App giao đồ ăn), mở ra đã gom nhóm theo kênh bán ở dạng Chi tiết; bấm Tổng hợp xem mỗi kênh một dòng.

- T454: Báo cáo Tổng hợp bán hàng bỏ cột Giá vốn, Lãi gộp.

- T453: Báo cáo Bán hàng theo ngày, Tổng hợp bán hàng, Chi tiết bán hàng có đủ cột tiền như báo cáo bán hàng iFaster: Thành tiền, Giảm giá, Chiết khấu, Phí dịch vụ, Doanh thu tính thuế, Giảm thuế GTGT (GTGT theo % doanh thu) hoặc Thuế GTGT (khấu trừ), Phiếu giảm giá, Phí vận chuyển, Tổng tiền.

- T452: Gói Free hiện lại nhóm báo cáo Kế toán bán hàng (Bán hàng theo ngày, Tổng hợp bán hàng, Chi tiết bán hàng) ở màn Báo cáo và tab Báo cáo của phân hệ Bán hàng.

- T450: Doanh nghiệp gói Free, Standard chọn thuế GTGT theo % doanh thu ở Thông tin đơn vị: chứng từ bán hàng (Xuất bán POS, Hàng bán trả lại...) khi thêm mới, sửa, xem và danh sách hiện cột Giảm thuế GTGT, ẩn Thuế suất, Tiền thuế; báo cáo Bán hàng theo ngày, Chi tiết bán hàng, Doanh thu theo ngày cũng đổi cột Thuế GTGT thành Giảm thuế GTGT, Tổng tiền trừ phần giảm. Chọn khấu trừ (và gói Plus, Pro) thì ngược lại. Điện thoại: Xuất bán POS và báo cáo theo cùng quy tắc.

- T448: Gói Free, phiếu thu, chi tiền mặt và ngân hàng (máy tính): bảng chi tiết khi thêm mới, sửa, xem bỏ cột Lý do và Đối tượng; hai ô này chỉ chọn ở phần trên phiếu.

- T447: Trang chủ (máy tính và điện thoại), hộp Tất cả quỹ và màn Lịch sử thu chi khi xem tất cả quỹ: bấm Lập phiếu thu, Lập phiếu chi ra menu chọn Tiền mặt hoặc Ngân hàng, không còn chỉ mở phiếu tiền mặt. Mở từ một quỹ thì vẫn vào thẳng phiếu đúng loại quỹ.

- T446: Trang chủ gói Free máy tính: thẻ Mua hàng & công nợ nhà cung cấp bỏ dòng % so với cùng kỳ. Tiến độ kiểm kê theo cửa hàng bỏ số mặt hàng đã kiểm (8/12) và số lệch, cột cuối có tiêu đề Kiểm kê lần cuối, ghi ngày (rê chuột xem số lệch). Vòng tồn quỹ ở khối Quỹ tiền to hơn, đẩy lên thẳng hàng bảng Kết quả kinh doanh bên trái.

- T424, T425 (điện thoại): Màn xem phiếu thu, chi, mua hàng, kiểm kê bỏ lề trái phải thừa, thanh số phiếu sát mép trên. Phiếu thu, chi: ô Quỹ rộng hết hàng, Nguồn chứng từ chuyển thành dòng trong nhóm Thông tin phiếu. Chi tiết đơn Xuất bán POS mở toàn màn, thanh đầu sát mép trên như màn xem thẻ chi phí phân bổ.

- T444 (điện thoại): Báo cáo Bảng kê mua hàng: khối Tổng tiền mua hàng ghim cố định sát đáy màn hình. Danh sách ngắn hay dài đều sát đáy, không che dòng dữ liệu cuối, căn chuẩn vùng an toàn thiết bị.

- T442 (điện thoại): Các danh mục dạng thẻ (Nhà cung cấp, Đối tượng, Hàng hoá...): số thứ tự là cột riêng, tên dài xuống dòng thẳng lề tên (thụt treo) không chui dưới số; tên tối đa 2 dòng, quá thì cắt "…", mã giữ cùng khối với tên.

- T441 (điện thoại): Danh mục Lý do nghiệp vụ: bỏ ô tích "Là chi phí" ở ngoài thẻ danh mục, đồng nhất icon chevron; trong màn chi tiết lý do, "Là chi phí" hiển thị dạng chữ (Có / Không) thay cho ô tích; nút Đóng mở rộng trọn chiều ngang chân màn cân đối.

- T443 (điện thoại): Ô tìm kiếm trên mọi báo cáo điện thoại căn khoảng cách trên dưới đều (8px), không còn dính sát đường kẻ ngăn với thanh kỳ/chip lọc; kiểu dáng ô tìm kiếm đổi sang nền xám nhạt `#f1f5f9`, bo góc 8px, cao 38px đồng bộ với thanh tìm kiếm danh sách điện thoại (T434); báo cáo dạng tờ giấy (Nhập xuất tồn, Thẻ kho, Kết quả kinh doanh) bổ sung ô tìm kiếm đồng bộ.

- T440 (điện thoại): Bộ lọc danh mục làm lại theo dạng bảng trượt từ đáy lên (`m-loc-tam`) đồng bộ với danh sách chứng từ: có tay kéo, nút Đặt lại và Áp dụng; các ô điều kiện Trạng thái và trường danh mục bấm vào mở trang con chọn giá trị kèm ô tìm kiếm.

- T423, T435 (điện thoại): Trang chủ Free khối Quỹ tiền: nút "Tất cả quỹ (n) ›" hiện lại ở cột phải phía trên nút "Xem dòng tiền 13 tháng ›", độ cao hai nút căn bằng nút "Tạo quỹ" bên trái. Số tồn quỹ hiện tại chuyển sang bên phải cùng hàng với nhãn "Tồn quỹ hiện tại", cỡ chữ số lớn 19px đậm theo thang T426, không bị xuống dòng trên màn 360px.
- T437, T438, T439: Thẻ chi phí phân bổ: tab Chi tiết phân bổ thêm cột Đã PB tới hiện tại, Còn lại hiện tại. Tab Đã phân bổ đổi tên Lịch phân bổ, trạng thái Đã phân bổ, Chờ phân bổ, Ngừng phân bổ. Gói Plus, Pro: danh sách thẻ có nút Phân bổ, Xoá phân bổ cho tháng đang chọn (tháng đã khoá sổ thì không làm được); Phân bổ trong kỳ, Đã phân bổ, Còn lại chỉ tính tháng đã phân bổ. Phiếu chi đã có thẻ không sửa được, phải xoá thẻ trước; thẻ chỉ xoá được khi kỳ khoá sổ còn trước tháng bắt đầu phân bổ; xoá thẻ mở từ phiếu thì về lại phiếu để sửa, lưu xong báo tạo thẻ mới.

## 18/10/2026

- T422 (điện thoại): Gỡ hoàn toàn chế độ tối (dark mode) khỏi thẻ Kết quả kinh doanh và các thẻ trang chủ, ép cố định theme sáng đồng bộ toàn hệ thống kể cả khi máy bật chế độ tối.

- T434 (điện thoại): Màn danh mục làm lại theo mẫu AMIS/FABi: bỏ thuế suất ngoài card hàng hoá; nút Đồng bộ FABi chuyển thành nút nổi góc dưới bên trái màu cam; nút lọc icon phễu trên thanh tiêu đề góc phải; hàng tab Đang hoạt động / Ngừng hoạt động (danh mục thường) và tab phân loại Tất cả / Đã phân loại / Chưa phân loại kèm chip trạng thái (Hàng hoá); ô tìm kiếm cố định chiếm trọn chiều ngang; nút Thêm mới dạng tròn FAB ở góc dưới phải.

- T431: Điện thoại: sửa dứt điểm vòng lặp nút quay lại. Bấm nút quay lại luôn lùi đúng lịch sử, chuyển màn sau khi lưu hoặc tạo mới không còn chồng entry, mở trực tiếp link thì quay lại màn gốc của tab tương ứng rồi dừng.

- T428: Hộp Cột hiển thị: thêm dòng tiêu đề ngắn cố định phía trên các cột nút (Gom nhóm, Đóng băng, Hiện), chữ canh thẳng cột với nút bên dưới.

- T426, T427: App điện thoại toàn bộ hạ cỡ chữ theo thang chuẩn thiết kế 360px (QD73), co giãn đẹp ở 390–430px, 0 màn tràn ngang. Danh mục web: thanh công cụ thành 2 hàng chuẩn như danh sách chứng từ, chip trạng thái thẳng lề ô tìm kiếm, số dòng và nút tuỳ chỉnh cột, Excel xuống hàng dưới cùng chip.

- T429, T436: Danh sách thẻ chi phí: cảnh báo khoản chờ tạo thẻ thành nhãn vàng nhỏ trong thanh công cụ, có nút Ghi tăng bổ sung; hướng dẫn Cách làm vào nút ⓘ cạnh nút Ghi tăng. Gói Free nút Ghi tăng mở form thẻ mới; gói Standard trở lên Ghi tăng mở danh sách khoản chờ ghi tăng. Xoá phiếu chi đã tạo thẻ (kỳ chưa khoá sổ) hỏi lại, đồng ý thì xoá cả thẻ. Phiếu chi hiện dòng Thẻ chi phí cả với thẻ mẫu.
- T420: Danh sách chứng từ: gom nhóm chuyển vào hộp Cột hiển thị. Bấm nút gom trên dòng cột để thêm cấp, tối đa 5 cấp. Thanh Gom nhóm trên bảng bỏ đi, đang gom thì nút tuỳ chỉnh cột sáng xanh. Hộp không còn đoạn giải thích.
- T421: Danh sách thẻ chi phí phân bổ: nút Ghi tăng mở thẳng form tạo thẻ mới. Dải cảnh báo khoản chi phí chờ phân bổ chưa tạo thẻ có nút Ghi tăng bổ sung để điền thông số từng khoản rồi tạo; phiếu đã tạo thẻ khi lưu không còn tính là khoản chờ. Điện thoại: bấm Thẻ chi phí trên phiếu chi mở chi tiết thẻ, quay lại về phiếu.
- T414, T416–T418 (điện thoại, T418 cả web): màn xem, tạo mới, sửa phiếu thu chi, phiếu mua, phiếu kiểm kê theo kiểu thẻ chi phí phân bổ, nút chính màu xanh; gói Free ẩn hạch toán. Phiếu mua: dòng hàng có số lượng, ĐVT, đơn giá, giảm giá % hoặc tiền, VAT, tổng tiền (nhập tổng tiền thì đơn giá tự chia), ô tìm hàng, ngày hoá đơn; bấm Thanh toán ở phiếu mua chọn quỹ để lập phiếu chi. Kiểm kê: ô ĐVT đứng đầu dải số, nút thêm hàng.
- Điện thoại: dòng cuối các màn không còn bị thanh tab che; số % ở thẻ Kết quả kinh doanh bỏ nền; khối Mua hàng & Công nợ xếp 2 dòng. Đang xem Tất cả cửa hàng mà tạo phiếu thì chọn cửa hàng trước, lựa chọn áp cho trang chủ và các màn sau (web, điện thoại).
- T419: Phiếu chi (web và điện thoại) lý do Chi phí chờ phân bổ: dưới ô lý do nhắc "Lưu phiếu xong sẽ tạo Thẻ chi phí phân bổ"; lưu xong hiện thông báo một nút Tiếp tục rồi mở màn Tạo thẻ điền sẵn; lưu hoặc đóng thẻ thì về lại phiếu chi gốc, phiếu hiện dòng Thẻ chi phí. Nhãn Chi phí nằm cuối ô Lý do. Ô Tháng hạch toán lãi lỗ đổi tên Tháng ghi nhận chi phí, chỉ hiện khi lý do là chi phí. Phiếu thu, chi cột Thành tiền rộng hơn. Thêm hàng, công cụ dụng cụ mới ngay tại form thì ĐVT điền theo đơn vị đã chọn. Mã công cụ dụng cụ gợi ý dạng CCDC0001.
- T391–T415 (điện thoại là chính): gói Free ẩn trạng thái ghi sổ ở danh sách chứng từ. Chi tiết đơn Xuất bán POS gọn lại, tổng tiền ở chân màn bấm bung, không còn che món. Phiếu mua in đậm số tổng.
- Trang chủ Free: bấm lý do trong Chi phí hoạt động mở danh sách phiếu chi của lý do đó; vòng tồn quỹ màu tươi có nhãn; điện thoại nút Tạo quỹ cùng hàng Xem dòng tiền 13 tháng; thẻ Kết quả kinh doanh số tiền canh phải. Lịch sử thu chi làm lại kiểu app ngân hàng.
- Danh mục: tab Tất cả, Đã phân loại, Chưa phân loại (Hàng hoá) hoặc Đang hoạt động, Không hoạt động; số điều kiện lọc trên icon phễu; bộ lọc nâng cao theo từng trường; nút Đồng bộ FABi chỉ ở Hàng hoá, Nhóm hàng hoá, Cửa hàng, Phương thức thanh toán; icon Hàng hoá, Nhóm hàng hoá, Phương thức thanh toán mới. Điện thoại có màn Thêm cửa hàng từ FABi.
- Báo cáo điện thoại: icon phễu lọc; báo cáo dạng thẻ nền trắng; báo cáo Kho có mã báo cáo; Kết quả kinh doanh bấm dòng tổng thả dòng con; Bảng kê mua hàng gom theo nhà cung cấp, mặt hàng, phiếu; sổ TT152 dạng bảng dữ liệu. Nhập xuất tồn (web, điện thoại) lọc theo kho, bấm mã hàng mở Thẻ kho.
- Điện thoại: Thiết lập gọn, nút Lưu sát đáy; Ghi tăng thẻ chi phí có ô tên rộng, chọn được ngày, màn tạo, sửa cùng giao diện màn xem thẻ.
- T390: Trang chủ Free (máy tính), thẻ Kết quả kinh doanh gọn hơn: bỏ mô tả dưới Doanh thu, dòng mô tả Giá vốn, Chi phí hoạt động, Chi phí phân bổ ngắn lại, không còn bị cắt. Thêm nguyên vật liệu mới tại phiếu không còn hiện trùng mã.
- T389: Kê khai thuế, Danh sách tờ khai dùng thanh lọc như các phân hệ khác, thêm lọc Trạng thái, Loại tờ khai.
- T388: Thêm nguyên vật liệu mới ngay tại phiếu Mua hàng, Kiểm kê, thẻ Chi phí trả trước: hộp nhỏ chỉ có Mã hàng, Tên hàng, Đơn vị tính, Loại hàng hoá; loại cố định Nguyên vật liệu (mua hàng, kiểm kê) hoặc Khác (Công cụ dụng cụ) (chi phí trả trước), đều theo dõi tồn kho.
- T387: Kho, tab Kiểm kê, Xuất điều chỉnh, Nhập điều chỉnh: thêm bộ lọc Hàng hoá và Nhóm hàng hoá (Nhóm hàng hoá trong Bộ lọc nâng cao).
- T386: Thu chi, tab Thu, chi tiền tách thành 3 tab trên thanh tab phân hệ: Tiền mặt, Ngân hàng, Chuyển quỹ. Tab Tiền mặt và Ngân hàng có 2 nút Thu tiền, Chi tiền thay nút Thêm mới; tab Chuyển quỹ có nút Thêm chuyển quỹ.
- T385: Tab Báo cáo của từng phân hệ có đủ các báo cáo mà sơ đồ Quy trình của phân hệ đó nhắc tới, vd Mua hàng gói Free có thêm Công nợ nhà cung cấp, Báo cáo xuất nhập tồn, Tổng hợp nhập kho, Chi tiết nhập kho; mở ngay trong phân hệ.
- T384: Máy tính: tab Báo cáo trong từng phân hệ (Mua hàng, Kho...) hiện danh sách báo cáo của phân hệ ngay tại chỗ; bấm báo cáo mở trong phân hệ, giữ thanh tab; tắt báo cáo hoặc bấm "Báo cáo <phân hệ>" về lại tab Báo cáo của phân hệ đó.
- T371–T382: Web: các cột ghim bên trái danh sách chứng từ không còn khe hở khi cuộn ngang; khi gom nhóm, số tổng nằm đúng cột Tổng tiền; hàng bộ lọc danh sách chứng từ thấp xuống, nhãn không đè chữ; Vai trò và phân quyền bấm phân hệ ra danh sách màn con, phân quyền tới từng màn; ô chọn nhiều đổi thành bảng hai cột Chưa chọn, Đã chọn. Sơ đồ Kho dùng icon nhập kho, xuất kho đúng nghĩa. Danh mục Hàng hoá gói Free: theo dõi kho tự đặt theo loại hàng, ẩn mã vạch, giá mua, giá bán, nhà cung cấp; thương hiệu chỉ xem. Điện thoại: màn con của Danh mục, Thiết lập và màn biểu đồ không còn thanh menu dưới, nút thao tác nằm sát đáy; Khoá sổ dùng icon khối; báo cáo kết quả kinh doanh có 3 ô Tổng doanh thu, Tổng chi phí, Lợi nhuận kèm màu; phiếu mua hàng có nút Thêm hàng cuối danh sách, sửa Tổng tiền thì đơn giá tự tính lại.
- T366–T369: Gói Free, tab Quy trình của Thu chi, Bán hàng, Mua hàng, Kho, Chi phí phân bổ, Thuế làm lại theo các bước của một kỳ (khởi tạo, ghi hằng ngày, đối chiếu, báo cáo), icon lớn, mỗi bước có câu giải thích dễ hiểu.
- T362–T365: Điện thoại: nút nổi hạ xuống khi thanh dưới ẩn; gói Free ẩn tab CCDC không dùng; chi tiết thẻ phân bổ có tiến độ và 3 tab. Web: icon đầu form và chip cửa hàng đồng bộ bộ icon. Icon thu chi ngân hàng đổi sang thẻ chuyển khoản.

## 17/10/2026

- T321: Danh mục cửa hàng, hộp Chi tiết cửa hàng sửa được Cách tính chi phí NVL (gói Free, có hỏi xác nhận) và bật, tắt Đồng bộ thu chi FABi ngay trong hộp.
- T383: Form chứng từ (thêm mới, sửa, xem; cả phiếu kiểm kê và Xuất bán POS): phễu lọc ngay sau tab Lịch sử; bấm phễu mới hiện hàng lọc theo từng cột giống danh sách chứng từ (ô gõ, phễu chọn điều kiện).
- T360, T361: Điện thoại, trang chủ Free: khối Mua hàng & Công nợ có nút Bảng kê, Công nợ ngay dưới từng số tiền; khối Kết quả kinh doanh có nút Xem BC cùng hàng tên khối. Web, Chi phí phân bổ: có nút Lọc cạnh ô lọc, ô Ẩn thẻ hết phân bổ ra đầu hàng dưới.
- T355–T359: Điện thoại: Thẻ kho hiện số lượng tồn đầu, nhập, xuất, tồn cuối thay vì toàn số 0. Đang xem Tất cả cửa hàng thì lập phiếu phải chọn cửa hàng. Kiểm kê tự lấy giờ (hôm nay là giờ lập, ngày trước là 23:59), chênh lệch hiện số lẻ như 0,5. Thanh tab dưới nền trắng.
- T354: Điện thoại: màn Nghiệp vụ dạng danh sách gọn, bỏ Lập nhanh; thanh tab dưới nền kính mờ, có pill trượt, tự ẩn khi cuộn xuống. Nút back không còn quay vòng. Báo cáo bỏ nút In; báo cáo dạng bảng có nút Excel và nút xoay ngang; Kết quả kinh doanh đủ chỉ tiêu như web; Xuất nhập tồn tách Nhập, Xuất. Form chứng từ gọn hơn, phiếu mua chọn quỹ theo hình thức thanh toán và có Thanh toán ngay. Phiếu kiểm kê, điều chỉnh kho chỉ hiện số lượng. Thêm chi tiết cửa hàng, màn Khoá sổ; Lý do nghiệp vụ, Phương thức thanh toán chỉ xem. Icon thu chi tiền mặt, ngân hàng mới, dễ phân biệt (cả web).
- T354: Đơn Xuất bán POS của hộ kinh doanh: tiền mặt, chuyển khoản, thẻ, app khớp Tổng thanh toán, không còn cộng thêm VAT (web và điện thoại).
- T353: Danh sách chứng từ: làm kín khe hở 1px giữa các cột đóng băng (Ngày và Số chứng từ) khi cuộn ngang, không còn bị lộ chữ của các cột trượt bên dưới.
- T352: Bảng chọn ngày và hộp Bộ lọc nâng cao khi thả xuống căn theo lề trái để bung tràn sang phải, không còn che thanh bên (sidebar) và các ô lọc khác.
- T351: Báo cáo: ô lọc và nút Lọc dồn sang trái; bên phải còn Tuỳ chỉnh, nút Excel (bấm ra các định dạng xuất), In. Danh mục, Tài sản cố định: 2 nút Nhập, Xuất Excel gom vào 1 nút Excel. Xuất bán POS, Chi phí phân bổ sắp lại thanh công cụ cho cân.
- T349: Danh sách chứng từ (thu chi, bán hàng, mua hàng, kho...) có thanh công cụ 2 hàng: hàng trên là bộ lọc và nút Thêm mới, hàng dưới là trạng thái ghi sổ cùng nút Excel, Tuỳ chỉnh cột. Không còn nút bị đẩy ra ngoài màn hình.
- T340: Icon web và điện thoại sáng hơn, đồng màu: thân xanh, mặt khối xanh nhạt, cam chỉ ở chi tiết nhỏ, hết các mảng cam lớn và phần tối. Nút, ô tìm, chuông, đăng xuất, chữ i đổi sang icon nét mảnh một màu. Icon thanh bên rõ hơn.
- T350: Báo cáo: kéo mép tiêu đề cột để giãn hoặc thu cột, độ rộng được nhớ cho lần mở sau; Về mặc định trong Tuỳ chỉnh báo cáo trả lại như cũ. Hộp Tuỳ chỉnh báo cáo dùng icon nét, bỏ ô Rộng (px).
- T347: Form chứng từ (web và điện thoại): ô chọn danh mục (đối tượng, lý do, hàng hoá, kho) có nút Thêm mở đủ form tạo mới như ở danh mục; mã trống tự sinh theo tiền tố, mã trùng báo lỗi ngay; lưu xong chọn luôn mục mới vào ô và lưu vào danh mục trong phiên.
- T344: Điện thoại: icon trong màn lập phiếu và xem phiếu (thu chi, kho) chuyển sang dạng nét. Bảng chọn MChon, danh sách hàng hoá và bộ lọc MLoc có nút Huỷ, Áp dụng, Xong cố định ở đáy bảng.
- T348: Thanh công cụ báo cáo: nút Tuỳ chỉnh, Xuất, In dùng icon nét; icon máy in gọn hơn. Menu Xuất mỗi định dạng một icon riêng (Excel, CSV, PDF, HTML, XML).
- T346: Form chứng từ: thanh nút dưới cùng cao bằng nhau lúc xem và lúc sửa. Gói Free, phiếu thu chi tiền mặt và ngân hàng: Lý do, Đối tượng chỉ chọn ở phần trên, cột Lý do, Đối tượng ở dòng chi tiết chỉ xem và luôn theo phần trên.
- T343: Điện thoại, báo cáo: bộ lọc bật lên cao 80% màn hình, chọn điều kiện bên trong thì bảng con cao 50% đè lên. Báo cáo chỉ còn dạng dòng. Ngày và số tổng của ngày to, đậm hơn. Bảng kê ghi tổng tiền từng ngày. Hàng chip dưới tiêu đề hiện thêm mọi điều kiện đang lọc.
- T348: Icon trong khung báo, menu thả xuống, ô chọn cửa hàng, nút Mở khoá, Khoá sổ đổi sang dạng nét cho rõ.
- T345: Báo cáo kiểm kê có thêm cột Tồn đầu, Nhập trong kỳ, Xuất trong kỳ, Tồn cuối hệ thống, Tồn cuối thực tế trước hai cột Thừa, Thiếu.
- T342: Điện thoại, trang chủ gói Free: ô chọn năm bấm được, nút Tuỳ chỉnh thao tác nhanh mở được bảng chọn.
- T341: Điện thoại, trang chủ gói Free: Kết quả kinh doanh hiện dạng bảng gọn như bản web. Nhắc tháng chưa khoá sổ nằm ngay dưới Thao tác nhanh. Hộp Lãi lỗ theo cửa hàng bỏ nút X, bảng chi tiết vuốt ngang để xem đủ cột.
- T338: Trang chủ gói Free máy tính: màn đặt tỉ lệ 150% (hoặc màn thấp) vẫn thấy trọn khối Kết quả kinh doanh và Quỹ tiền kể cả biểu đồ 13 tháng ngay màn đầu; biểu đồ tự thấp xuống cho vừa, màn 100% giữ như cũ.
- T337: Điện thoại, trang chủ gói Free dùng chữ giống bản web: Kết quả kinh doanh, Giá vốn nguyên vật liệu, Chi phí hoạt động, Công nợ phải trả, kèm lời giải thích ngắn. Khối Quỹ tiền có link Sổ quỹ tiền mặt, Sổ ngân hàng, nút Tạo quỹ dưới vòng tồn quỹ.
- T336: Form chứng từ: khối thông tin chung thấp thêm (ô 32px, khoảng cách nhỏ hơn), bảng chi tiết có thêm chỗ, hợp màn đặt tỉ lệ 150%.
- T335: Form chứng từ (phiếu mua hàng, thu chi, bán hàng, kho): khối thông tin chung thấp xuống (nhãn nằm bên trái ô), bảng chi tiết bên dưới có nhiều chỗ hơn.
- T334: Danh mục Lý do nghiệp vụ: mở lý do có sẵn chỉ tích được Là chi phí; Mã, Tên, Dùng cho, Đang sử dụng tạm khoá.
- T333: Khoá sổ gói Free, Danh mục Quỹ tiền: đổi chữ "map" thành "gán" (Phiếu chờ gán phương thức thanh toán, Chưa gán phương thức thanh toán).
- T330: Phiếu thu, chi (web và điện thoại): ô Đối tượng chỉ bắt buộc khi lý do là Thu nợ, Đi vay, Thanh toán công nợ nhà cung cấp, Cho vay; lý do khác để trống được.
- T331: Trang chủ gói Free máy tính: các danh sách Top mua hàng, Top công nợ, Top kiểm kê thiếu, Top kiểm kê thừa nằm trong ô riêng, hai khối thẳng hàng. Danh sách quỹ ghi tên bên trái, số tiền bên phải, nút Tạo quỹ ở cuối danh sách. Biểu đồ 13 tháng: trục chia mốc sát số liệu, đường 0 hai biểu đồ thẳng hàng, nhãn tháng chỉ ghi năm ở đầu, cuối và tháng 1, đường lợi nhuận xanh lá, dòng tiền thuần vàng, bỏ chấm tròn từng tháng.
- T329: Báo cáo Công nợ nhà cung cấp: bấm Thanh toán ngay chọn Tiền mặt (mở phiếu chi tiền mặt) hoặc Ngân hàng (mở uỷ nhiệm chi), điền sẵn nhà cung cấp và cửa hàng như trước.
- T328: Danh mục phương thức thanh toán gói Free, Standard: mở một phương thức chỉ xem chi tiết, không sửa, không xoá; phương thức lấy từ FABi.
- T327: Khoá sổ gói Free: bấm Mở khoá thì khung điền lý do hiện ngay dưới nút ở đầu trang, không phải kéo xuống cuối.
- T320: Web và điện thoại đổi icon sang kiểu khối 3D: thân xanh, chi tiết cam, chuyển màu, đổ bóng nhẹ, nhìn sắc hơn trên màn FullHD. Icon khối nhỏ nhất 20px, Thao tác nhanh và Lập nhanh 32px. Đổi icon sai nghĩa: Mua hàng thành túi, Giá thành thành thẻ giá, Chi phí phân bổ thành hình tròn tách miếng, Tiện ích thành lưới có dấu cộng. Nhập kho, Xuất kho thành hộp mũi tên, Kiểm kê thành bảng có dấu tích.
- T326: Form chứng từ thu chi, mua hàng, thanh toán: ô chọn quỹ không còn nút Thêm quỹ mới. Quỹ mới khai ở Danh mục › Quỹ tiền.
- T325: Trang chủ gói Free máy tính, khối Quỹ tiền: góc trên phải có link Sổ quỹ tiền mặt, Sổ ngân hàng mở đúng tháng đang xem; nút Tạo quỹ nằm dưới vòng tồn quỹ. Dòng Lợi nhuận, Nợ cuối kỳ chỉ còn một đường kẻ phía trên.
- T316: Trang chủ gói Free máy tính đổi chữ theo thuật ngữ kế toán kèm lời giải thích: Kết quả kinh doanh (lợi nhuận, biên lợi nhuận, giá vốn, chi phí hoạt động), Quỹ tiền, Mua hàng và công nợ nhà cung cấp, Hao hụt kiểm kê; mỗi khối có tiêu đề phụ; nút Xem kết quả kinh doanh mở báo cáo đúng tháng.
- T324: Điện thoại, trang chủ gói Free giống bản web: Quản lý lãi lỗ, Quỹ tiền, Mua hàng & công nợ NCC, Hao hụt kiểm kê, nhắc tháng chưa khoá sổ. Số liệu khớp bản web. Thanh thao tác nhanh vẫn ở trên cùng.
- T322: Điện thoại, chọn khoảng ngày: chạm ngày bắt đầu rồi ngày kết thúc là xong, bảng lịch tự đóng, không cần bấm Xong. Chip Hôm nay, Tuần này, Tháng này, Tháng trước cũng áp dụng ngay. Bộ lọc báo cáo dùng bảng lịch này thay cho 2 ô ngày của máy.
- T317: Khoá sổ gói Free bỏ bước kiểm tra Đồng bộ đủ doanh thu FABi, còn 5 bước. Nút Xem ở bước Phiếu thu, chi FABi chờ xử lý mở Danh mục Quỹ tiền, lọc sẵn quỹ chưa map phương thức thanh toán. Danh mục Quỹ tiền có ô tích lọc Chưa map phương thức thanh toán. Bấm Mở khoá tháng hiện hộp thoại giữa màn để ghi lý do, không còn nằm cuối trang (thay khung dưới nút của T327).
- T318: Báo cáo kết quả kinh doanh gói Free dạng chi tiết: Doanh thu bán hàng chia từng kênh bán (Tại quán, Mang về, App giao đồ ăn), Chi phí trong tháng chia từng lý do chi, Chi phí phân bổ hàng tháng chia Chi phí trả trước, Công cụ dụng cụ, Tài sản cố định. Khoản không phát sinh thì không hiện. Bấm từng dòng mở chứng từ. Tổng không đổi. Bỏ dòng ghi chú đầu báo cáo ở gói Free.
- T311: Điện thoại, màn Nghiệp vụ làm lại: khối Lập nhanh (Phiếu thu, Phiếu chi, Bán hàng, Mua hàng), mỗi phân hệ một thẻ kèm chip mở thẳng màn hay dùng.
- T312, T313: Điện thoại, báo cáo: chip Thời gian, Kho/CN chỉ hiện điều kiện đang lọc, đổi điều kiện qua nút lọc góc phải. Bộ lọc chọn Tháng này, Tháng trước hoặc Từ ngày, Đến ngày bằng bảng chọn ngày của máy.
- T310: Web và điện thoại: nâng các icon còn nhỏ lên cỡ chuẩn, web tối thiểu 16px, điện thoại tối thiểu 20px.
- T317: Khoá sổ gói Free, phần kiểm tra trước khi khoá mặc định có 2 bước chưa xong: đồng bộ doanh thu FABi thiếu 2 ngày cuối tháng, còn 3 phiếu thu chi FABi chờ xử lý. Có cảnh báo và nút Xem đi xử lý.
- T315: Gói Free có Khoá sổ ở Hệ thống › Khoá sổ: kiểm tra trước khi khoá (đồng bộ FABi, kiểm kê, phân bổ chi phí, chi phí chờ phân bổ chưa ghi tăng thẻ, tồn quỹ, phiếu FABi chờ) theo cửa hàng đang chọn; khoá sổ, mở khoá phải ghi lý do, lịch sử đủ ngày giờ. Phiếu thuộc tháng đã khoá chỉ xem, không sửa, không xoá (mọi gói). Trang chủ gói Free nhắc tháng chưa khoá sổ.
- T309: Báo cáo Xuất nhập tồn hiện dạng bảng như các báo cáo khác (không còn dạng tờ in ở màn chính). Bấm logo thanh bên về trang chủ; bấm nhãn gói mới mở Gói thuê bao. Trang chủ gói Free bản web bỏ tab Cần theo dõi. Khối Quỹ tiền ghi tên quỹ như Danh mục Quỹ tiền (vd Vietcombank, chi nhánh Sài Gòn), không kèm số tài khoản.
- T308: Báo cáo Công nợ nhà cung cấp xem tất cả cửa hàng thì nhóm theo nhà cung cấp: dòng tổng in đậm, dưới là từng cửa hàng nợ bao nhiêu; bấm tên cửa hàng xem lịch sử công nợ cửa hàng đó; nút Thanh toán ngay ở cả dòng cửa hàng, mở phiếu chi đúng cửa hàng.
- T307: Trang chủ gói Free, Quản lý kho gộp còn 2 khối thẳng cột với Quản lý lãi lỗ, Quỹ tiền, ít chữ hơn: Mua hàng & công nợ NCC (tổng nhập, còn nợ NCC, dòng nợ đầu kỳ + mua nợ − đã trả = nợ cuối kỳ, nhập nhiều nhất, nợ nhiều nhất, nút Tạo phiếu mua hàng, Thanh toán NCC) và Hao hụt kiểm kê (mặt hàng lệch, tiến độ kiểm kê từng cửa hàng, thiếu nhiều, thừa nhiều, nút Kiểm kê ngay). Báo cáo Công nợ nhà cung cấp lấy tiền mua hàng từ phiếu mua, lịch sử công nợ hiện số phiếu mua thật, mua nợ không còn lớn hơn tổng nhập.
- T306: Trang chủ, biểu đồ Hiệu quả kinh doanh và Dòng tiền 13 tháng: rê chuột hoặc chạm vào tháng hiện thẻ chi tiết trắng đặt cạnh cột: tháng, biên lãi hoặc thu chi bên nào nhiều hơn, từng khoản có dấu màu, dòng lãi, lỗ hoặc dòng tiền thuần tô màu, tồn quỹ cuối tháng.
- T301, T302: Web và điện thoại: icon đổi sang nét 2 màu iPOS, thân xanh, nét nhấn cam, bỏ ô nền màu. Icon còn 3 cỡ 16, 20, 24, nét đều 1.5px; điện thoại không còn icon dưới 20px. Sidebar web nền xanh iPOS đậm, mục đang chọn rõ hơn. Thanh dưới điện thoại dùng icon mới, tab Nghiệp vụ có icon riêng.

## 16/10/2026

- T304: Trang chủ gói Free, Quản lý kho chia 3 khối: Mua hàng (tổng nhập trong tháng, so cùng kỳ tháng trước, tỷ lệ trên doanh thu, mặt hàng nhập nhiều tiền nhất, nút Tạo phiếu mua hàng, link Bảng kê theo hàng hoá gom theo mã hàng dạng Tổng hợp), Công nợ phải trả NCC (nợ cuối kỳ, nợ cũ chưa trả, nhà cung cấp nợ nhiều nhất có nút Trả nợ), Hao hụt kiểm kê theo số lượng (thiếu, thừa, đã kiểm n/n mặt hàng, nút Kiểm kê ngay). Báo cáo Công nợ nhà cung cấp có nút Thanh toán ngay mở phiếu chi điền sẵn nhà cung cấp; cột này không in, không xuất Excel. Báo cáo xem Tổng hợp gom một cấp giữ cả cột chữ giống nhau trong nhóm (vd gom theo mã hàng thì hiện tên hàng, ĐVT).
- T303: Trang chủ gói Free hiển thị giống nhau trên mọi máy, mọi trình duyệt (kể cả máy phóng to chữ, Cốc Cốc): chú thích quỹ luôn nằm cạnh vòng tồn quỹ, màn hẹp thì vòng nhỏ lại; hai cột Quản lý lãi lỗ, Quản lý thu chi cao bằng nhau. Mỗi dòng quỹ có mũi tên › cho biết bấm được. Tiêu đề ba khối in hoa, bỏ số thứ tự, khối Quản lý thu chi đổi tên Quỹ tiền (web và điện thoại). Nút cuối khối Quỹ tiền thành Xem biểu đồ thu chi 13 tháng: cột thu, cột chi, đường tồn quỹ cuối tháng, kèm tóm tắt, giống biểu đồ lãi lỗ 13 tháng. Lịch sử thu chi máy tính trở lại dạng danh sách như app ngân hàng, bấm giao dịch mở chứng từ gốc ở tab mới. Bốn ô tổng giữ cố định trên đầu, chỉ danh sách cuộn. Máy tính: hai cột Quản lý lãi lỗ, Quỹ tiền gọn lại, biểu đồ Hiệu quả kinh doanh (doanh thu, chi phí, lãi lỗ 13 tháng) và Dòng tiền 13 tháng (cột thu, chi, đường dòng tiền thuần, đường tồn quỹ; màu rõ, khác màu biểu đồ lãi lỗ cho đỡ lẫn) hiện ngay dưới từng cột, không cần bấm mở. Có hơn 5 quỹ thì vòng tồn quỹ hiện 4 quỹ nhiều tiền nhất và một dòng N quỹ khác, bấm vào ra danh sách tất cả quỹ; thêm 5 quỹ mẫu để thấy trường hợp 10 quỹ. Khối Quỹ tiền có nút Tạo quỹ; chưa có quỹ thì hiện hướng dẫn tạo quỹ.
- T300: Điện thoại, lập phiếu mua hàng, nhập, xuất kho, kiểm kê: thông tin chung nằm trên, danh sách hàng hoá nằm dưới. Mỗi mặt hàng là một thẻ có Số lượng kèm đơn vị, Đơn giá, Giảm giá, VAT, Tổng tiền sửa thẳng được, ghi chú dòng. Gói Free khoá đơn vị tính, gói khác chọn được đơn vị quy đổi. Phiếu nhập, xuất kho khác không có giảm giá, VAT; kiểm kê chỉ có số lượng.
- T299: Điện thoại gói Free: bộ lọc danh sách chứng từ nổi lên nửa màn, chỉ mở bằng nút lọc, ô ngày chỉ để xem. Màn ngoài gói Free ẩn hẳn. Nút Thêm không còn bị thanh dưới đè. Thu chi còn 5 tab Tất cả, Tiền mặt, Ngân hàng, Chuyển quỹ, Báo cáo theo dõi; Thêm mới ở Tiền mặt chỉ có Thu, Chi tiền mặt, ở Ngân hàng chỉ có Thu, Chi ngân hàng.
- T297: Form chứng từ (thu, chi, mua, bán, kho), Xuất bán POS, thẻ chi phí: nút Tuỳ chỉnh giao diện và Xem phím tắt nhỏ ở góc trên phải. Phím tắt mới: Ctrl+Q huỷ thay đổi, Ctrl+Insert thêm dòng, Alt+Delete xoá dòng, Ctrl+O sao chép, Ctrl+Delete xoá chứng từ (có hỏi lại). Thẻ chi phí có Tiện ích Xoá, thẻ dư đầu kỳ có thêm Sao chép.
- T296: Thẻ chi phí: thẻ CCDC từ phiếu chi tự tính đơn giá theo số lượng; ngừng phân bổ thì tháng trước tháng ngừng nhận phần còn lại, từ tháng ngừng về 0; thẻ dư đầu kỳ không cho đã phân bổ vượt số tiền, số tháng; ngày bắt đầu phân bổ không trước ngày ghi tăng. Danh sách thẻ có cột Phân bổ trong kỳ.
- T292: Điện thoại, Lịch sử thu chi và Chi phí trong tháng: ẩn thanh tab dưới, hai nút Lập phiếu thu, Lập phiếu chi nằm sát đáy.
- T282: Điện thoại, mọi gói: lập phiếu trên một màn, bấm Lưu lại là xong. Phiếu thu, chi có ô Số tiền lớn ở đầu. Phiếu mua, bán, nhập, xuất kho hiện danh sách hàng ngay trên màn, sửa số lượng, đơn giá trên dòng. Gói Plus, Pro có khối Hạch toán thu gọn ở cuối. Phiếu chi lý do Chi phí chờ phân bổ lưu xong hỏi tạo thẻ chi phí.
- T281: Điện thoại: trang chủ có lại thanh tab dưới, bản trước bị mất.
- T292: Điện thoại, Lịch sử thu chi: thanh nút Lập phiếu thu, Lập phiếu chi nằm sát đáy màn.
- T294: Đổi chi nhánh thành Cửa hàng ở mọi màn: thanh trên Cửa hàng, Tất cả cửa hàng; Danh mục cửa hàng; cột, ô lọc, thông báo; bản điện thoại. Chi nhánh ngân hàng giữ nguyên.
- T287: Danh sách thẻ chi phí có dải cảnh báo số khoản chi phí chờ phân bổ chưa tạo thẻ tới hết kỳ số liệu, nút Ghi tăng hiện số đếm màu cam; hết khoản thì dải gợi ý xám; link Cách làm hướng dẫn 2 bước. Lưới chi tiết thẻ cột gọn, tiêu đề viết tắt PB, khi xem hiện chữ như bảng phiếu chi. Sơ đồ Quy trình ghi Nghiệp vụ chi phí trả trước cần phân bổ.
- T293: Trang chủ gói Free, tab Tổng quan gọn lại: hàng trên là Quản lý lãi lỗ và Quản lý thu chi, Quản lý kho nằm hàng dưới. Bỏ 6 thẻ biểu đồ top 5 và lãi lỗ theo chi nhánh.
- T281: Điện thoại, mọi gói: bỏ sơ đồ quy trình, bấm phân hệ vào thẳng danh sách chứng từ, các loại phiếu là tab trên đầu. Danh sách chứng từ dạng thẻ gọn, có hàng lọc ngày, trạng thái, nút Thêm mới nổi. Nút quay lại to hơn. Mọi báo cáo có nút lọc mở tấm chọn kỳ, chi nhánh. Phân hệ Chi phí phân bổ làm lại cho điện thoại: thẻ chi phí gọn, chọn chi nhánh bằng tấm kéo lên.
- T291: Trang chủ gói Free, cột Quản lý thu chi hiện tồn quỹ bằng biểu đồ vòng, giữa vòng là tổng, bên cạnh ghi từng quỹ kèm số tiền và %. Bấm vào quỹ để xem biểu đồ thu chi của quỹ đó.
- T290: Trang chủ gói Free có thanh Thao tác nhanh ở trên cùng, cạnh tab Tổng quan, Cần theo dõi: Thu tiền, Chi tiền, Mua hàng, Kiểm kê, Kê khai thuế.
- T289: Báo cáo đang gom nhóm có nút Tổng hợp, Chi tiết. Tổng hợp hiện mỗi nhóm một dòng đã cộng số; Chi tiết hiện đủ dòng như trước.
- T288: Bấm mở một báo cáo ở phân hệ Báo cáo thì hiện hộp chọn điều kiện lọc trước, bấm Xem báo cáo mới hiện số liệu.
- T284: Gõ số tiền, số lượng, đơn giá ở bảng chi tiết phiếu và ở thẻ chi phí có chấm ngăn hàng nghìn ngay khi gõ (kiểu Việt Nam, phẩy thập phân), tổng tiền đổi ngay. Thẻ chi phí đánh số TPB{YY}{MM}-{0000}, thẻ dư đầu kỳ TPBDK{YY}{MM}-{0000} theo ngày ghi tăng, ghi ở Cấu hình kế toán. Menu thêm ghi Ghi tăng đầu kỳ; Thông tin mua của thẻ dạng chỉ xem, số chứng từ bấm mở chứng từ gốc; thẻ dư đầu kỳ đổi chỗ cột Số tháng phân bổ. Danh sách có 3 thẻ dư đầu kỳ mẫu.
- T286: Danh sách chứng từ mua hàng, bán hàng, Xuất bán POS: cột Diễn giải liệt kê tên hàng trong phiếu (nhiều quá thì vài tên rồi "..."), cột diễn giải cũ đổi tên Ghi chú. Tìm kiếm được theo tên hàng.
- T285: Danh mục chi nhánh có cột Công ty, ghi tên và mã số thuế công ty. Bấm tên chi nhánh mở hộp chi tiết.
- T283: Danh sách Thu, chi tiền có ô lọc Lý do nghiệp vụ. Phiếu thu, chi đồng bộ từ FABi chỉ xem, không sửa, không xoá.
- T280: Bấm Tuỳ chỉnh ở Thao tác nhanh mở hộp tìm kiểu Ctrl K. Gõ tên để tìm mọi màn hoặc lệnh lập chứng từ, tích để thêm, tối đa 8 mục, kéo thẻ để đổi thứ tự. Gói Free không hiện màn ngoài gói, gói khác hiện kèm ổ khoá. Điện thoại có tấm toàn màn, đổi thứ tự bằng nút lên xuống. Tab Xuất điều chỉnh, Nhập điều chỉnh bỏ số đếm. Ô tích bật tắt tuỳ chọn trên toàn app thành nút bật tắt.
- T279: Lịch sử thu chi trên máy tính có ô lọc Quỹ: xem tất cả quỹ hoặc từng quỹ tiền mặt, từng tài khoản ngân hàng.
- T269: Danh mục Lý do nghiệp vụ theo danh sách thu, chi của FABi, mã THU01.., CHI01..; giữ Chi phí chờ phân bổ và lý do kho. Phiếu thu, chi, Chi phí trong tháng dùng tên lý do mới.
- T278: Thanh Gom nhóm ở các danh sách chứng từ làm lại. Mỗi cột đang gom là một thẻ có số cấp, giữa các cấp có mũi tên. Nút Thêm cột gom mở menu cùng kiểu với các menu khác.
- T277: Danh sách Kiểm kê: ba tab Kiểm kê, Xuất điều chỉnh, Nhập điều chỉnh có chấm màu riêng, tab đang chọn nổi lên nền trắng.
- T276: Màn Vai trò và phân quyền: ô tích quyền thành nút bật tắt, trên web và điện thoại.
- T275: Đổi bộ biểu tượng trên web và điện thoại. Mỗi nhóm nghiệp vụ có một màu riêng: tiền, chi, ngân hàng, thuế, báo cáo, chứng từ, kho, hệ thống. Thẻ số liệu trang chủ có ô màu đặc. Thao tác nhanh, menu Khác, ô phân hệ điện thoại có ô nền nhạt. Thanh bên: mục thường là nét mảnh, mục đang chọn là khối trắng.
- T274: Trang chủ gói Free có 2 tab. Tổng quan thêm 5 biểu đồ top 5 (mặt hàng doanh thu, chi phí, giá vốn, nhà cung cấp, khoản chi) và lãi lỗ theo chi nhánh; bấm số lãi khi xem tất cả chi nhánh chọn được xem 13 tháng hoặc theo chi nhánh. Cần theo dõi có cảnh báo công nợ quá hạn, âm kho, hàng huỷ cao, doanh thu lệch POS, tháng chưa khoá sổ. Web và điện thoại.

## 15/10/2026

- T273: Trang chủ: nút Biểu đồ thu chi mở biểu đồ tất cả quỹ, số tiền chỉ tô màu xanh, đỏ, không còn dấu + −; lãi âm ghi "Lỗ". Báo cáo trên điện thoại thành bảng không ghim cột, 100 dòng một trang, dòng tổng là tổng cả báo cáo. Web: rê chuột vào Thao tác nhanh ở sidebar hiện bảng các thao tác để bấm.
- T272: Trang chủ gói Free làm lại: ba cột đều, số tiền ghi đủ, cột kho có Thao tác nhanh. Bấm quỹ mở biểu đồ số dư từng ngày; Lịch sử thu chi có 4 ô Đầu kỳ, Thu, Chi, Cuối kỳ, bảng gom theo ngày, bấm số phiếu mở chứng từ ở tab mới. Điện thoại làm theo.
- T271: Màn Báo cáo trên máy tính: mỗi nhóm báo cáo là một thẻ, các thẻ xếp 2 cột. Cột trái có ba khung: nhóm báo cáo, Đã ghim, Báo cáo gần đây.
- T270: Cột Tham chiếu ở danh sách chứng từ hiện các mã trên một dòng, cách nhau dấu phẩy. Bấm mã để mở phiếu ở tab mới; ô có nhiều mã thì bấm ra danh sách nhỏ để chọn phiếu.
- T266: Web có mục Thao tác nhanh dưới Hệ thống trên sidebar. Bấm Tuỳ chỉnh để chọn thao tác và đổi thứ tự; trang chủ điện thoại dùng cùng danh sách.
- T268: Cấu hình kế toán bỏ thẻ Chi nhánh và ánh xạ POS. Gói Free chỉ còn tính giá xuất kho Bình quân gia quyền cuối kỳ. Danh mục Phương thức thanh toán gói Free, Standard bỏ nút Nhập, Xuất Excel.
- T267: Gói Free: sơ đồ Quy trình của Kiểm kê, Chi phí phân bổ, Kê khai thuế vẽ giống Thu chi, Mua hàng, Bán hàng. Các làn nghiệp vụ đổ về khối Sổ sách, báo cáo, không còn khung Báo cáo bên phải.
- T264: Đồng bộ phiếu thu, chi lập trên FABi, mọi gói. Bật, tắt từng chi nhánh ở Danh mục chi nhánh (cạnh cách tính chi phí NVL, chọn được ngay khi thêm chi nhánh từ FABi); Danh mục Quỹ tiền map phương thức thanh toán theo cửa hàng; phiếu FABi hiện trong danh sách Thu chi. Lịch sử thu chi trang chủ có nhãn nguồn.
- T263: Trang chủ gói Free: màn Chi phí trong tháng, Chi phí NVL, Lịch sử thu chi giữ đứng yên phần đầu và thẻ tổng, chỉ danh sách cuộn.
- T262: Gói Free: sơ đồ quy trình Thu chi, Mua hàng, Bán hàng, Kiểm kê có thêm báo cáo liên quan (công nợ nhà cung cấp, xuất nhập tồn, nhập kho, xuất kho, kiểm kê).
- T260: Màn, phân hệ, thao tác ngoài gói không còn hiện ổ khoá, thay bằng nhãn gói cần mua (Standard, Plus, Pro), cả bản web và điện thoại.
- T261: Gói Free: Kê khai thuế theo iFaster. Quy trình 4 bước có khung Báo cáo sổ TT152; tab Danh sách tờ khai, lập tờ khai kỳ 6 tháng, tờ khai 4 bước (thông tin hộ kinh doanh, doanh thu tính thuế, phụ lục tài khoản ngân hàng, xem và nộp). Khung Báo cáo ở các quy trình có mã mẫu báo cáo.
- T259: Điện thoại gói Free: Thao tác nhanh nằm trên cùng trang chủ, có thêm nút Nhập mua và Kiểm kê.
- T257: Điện thoại gói Free: trang chủ giống bản web với ba thẻ lãi lỗ, thu chi, kho, bỏ tab Cần theo dõi; mục ngoài gói ẩn hẳn, không hiện khoá. Màn mở từ trang chủ có nút quay lại. Hàng tab, chi nhánh, tháng đầu trang không còn tràn mép phải.
- T258: Báo cáo trên điện thoại, chế độ Bảng: cột tên đứng yên khi vuốt ngang, tiêu đề và dòng cộng dính trên, dưới, dòng kẻ xen màu, ô bằng 0 ghi –, có dải nhắc vuốt ngang. Ba báo cáo 5.2.1, 5.2.3 (Xuất nhập tồn) và 10.2.3 gói Free có thêm chip Bảng.
- T256: Trung tâm báo cáo: khối dưới danh sách nhóm luôn hiện hai phần Đã ghim, Báo cáo gần đây; chưa có báo cáo nào thì ghi "Chưa có báo cáo".
- T255: Trang chủ gói Free: thẻ Quản lý lãi lỗ có nút Xem biểu đồ lãi lỗ 13 tháng, mở hộp biểu đồ doanh thu, chi phí, lãi lỗ từng tháng kèm tóm tắt 13 tháng.
- T253: Trung tâm báo cáo: khối Ghim và mở gần đây nằm ngay dưới danh sách nhóm, chia hai phần Đã ghim, Mở gần đây, có biểu tượng loại báo cáo; rê chuột vào báo cáo đã ghim để bỏ ghim.
- T254: Trang chủ điện thoại gói Free bỏ câu giới thiệu, chỉ giữ dòng tháng đang xem.
- T252: Trang Báo cáo ẩn nhóm không có báo cáo nào, cả máy tính và điện thoại. Gói Free không còn nhóm Chi phí phân bổ.
- T251: Gói Free ẩn tạm 5 báo cáo: Tổng hợp quỹ tiền, Báo cáo dòng tiền, Tổng hợp mua hàng theo NCC, Mua hàng theo ngày, Sổ chi phí. Gói khác giữ nguyên.
- T250: Trang chủ gói Free: tạo quỹ xong có gợi ý lập phiếu thu, phiếu chi ngay (quỹ ngân hàng: báo có, UNC); lưu phiếu xong hỏi quay lại trang chủ. Bỏ dòng giới thiệu, chọn năm, tháng nằm trên thanh tab. Thẻ Hao hụt kiểm kê ghi "Các mặt hàng thừa thiếu trong kỳ".
- T248: Phiếu mua hàng: ô Kho nhập đứng đầu, trước Nhà cung cấp; Ghi chú lên cột giữa. Xuất bán POS có ô Kho xuất đứng đầu.
- T247: Xuất bán POS chỉ còn kéo chi tiết theo hoá đơn FABi ở mọi gói. Bỏ lựa chọn tổng hợp theo kênh, dải Đã/Chưa đồng bộ và nút Đồng bộ POS.
- T241: Điện thoại: 22 báo cáo đổi từ bảng cuộn ngang, tờ A4 thu nhỏ sang dạng dòng. Có ba kiểu: chi tiết theo ngày, tổng hợp theo đối tượng, chỉ tiêu phân cấp. Chip Bảng và nút Xem mẫu in vẫn còn.
- T240: Điện thoại gói Free: trang chủ giống bản web với ba bài toán, nút Tạo quỹ, thẻ Chi phí NVL. Có thêm màn Chi phí trong tháng và Lịch sử thu chi, có lọc thu, chi.

## 14/10/2026

- T246: Chi phí trong tháng ghi rõ chỉ gồm khoản chi có lý do nghiệp vụ là chi phí. Phiếu chi có nhãn Chi phí cạnh ô Lý do chi khi lý do được tích Là chi phí. Lịch sử thu chi lọc được Khoản thu, Khoản chi.
- T245: Gói Free: số dư ban đầu quỹ khai ngay ở Danh mục Quỹ tiền, bỏ tab Số dư ban đầu ở Thu chi. Trang chủ cột Thu chi có nút Tạo quỹ và gợi ý bấm quỹ để xem lịch sử thu chi.
- T244: Báo cáo kiểm kê mới: số lượng thừa, thiếu theo mặt hàng và kho. Thẻ Hao hụt kiểm kê ở trang chủ mở báo cáo này. Ô lọc Kho, Hàng hoá trên thanh lọc báo cáo hết lệch chữ.
- T239: Danh sách chứng từ, Xuất bán POS, phiếu sản xuất: cột Tổng tiền đứng yên bên phải khi cuộn ngang.
- T232: Gói Free: chọn cách tính chi phí NVL cho từng chi nhánh ở Danh mục chi nhánh (giá thành iPOS Inventory cộng NVL tiêu hao, giá thành nhập tay, tổng phiếu nhập mua). Màn mới Chi phí NVL mở từ trang chủ và Báo cáo kết quả kinh doanh; giá thành nhập tay gõ trên bảng hoặc nhập Excel. Màn mở từ trang chủ có nút Trang chủ và nút Xuất Excel. Trang chủ cột Thu chi hỏi Tồn quỹ hiện tại hoặc cuối tháng.
- T238: Báo cáo xem dạng Bảng dữ liệu chia trang, mặc định 100 dòng mỗi trang, chọn được 100, 200, 500. Dòng tổng cuối báo cáo hiện ở mọi trang.
- T237: Bộ lọc báo cáo trên máy tính cùng kiểu với danh sách chứng từ. Khoảng ngày, Tìm trong báo cáo và ô lọc chính nằm ngoài thanh; các ô khác trong Bộ lọc nâng cao, đưa ra ngoài được tối đa 4 ô. Bấm Lọc để xem, thay nút phễu và nút Xem báo cáo.
- T236: Điện thoại: bấm ô nghiệp vụ mở thẳng sơ đồ quy trình, nút Tất cả để xem danh sách màn. Sơ đồ vẽ lại theo từng bước, bấm chứng từ vào danh sách chứng từ đó, chứng từ ngoài gói đang dùng tự ẩn.
- T235: Trang chủ điện thoại có biểu đồ như màn Tổng quan bản web. Gồm thác nước lợi nhuận, xu hướng 4 tháng, dòng tiền, hiệu quả chi nhánh, cơ cấu chi phí, món bán chạy. Các ô chỉ số có đường nhỏ.
- T233: Lập phiếu thu, chi mới có tài khoản hạch toán. Trên máy tính, dòng thêm mới và dòng đổi lý do tự điền TK Nợ, TK Có, cột ghi TK Nợ, TK Có. Trên điện thoại, mỗi dòng ghi Nợ, Có theo lý do, bấm để đổi tài khoản; bước Xác nhận của mọi phiếu có khối Hạch toán. Lập hoá đơn bán trên điện thoại ghi Kho xuất.
- T231: Danh mục Lý do đổi tên Lý do nghiệp vụ; lý do Chi tiền có ô tích Là chi phí (tích sẵn mua NVL, trả lương, thuê nhà, CCDC, TSCĐ, chờ phân bổ, chi phí khác). Sổ chi phí chỉ lấy lý do được tích chi phí.
- T230: Trang chủ gói Free vẽ lại theo ba bài toán: Quản lý lãi lỗ (thẻ báo cáo lãi lỗ tháng, bấm Chi phí trong tháng xem tổng theo lý do chi phí), Quản lý thu chi (số dư, tồn quỹ từng quỹ, bấm quỹ xem Lịch sử thu chi kiểu app ngân hàng, bấm giao dịch mở chứng từ), Quản lý kho (nhập mua, công nợ phải trả, hao hụt kiểm kê). Chọn năm rồi tháng; bỏ tab Bàn làm việc và các khối khác. Sửa lỗi trang trắng khi mở báo cáo kèm kỳ khác tháng 9 từ báo cáo khác.
- T228: Gói Free: phân hệ Kho trên thanh bên đổi tên thành Kiểm kê.
- T227: Rê chuột vào phân hệ ở thanh bên không còn bật menu phụ Nghiệp vụ, Tiện ích.
- T226: Bấm phân hệ ở thanh bên mở thẳng danh sách chứng từ đầu tiên thay vì sơ đồ Quy trình; tab Quy trình vẫn còn để xem.
- T225: Phân hệ Danh mục tạm ẩn tab Quy trình.
- T223: Điện thoại: xem phiếu có số tiền lớn ở đầu (thu dấu + xanh, chi dấu − đỏ) và khối Hạch toán mở sẵn. Đầu phiếu đủ quỹ, lý do, người giao dịch, hoá đơn, tình trạng thanh toán, mã số thuế, hạn thanh toán, kho, khoản mục, thẻ chi phí; mỗi mặt hàng gọn còn 2 dòng. Phiếu đã ghi sổ có nút chính In, Bỏ ghi sổ hỏi lại trước khi làm. Danh sách chứng từ nhóm theo ngày, có Tổng thu, Tổng chi, Chênh lệch. Sổ quỹ, sổ tiền gửi xem được dạng dòng theo ngày. Xem phiếu, xem báo cáo không còn thanh tab ở đáy; chip chi nhánh chỉ còn ở danh sách, báo cáo. Bản máy tính: bật Cột tài khoản ở phiếu thu, chi ra số tài khoản thay cho dấu gạch.
- T222: Điện thoại: trang chủ có thẻ Hao hụt nguyên vật liệu; tab Cần theo dõi có mục Chứng từ chưa ghi sổ, bấm vào mở danh sách đã lọc sẵn phiếu chưa ghi sổ. Báo cáo Chi tiết bán hàng trên điện thoại mở trong 1,2 đến 2,1 giây, trước khoảng 2,6 giây.
- T221: Sổ chi phí có cột Lý do và bộ lọc Lý do, gom nhóm được theo lý do.
- T220: Gói Free, Báo cáo kết quả kinh doanh: Giá vốn đổi tên Chi phí NVL, Chi phí hoạt động đổi tên Chi phí trong tháng, thêm dòng Chi phí phân bổ hàng tháng; ẩn dòng Thu nhập, chi phí khác và không tính vào lợi nhuận.
- T219: Nhóm báo cáo Kho: Báo cáo xuất nhập tồn đứng đầu, trước Thẻ kho.
- T218: Gói Free không còn nhóm báo cáo Bán hàng, Kê khai thuế ở màn Báo cáo và menu phụ.
- T217: Màn Báo cáo có nhóm Công nợ riêng, đứng sau Mua hàng, gồm Công nợ nhà cung cấp, Công nợ khách hàng.
- T216: Gói Free tạm ẩn các báo cáo bán hàng: Bán hàng theo ngày, Tổng hợp, Chi tiết bán hàng, Công nợ khách hàng.
- T215: Tổng hợp nhập kho, Tổng hợp xuất kho: bấm mã hoặc tên hàng mở Chi tiết nhập kho, Chi tiết xuất kho của hàng đó, cùng kỳ, giữ bộ lọc đang xem.
- T214: Chi tiết xuất kho bỏ bộ lọc Đối tượng.
- T213: Chi tiết nhập kho, Chi tiết xuất kho: cột Đơn giá, Thành tiền đổi tên thành Giá vốn, Tiền vốn.
- T212: Tổng hợp nhập kho, Tổng hợp xuất kho: mỗi loại phiếu tách hai cột Số lượng, Giá trị.
- T211: Báo cáo xuất nhập tồn: bấm mã hoặc tên hàng mở Thẻ kho của hàng đó, cùng kho, cùng tháng. Thẻ kho mở lại ở mọi gói, kể cả gói Free, có trong danh sách báo cáo.
- T207: Nút phễu của báo cáo mua hàng (Tổng hợp mua hàng theo NCC, Chi tiết mua hàng, Mua hàng theo ngày, Bảng kê mua hàng theo hàng hoá) có bộ lọc Kho, Hàng hoá, Nhóm hàng hoá, Đối tượng. Báo cáo bán hàng (theo ngày, tổng hợp, chi tiết) có Hàng hoá, Nhóm hàng hoá, Đối tượng. Báo cáo kho (tổng hợp, chi tiết nhập kho, xuất kho) có Kho, Hàng hoá, Nhóm hàng hoá; Xuất nhập tồn có Hàng hoá, Nhóm hàng hoá. Số liệu tính lại theo bộ lọc. Mua hàng theo ngày bỏ bộ lọc Nhà cung cấp, Phương thức TT cũ.
- T206: Thanh công cụ báo cáo Xuất nhập tồn, Thẻ kho: chữ Kho, Mặt hàng nằm cùng hàng với ô chọn, thanh không còn cao lệch.
- T205: Báo cáo Mua hàng theo ngày bỏ cột Đã thanh toán, Còn nợ.
- T208, T192: Trên điện thoại, trang chủ bỏ thanh logo phía trên, chọn chi nhánh ngay ở chip trên trang chủ. Kính lúp tìm được cả báo cáo. Bảng sổ gọn hơn, hàng chip không xuống dòng, nút Lưu không còn che nội dung. Mở được Nhận hoá đơn đầu vào, Duyệt chứng từ, Cảnh báo số liệu, Đối soát. Chỉ còn Thiết kế mẫu in báo dùng máy tính.
- T209, T186, T188, T189: Trên điện thoại lập được phiếu kiểm kê, điều chỉnh, sản xuất, điều chuyển. Mở được Xuất bán POS (danh sách đơn, chi tiết đơn), Công thức sơ chế, chế biến, Số dư ban đầu theo từng tab.
- T190, T210, T191, T187: Trên điện thoại mở được các màn chạy tác vụ (tính giá vốn, kết chuyển, khấu hao...), Kiểm tra cuối kỳ, Khoá sổ, sơ đồ quy trình từng phân hệ dạng danh sách bước. Mở được 6 màn Hệ thống, Danh mục tài khoản dạng cây, Danh mục chi nhánh.
- T201: Số chứng từ trên mọi báo cáo, sổ bấm mở chứng từ chi tiết; bấm Đóng quay lại báo cáo. Sổ tự đánh số (sổ ngân hàng, sổ chi phí, bộ sổ TT58, TT152, lịch sử công nợ) hiện số phiếu thật cùng loại, cùng tháng. Bút toán khấu hao, kết chuyển không có phiếu nên không bấm được.
- T202–T204: Trên điện thoại, Sổ quỹ tiền mặt hiện dạng bảng như Sổ ngân hàng, có chip kỳ, chi nhánh, ô lọc dòng. Bảng báo cáo cuộn tự do bốn hướng, không còn cột ghim và tiêu đề dính. Trang chủ đổi theo bố cục IVT: tab Quản trị, Cần theo dõi, chip Kho, thẻ tồn kho, chi phí nguyên vật liệu, tỷ lệ tồn các kho.
- T193–T199: Trên điện thoại, Trang chủ có hai tab, vuốt ngang để chuyển. Tab Tổng quan có 4 thẻ số, biểu đồ doanh thu theo tháng, cơ cấu chi phí, thao tác nhanh. Tab Cần theo dõi có công nợ quá hạn, hàng dưới định mức, hạn nộp tờ khai. Kính lúp mở màn tìm màn hình theo tên hoặc mã, gõ không dấu được. Tab Nghiệp vụ chỉ hiện nghiệp vụ của gói Free, Standard. Tab Khác chia thẻ nhóm rõ ràng. Bộ lọc danh sách chứng từ: chạm từng dòng mở danh mục có ô tìm, chọn nhiều. Chạm ô ngày mở lịch từ đáy màn. Mở Sổ quỹ tiền mặt và các sổ nhiều dòng hết đơ, cả trên máy tính.

## 13/10/2026

- T200: Tổng hợp mua hàng đổi tên thành Tổng hợp mua hàng theo NCC. Tổng hợp và Chi tiết mua hàng có cột Thành tiền, Chiết khấu, Tiền trước thuế (trước là Tiền hàng). Bấm tên nhà cung cấp ở Tổng hợp mua hàng mở Chi tiết mua hàng của nhà cung cấp đó. Chi tiết mua hàng không còn ở danh sách báo cáo. Thêm báo cáo Bảng kê mua hàng theo hàng hoá: mỗi mặt hàng của phiếu mua một dòng, lọc theo nhà cung cấp, mặt hàng. Mua hàng theo ngày: Giảm giá đổi thành Chiết khấu, Tiền hàng sau giảm giá thành Tiền trước thuế, bỏ cột Đã trả hàng; số tiền khớp Tổng hợp mua hàng.
- T185: Mở lại báo cáo theo danh sách iFaster ở mọi gói: Tổng hợp quỹ tiền, Báo cáo dòng tiền, Công nợ nhà cung cấp, Công nợ khách hàng, Báo cáo kết quả kinh doanh, Sổ chi phí, Báo cáo xuất nhập tồn, tổng hợp và chi tiết nhập kho, xuất kho, mua hàng, bán hàng, Mua hàng theo ngày, Bán hàng theo ngày. Bỏ Sổ công nợ (gói Standard vẫn có S4a-DNSN). Công nợ nhà cung cấp, khách hàng theo mẫu iFaster: Nợ đầu kỳ, tiền mua hoặc bán, trả hàng, thanh toán, Nợ cuối kỳ; bấm tên mở popup Lịch sử công nợ. Báo cáo dòng tiền chia cột Kỳ này (Tổng, Tiền mặt, Ngân hàng) và Kỳ trước, nhóm Tiền đầu kỳ, Tổng tiền thu, Tổng tiền chi, Dòng tiền thuần, Tiền cuối kỳ. Tổng hợp quỹ tiền bấm tên quỹ mở Sổ quỹ tiền mặt hoặc Sổ ngân hàng lọc sẵn quỹ đó. Màn Báo cáo: khối Ghim và mở gần đây nằm dưới cùng cột trái, có ký hiệu mẫu. Màn nhóm báo cáo chưa có ở gói có nút Tất cả báo cáo. Gói Free thấy nhóm Kế toán tổng hợp ở màn Báo cáo.
- T184: Trên điện thoại, màn Đăng nhập, Quên mật khẩu, Chọn đơn vị, Khởi tạo, Khởi tạo FABi gọn một cột, ô nhập và nút đủ lớn để chạm. Popup khởi tạo đơn vị và các hộp thoại phủ kín màn, nút dưới cùng không bị che.
- T183: Trên điện thoại thêm mới, sửa được danh mục (hàng hoá, kho, đối tượng, phương thức thanh toán và các danh mục khác) bằng form nổi từ đáy: các khối trường dạng thẻ, nút Huỷ, Lưu và thêm, Lưu dính đáy. Hệ thống tài khoản, chi nhánh vẫn báo dùng máy tính.
- T181: Danh mục hàng hoá, đơn vị tính, kho, phương thức thanh toán, chi nhánh có nút icon "Đồng bộ theo POS". Danh mục chi nhánh thêm cột POS ID. Cột Trạng thái ở bảng danh mục và cột Sử dụng ở quy đổi đơn vị tính hiện chấm tròn: xanh lá là đang dùng, đỏ là ngừng dùng, bấm để đổi. Phương thức thanh toán (gói Plus, Pro) có Chứng từ mặc định chọn trong các phiếu thu chi, Tài khoản Nợ ngầm định, Mã đối tượng, Mã công việc, Mã mục chi phí, Mã quỹ tiền.
- T182: Trên điện thoại, tab Báo cáo hiện các nhóm báo cáo dạng thẻ A, B, C, có ô tìm theo mã hoặc tên. Sổ dạng bảng có chip chọn kỳ, chi nhánh, ô lọc dòng; bảng cuộn ngang trong khung, cột đầu đứng yên. Báo cáo tài chính, sổ quỹ, tờ khai thu nhỏ vừa màn, chạm để phóng to. Bỏ thanh "Tất cả báo cáo" trùng với thanh trên.
- T180: Danh mục Đối tượng (1.5) ẩn ô Số thẻ và khối Công nợ (Bảng giá, Điều khoản thanh toán) ở panel Thêm/Sửa đối tượng, ẩn cột Điều khoản thanh toán ở bảng danh mục với gói Free và Standard. Form chứng từ và danh sách chứng từ ẩn trường, cột Hạn thanh toán với gói Free, Standard (QD56).
- T178: Trên điện thoại lập được phiếu thu chi, nhập, xuất kho, mua, bán theo từng bước: chọn kho, đối tượng, thời gian; tích chọn hàng; sửa số lượng, đơn giá; xem lại rồi Lưu hoặc Lưu và thêm; màn "Tạo chứng từ thành công". Sửa, Sao chép phiếu mở cùng các bước. Phiếu kiểm kê, điều chỉnh, sản xuất, điều chuyển vẫn báo dùng máy tính.
- T177: Trên điện thoại, bấm một phiếu thì mở màn xem chi tiết: thông tin phiếu, từng dòng hàng hoặc khoản thu chi, tổng tiền, hạch toán, lịch sử; thanh dưới có Ghi sổ hoặc Bỏ ghi sổ và menu In, Xoá. Sửa, Sao chép phiếu vẫn báo dùng máy tính.
- T176: Trên điện thoại, danh sách chứng từ (thu chi, mua, bán, kho) và danh mục hiện dạng thẻ, có ô tìm, chip trạng thái, chip loại phiếu, màn lọc theo thời gian, đối tượng, nguồn, màn trống khi không có kết quả. Mở chi tiết phiếu vẫn báo dùng máy tính.
- T175: Trên điện thoại, tab Trang chủ có thao tác nhanh Thu tiền, Chi tiền, Nhập kho, Xuất kho và thẻ doanh thu, lợi nhuận, tiền; tab Nghiệp vụ có lưới phân hệ, bấm vào ra danh sách màn; tab Khác có tài khoản, danh mục, hệ thống, chọn đơn vị, gói, đăng xuất. Thanh dưới dạng nổi.
- T179: Hộ kinh doanh (TT152) có lại bộ sổ theo nhóm và cách tính thuế TNCN: nhóm 1 Sổ doanh thu S1a-HKD; theo % doanh thu S2a-HKD; theo lợi nhuận (chỉ gói Standard) S2b, S2c, S2d, S2e-HKD. Đổi loại hình ở Thông tin đơn vị rồi Lưu thì chế độ kế toán đổi theo: hộ kinh doanh TT152, doanh nghiệp gói Standard TT58. Dòng tổng cuối bảng báo cáo căn trái chữ; màn xem báo cáo hiện đủ tên báo cáo kèm ký hiệu mẫu; dòng Đơn vị tính nằm sát trên bảng, căn phải; đầu tờ ghi Chi nhánh thay cho Đơn vị; hộ kinh doanh đổi gói giữ chế độ TT152; Bảng dữ liệu in đậm dòng nhóm, dòng cộng, dòng tổng; sổ doanh thu hộ kinh doanh (S1a, S2a, S2b) lọc được theo kênh bán, S2d theo hàng hoá, nhóm hàng hoá, S2e theo quỹ; màn xem báo cáo hiện dạng bảng (tên báo cáo, chi nhánh, kỳ căn giữa trên bảng), có ô tìm trong báo cáo, nút In mở bản xem trước khi in (chọn khổ Dọc/Ngang, zoom); bộ lọc báo cáo gom vào nút phễu (popup lọc), điều kiện đang lọc hiện ở dòng Điều kiện lọc trên bảng và trên tờ, bỏ cột lọc bên trái; bộ lọc ngày dồn sang phải, nút Tờ in / Bảng dữ liệu và Khổ chuyển xuống thanh đáy cạnh zoom. Màn Báo cáo gom vào nhóm Sổ sách kế toán theo TT152. Các sổ trình bày theo mẫu iFaster: chứng từ, ngành nghề, dòng thuế GTGT, TNCN, chi phí hợp lý mục a tới f, nhập xuất tồn, tiền theo từng quỹ. Sổ có nhiều nhóm (ngành nghề, nhóm hàng) hiện đủ dòng tiêu đề nhóm.
- T174: Hệ thống, Thông tin đơn vị: ô Thông tư áp dụng chuyển lên mục Thông tin kê khai, cạnh ô Loại hình. Doanh nghiệp gói Standard chỉ dùng TT58, không đổi được. Doanh nghiệp gói Free, Standard chọn được phương pháp thuế TNDN cả khi nộp GTGT khấu trừ.
- T173: Mở trên điện thoại (màn rộng dưới 768px) thì có khung riêng theo app IVT Pro: thanh trên có logo ACCOUNTING ở Trang chủ, tên màn ở các màn khác, chọn chi nhánh; thanh dưới 4 tab Trang chủ, Nghiệp vụ, Báo cáo, Khác. Các màn chưa làm bản điện thoại hiện thẻ "Màn này chưa có trên điện thoại". Bản máy tính không đổi.
- T171: Bỏ mọi báo cáo ở mọi gói, chỉ còn Sổ quỹ tiền mặt, Sổ ngân hàng. Đơn vị theo TT58 (gói Standard) có thêm 11 sổ, báo cáo: Sổ doanh thu (mẫu S1, S2a hoặc S3a theo cách tính thuế), S2b, S2c, S2d, S3b, S4a, S4b, S4c, S4d-DNSN, Báo cáo tình hình tài chính B01-DNSN, Báo cáo kết quả kinh doanh B02-DNSN; bộ sổ hiện theo trường hợp thuế của đơn vị, khớp dòng ghi chú ở Thông tin đơn vị. Màn Báo cáo gom các sổ, báo cáo theo mẫu thông tư vào nhóm đầu Sổ sách kế toán theo TT58 (theo TT133, TT99 ở gói Plus, Pro).

## 12/10/2026

- T168: Thu, chi tiền có phiếu chi mẫu PC2610-0261 (Chi phí chờ phân bổ, Tiền nhà 6 tháng, 72 triệu); phiếu chi đã tạo thẻ có dòng Thẻ chi phí dưới đầu phiếu, bấm mở thẻ. Phiếu thu, chi bỏ ô Mã số thuế, Ghi chú lên cột giữa, đầu phiếu gọn 3 hàng. Cột Lý do thu, chi ở danh sách đổi tên thành Lý do.
- T165: Form thẻ chi phí phân bổ gọn hơn: bỏ thanh tiêu đề Thông tin chung, lưới chi tiết rộng hơn, Thông tin mua sát đáy. Thẻ ghi tăng không thêm, xoá dòng, sửa thẻ thì Ngày ghi tăng, Số tiền chỉ xem; thẻ dư đầu kỳ vẫn thêm, xoá dòng. Gói Free, Standard chọn tháng ngừng phân bổ từ bảng 12 tháng; Plus, Pro chọn ngày. Danh sách thẻ bỏ cột Số kỳ phân bổ, Trạng thái.
- T167: Kho bỏ tab Điều chỉnh kho; tab Kiểm kê có 3 tab con Kiểm kê, Xuất điều chỉnh, Nhập điều chỉnh.
- T166: Bỏ danh mục Thương hiệu. Ô Thương hiệu ở Hàng hoá, Kho, Bảng giá vẫn giữ.
- T164: Phiếu mua của hộ kinh doanh: Giá trị nhập kho = tiền trước thuế + tiền thuế GTGT.
- T163: Chi tiết Xuất bán POS: hộ kinh doanh bỏ cột Thuế suất, Tiền thuế, hiện cột Giảm thuế GTGT; doanh nghiệp luôn hiện Thuế suất, Tiền thuế. Hộ kinh doanh được giảm 20% mức tỷ lệ thuế GTGT, Tổng tiền trừ phần giảm này, ở cả danh sách và chi tiết.
- T162: Phiếu mua gói Plus, Pro tích Nhận kèm hoá đơn thì dòng chi tiết có cột Nhóm HHDV mua vào. Xem chi tiết phiếu mua, bán không còn ô tích kèm hoá đơn. Danh sách mua hàng bỏ cột Nhận hoá đơn. Chip Tổng hợp, Chi tiết ở danh sách Xuất bán POS chỉ để xem.
- T161: Form chứng từ khi thêm mới, sửa có nút Tuỳ chỉnh giao diện như lúc xem chi tiết.
- T160: Số dư ban đầu tab tiền hiện sẵn đủ mọi quỹ, không còn Thêm mới; quỹ nào có số dư thì gõ rồi bấm Lưu.
- T159: Thẻ chi phí phân bổ: mọi gói bỏ ghi tăng từng thẻ, nút chính là Ghi tăng (trước là Ghi tăng hàng loạt), kèm Ghi tăng dư đầu kỳ. Ngày bắt đầu phân bổ và ngừng phân bổ đặt theo từng dòng chi tiết; tích ngừng thì hiện cột ngày ngừng (gói Standard, Plus chọn tháng, lưu ngày cuối tháng), phải sau hoặc bằng ngày bắt đầu. Thông tin mua của thẻ ghi tăng chỉ xem, bấm số chứng từ mở chứng từ gốc.
- T158: Dùng thử 30 ngày cho mọi gói: màn chào, màn giới thiệu, popup khởi tạo ghi rõ, thanh trên có nhãn Dùng thử · còn N ngày (bấm mở Gói thuê bao). Popup khởi tạo còn 3 bước (bỏ Đồng bộ bán hàng) và bắt buộc làm xong mới dùng phần mềm.
- T155: Kho tách Xuất điều chuyển, Nhập điều chuyển giữa chi nhánh (phiếu nhập chọn phiếu xuất tham chiếu, hạch toán qua 1368, 3368) và Chuyển kho trong chi nhánh, không hạch toán.

## 11/10/2026

- T157: Bán hàng có thêm báo cáo Bán hàng theo ngày, Tổng hợp bán hàng, Chi tiết bán hàng. Kho có thêm Tổng hợp, Chi tiết nhập, xuất, hàng trả. Thẻ kho, Xuất nhập tồn hiện ở mọi thông tư; bấm mã hàng ở Xuất nhập tồn mở Thẻ kho. Báo cáo chi tiết dài xem theo trang 100 dòng.
- T154: Form tài khoản sửa được cấp, chọn loại tài khoản. Hộp quy đổi trong hàng hoá theo iFaster. Ô chọn nhiều kiểu iFaster có tìm, Tất cả, thẻ đã chọn. Thuế ngành nghề chỉ đọc. Quy đổi ĐVT có Từ, Đến, diễn giải tự sinh, hàng hoá áp dụng chọn nhiều. Lịch chọn ngày vừa khít. Nhóm hàng gọn lại, công việc chỉ còn mã, tên, mô tả, trạng thái. Bảng giá theo iFaster.
- T156: Form công thức sơ chế, chế biến theo bố cục iPOS Inventory, tổng chi phí kèm tỷ lệ food cost.
- T150: Danh sách thẻ chi phí: số thẻ màu xanh, bấm mở thẻ. Mở thẻ có sẵn ở chế độ xem, bấm Sửa (Ctrl+E) mới sửa, Huỷ quay về xem như phiếu chi. Thông tin đơn vị: phương pháp thuế GTGT và thuế TNCN (hộ kinh doanh) hoặc TNDN (doanh nghiệp) nằm ở Thông tin kê khai; hộ kinh doanh GTGT trực tiếp, TNCN theo nhóm doanh thu; doanh nghiệp chọn, GTGT khấu trừ thì TNDN theo lợi nhuận; gói Plus, Pro cố định khấu trừ và theo lợi nhuận.
- T152: Kho có 4 tab Xuất sơ chế, Nhập sơ chế, Xuất chế biến, Nhập chế biến như iPOS Inventory: phiếu nhập chọn phiếu xuất tham chiếu, số lượng kế hoạch và thực tế, xuất chế biến tự kéo nguyên vật liệu theo công thức. Công thức sơ chế, chế biến làm lại: lọc theo trạng thái, danh sách gộp theo nguyên vật liệu, form chi tiết có chi phí.
- T151: Form hàng hoá có khối Thông tin thuế theo ngành nghề (TT152, TT58: chọn ngành nghề con tự điền nhóm ngành, thuế GTGT, TNCN hoặc TNDN), Thương hiệu, Kho theo dõi, Nhà cung cấp, bảng quy đổi đơn vị tính có hộp thêm, sửa. Danh mục Thương hiệu mới. Nhóm hàng có ngành nghề ngầm định. Kho chọn được thương hiệu.
- T153: Mọi danh mục vừa một trang như danh sách chứng từ: chỉ bảng cuộn, chân bảng đứng yên có Tổng số dòng, phân trang 50, 100, 200, 500, 1000 dòng (mặc định 50). Hệ thống tài khoản không phân trang, chân bảng đếm số tài khoản.
- T146: Sơ đồ Khởi tạo danh mục vẽ lại thành 7 làn đánh số theo thứ tự thiết lập, ô trong làn nối mũi tên. Danh mục tài sản cố định chuyển sang phân hệ Tài sản cố định.
- T147: Danh mục theo thông tư đang dùng: TT152, TT58 ẩn Hệ thống tài khoản, Bút toán tự động, cột và ô tài khoản.
- T148: Danh mục nhóm bỏ Thuộc nhóm. Form tài khoản có ô tích Tổng hợp, ô chọn cha đổi tên Thuộc tài khoản. Cột danh mục giữ độ rộng khi chuyển qua lại. Mọi danh mục có nút chọn cột, bật được mọi trường của form.
- T149: Ô ngày ở form danh mục, thẻ phân bổ, Ngày đầu năm ở Hệ thống, ngày hoá đơn trên chứng từ có lịch chọn ngày.
- T145: Hệ thống, Thông tin đơn vị có mục Thông tin kê khai và Chế độ kế toán (chuyển hẳn từ Cấu hình kế toán sang: thông tư áp dụng, ngày đầu năm, phương pháp tính giá xuất kho, thuế): loại hình; hộ kinh doanh có nhóm doanh thu, cách tính thuế TNCN, địa điểm kinh doanh chính, kênh bán. Tên, địa chỉ lưu được; mã số thuế khai được nếu chưa có. Giá trị chọn lúc khởi tạo hiện sẵn ở đây. Gói Free, Standard: dữ liệu mẫu một kho mỗi chi nhánh.
- T144: Form hàng hoá: ô Loại hàng hoá, ô đơn vị tính hiện mã và tên; gói Free bỏ ĐVT phụ, khối Hạch toán. Form nhóm hàng hoá gói Free, Standard bỏ Thuộc nhóm, Loại hàng hoá, Ngầm định cho hàng hoá và nút Áp cho hàng hoá trong nhóm. Gói Free, Standard: form đối tượng ẩn TK công nợ, nhóm đối tượng bỏ Thuộc nhóm và Hạch toán, kho ẩn Hạch toán và Ngầm định, phương thức thanh toán chỉ còn mã, tên, không thêm mới. Phương thức thanh toán có nút Đồng bộ từ FABi. Quỹ tiền chọn được nhiều chi nhánh áp dụng, quỹ tiền mặt không có ô số tài khoản. Lý do gói Free chỉ có lý do thu, chi; danh sách và form lý do cùng chữ Thu tiền, Chi tiền. Loại hàng hoá theo iPOS Inventory: Nguyên vật liệu, Thành phẩm, Hàng bán thẳng, Khác (Công cụ dụng cụ), Ghi chú; gói Pro thêm Bán thành phẩm.
- T143: Gói Free ẩn danh mục Nhóm mục chi phí, Nhóm công việc, Nhóm kho. Danh mục Kho gói Free chỉ có kho mặc định của từng chi nhánh theo iPOS Inventory, không thêm kho mới.
- T142: Danh mục chi nhánh có nút Thêm chi nhánh từ FABi: chọn cửa hàng FABi chưa dùng kế toán (lên sổ từ ngày đầu năm tài chính), mở khai số dư quỹ tiền của chi nhánh mới. Bàn làm việc nhắc cửa hàng FABi mới chưa lên sổ.
- T138: Dùng thử từ FABi chọn được cửa hàng dùng thử ngay ở màn giới thiệu.
- T138: Thêm đơn vị kế toán (menu đơn vị, màn Chọn đơn vị) mở popup Khởi tạo dữ liệu 4 bước như khi dùng thử từ FABi; bước Chi nhánh chỉ có cửa hàng FABi chưa dùng kế toán.
- T138: Dùng thử từ FABi tạo một đơn vị mới, không đổi 3 đơn vị mẫu: tên theo FABi, thanh trên ghi Chưa khai mã số thuế; bước Đơn vị nhập mã số thuế rồi tra cứu tên, địa chỉ; khởi tạo xong đơn vị mới có đủ mã số thuế, tên.
- T141: Số dư ban đầu theo gói. Gói Free có tab Số dư ban đầu ở Thu chi, chỉ khai số dư tiền theo quỹ tiền mặt, tài khoản ngân hàng. Gói Standard mở màn Số dư ban đầu ở Tổng hợp: tiền, công nợ khách hàng, nhà cung cấp, tồn kho. Plus, Pro thêm số dư tài khoản, cột Dư Nợ, Dư Có. Màn ghi ngày số dư là ngày bắt đầu năm tài chính. Thêm mới chèn dòng ngay trên bảng để chọn quỹ, đối tượng, hàng, tài khoản và gõ số dư; xoá dòng có hỏi xác nhận. Sơ đồ Thu chi có làn Số dư đầu kỳ mở màn này.
- T138: Màn đăng nhập tạm bỏ nút Đăng nhập bằng tài khoản iPOS và dòng Dùng thử gói Free; còn liên kết Thử mở từ FABi.
- T60: Gói Free ghi không giới hạn chi nhánh, mỗi chi nhánh một kho (mô tả gói, điểm nổi bật, thẻ gói và hỏi đáp ở màn Gói thuê bao).
- T138 (sửa): Màn mở từ FABi gồm màn chào (thông tin từ FABi: thương hiệu, cửa hàng, kênh bán, món) và màn giới thiệu giao diện kế toán. Bấm Dùng thử là vào phần mềm gói Free; các bước khởi tạo (4 bước: loại hình và gói kèm giá, điểm nổi bật gói; đơn vị; chi nhánh; đồng bộ bán hàng) mở thành popup trong phần mềm, đóng lại thì còn thẻ nhắc ở góc dưới phải. Để sau là quay lại FABi.
- T138: Màn khởi tạo mới khi mở từ FABi (`/khoi-tao-fabi`, lối vào "Thử mở từ FABi" ở màn đăng nhập): màn chào kèm dữ liệu đã nhận từ FABi, 6 bước: Loại hình (hộ kinh doanh chọn 1 trong 4 nhóm theo doanh thu và cách tính thuế TNCN), Chọn gói (gợi ý gói, liệt kê tính năng từng gói; doanh nghiệp chọn cả 4 gói, Plus, Pro chọn TT133 hoặc TT99), Đơn vị, Chi nhánh và kho, Đồng bộ bán hàng (ước số chứng từ), Số dư đầu kỳ (bỏ qua được). Khung bên phải tóm tắt những gì sẽ có. Thoát giữa chừng, mở lại vẫn ở đúng bước.
- T137: Danh mục phương thức thanh toán mới, nằm sau Quỹ tiền: khai loại chứng từ thu tiền, TK Nợ, đối tượng, công việc, mục chi phí ngầm định. Phiếu bán hàng thu tiền ngay có ô Phương thức. Hộp đồng bộ hoá đơn POS có tích "Tự động hạch toán chứng từ theo phương thức thanh toán", báo số phiếu thu sinh ra (Nợ TK của phương thức, Có 131).
- T136: Thêm 5 danh mục nhóm: hàng hoá, đối tượng, mục chi phí, công việc, kho. Hàng hoá chọn nhóm thì tự điền TK, mục chi phí, phương pháp tính giá, thuế suất theo nhóm, ô đã có giá trị khác thì hỏi trước. Kho có mục chi phí, công việc ngầm định, địa chỉ, số điện thoại, người liên hệ, ghi chú. Đối tượng và người dùng có ô bắt buộc "Đã đồng ý chia sẻ thông tin cá nhân". Màn Người dùng có panel Thêm, Sửa.
- T135: Thẻ chi phí phân bổ có nhiều dòng: tab Chi tiết phân bổ (mã, tên, số tiền, số tháng từng dòng; thẻ CCDC chọn mã từ danh mục hàng hoá như chọn hàng ở phiếu mua, có ĐVT, số lượng, đơn giá; thẻ TSCĐ có số hiệu, mô tả), tab Đã phân bổ (các kỳ của từng dòng, cộng từng khoản, tổng cộng luôn hiện), khối Thông tin mua sát đáy. Danh sách thẻ chi phí làm như danh sách thu chi: Kỳ số liệu, Ẩn thẻ hết phân bổ, Loại thẻ, Tuỳ chỉnh cột, Excel, nút Ghi tăng có danh sách Thêm theo loại, phân trang có Tổng cộng, khung Chi tiết ở đáy. Ghi tăng hàng loạt thẻ từ các dòng phiếu chi lý do Chi phí chờ phân bổ (gói Plus, Pro là nút chính). Báo cáo mới Bảng chi tiết phân bổ chi phí. Sơ đồ Chi phí phân bổ gói Free: Chi tiền mặt, Chi ngân hàng cùng nối tới Thẻ chi phí phân bổ. Danh mục hàng hoá có loại Công cụ dụng cụ. Thông tin đơn vị có Năm làm việc hiện tại. Tổng cộng ở chân mọi danh sách đi theo cột khi cuộn ngang.
- T134: Mẫu in phiếu đổi khổ dọc, ngang, A4, A5 tự cân đối: bảng không còn tràn mép giấy, cột co giãn theo khổ, chữ bảng nhỏ lại khi khổ hẹp. Đổi khổ ở Thiết kế mẫu in không còn báo "Tổng độ rộng cột vượt vùng in".

## 10/10/2026

- T133: Màn Tổng quan làm lại: thẻ doanh thu, lợi nhuận, tiền kèm số ngày đủ chi; 8 chỉ số sức khoẻ tài chính có đèn cảnh báo; thác nước lợi nhuận, xu hướng 4 tháng, dòng tiền, hiệu quả chi nhánh, cơ cấu chi phí. Lọc theo kỳ, chi nhánh; nút Tuỳ chỉnh ẩn, hiện, sắp xếp khối.
- T132: Mọi danh sách phiếu có cột Ngày tạo, Người tạo. Phiếu đồng bộ từ FABi, iPOS Inventory ghi người tạo là Hệ thống.
- T131: Phiếu xuất, nhập điều chỉnh không còn cột Thuế suất, Tiền thuế. Gói Free không hiện giá trị: bỏ Đơn giá, Thành tiền, tổng tiền ở phiếu và cột Tổng tiền ở danh sách.
- T130: Danh sách Kiểm kê, Điều chỉnh kho có ô lọc Kho.
- T129: Phiếu xuất điều chỉnh, nhập điều chỉnh chỉ xem, không sửa, xoá, sao chép. Xoá phiếu kiểm kê (cả xoá hàng loạt) thì tự xoá phiếu điều chỉnh liên quan; hộp xác nhận ghi rõ phiếu nào bị xoá theo.
- T128: Sơ đồ quy trình Kho gói Free: bấm Kiểm kê kho mở danh sách phiếu kiểm kê; bấm Xuất điều chỉnh, Nhập điều chỉnh mở màn Điều chỉnh kho đúng tab.
- T127: Mọi danh sách phiếu có cột Tham chiếu ghi các phiếu liên quan (phiếu thu, chi sinh từ mua, bán; phiếu điều chỉnh sinh từ kiểm kê; phiếu gốc), bấm số phiếu để mở.
- T126: Phân hệ Kho có màn Điều chỉnh kho (mọi gói) với hai tab Xuất điều chỉnh, Nhập điều chỉnh. Lưu phiếu kiểm kê có chênh lệch thì tự sinh phiếu xuất điều chỉnh (hàng thiếu), nhập điều chỉnh (hàng thừa) theo phần chênh; hai phiếu ghi tham chiếu qua lại, xoá phiếu kiểm kê thì xoá luôn phiếu điều chỉnh.
- T125: Mọi phiếu đang thêm mới: bấm Huỷ, nút đóng hoặc Esc thì hỏi "Xác nhận đóng phiếu!" trước khi bỏ phiếu chưa lưu (Bỏ qua hoặc Xác nhận).
- T124: Phiếu kiểm kê bỏ Đối tượng, Người giao nhận, Địa chỉ, Mã số thuế; đầu phiếu hai dòng: Kho kiểm kê, Nhân viên thực hiện; Ghi chú. Bỏ tab Hạch toán. Bảng chi tiết gồm Mã hàng, Tên hàng hoá, ĐVT, Tồn hệ thống, Tồn thực tế, Chênh lệch, Loại (thiếu thì Xuất điều chỉnh, thừa thì Nhập điều chỉnh), Ghi chú; không còn số tiền, thuế. Danh sách phiếu kiểm kê bỏ Tiền thuế, Tổng tiền, thêm cột Kho, Số mặt hàng; cột Diễn giải đổi tên Ghi chú. Thêm phiếu kiểm kê mẫu cho mọi chi nhánh, kho và ghi chú khớp chi nhánh. Cột Mã hàng ở mọi phiếu chỉ hiện mã (danh sách chọn vẫn có tên).
- T123: Sơ đồ quy trình Kho gói Free vẽ lại dạng luồng: Mua hàng, Bán hàng tổng hợp thành Tồn hệ thống; Kiểm kê kho so sánh với tồn hệ thống ra chênh lệch: thiếu thì Xuất điều chỉnh, thừa thì Nhập điều chỉnh. Khung Báo cáo bên phải. Dưới tiêu đề có dòng mô tả: gói Free theo dõi tồn kho với hàng bán thẳng.
- T122: Ẩn tạm các sổ, báo cáo tài chính, tờ khai chưa có mẫu chuẩn: gói Plus, Pro tạm không còn sổ và báo cáo tài chính; gói Standard còn bộ sổ TT58; gói Free còn bộ báo cáo hộ kinh doanh. Mở link cũ thấy "Báo cáo chưa có mẫu".
- T121: Sơ đồ quy trình Bán hàng gói Free bỏ ô Đơn POS từ FABi trùng với nhãn Bán hàng từ FABi; mũi tên đồng bộ đi thẳng sang Xuất bán POS. Màn Quy trình mọi phân hệ ở gói Free bỏ khung Thiết lập & Thao tác, chỉ còn Danh mục liên quan.
- T111: Màn báo cáo: ô chọn khoảng ngày và nút Xem báo cáo chuyển sang cột Bộ lọc bên trái. Cột tỷ lệ (vd Tỷ lệ (%) khấu hao ở Sổ TSCĐ) và các cột hẹp khác không còn vỡ chữ tiêu đề.
- T112: Màn Thiết kế mẫu in làm lại: danh sách mẫu theo nhóm có ô tìm, tờ in ở giữa, bảng thuộc tính chia nhóm. Phiếu in vẽ lại bố cục, thêm các dòng thông tư yêu cầu (đã nhận đủ số tiền, tỷ giá, số lượng theo chứng từ và thực nhập...). Số tiền bằng chữ khớp dòng Cộng.
- T118: Danh sách Xuất bán POS có dải đối soát đơn POS: nút Đã đồng bộ, Chưa đồng bộ kèm số lượng; tổng số hoá đơn trên POS và trong IACC, tổng số món, mã hoá đơn cuối, lần đồng bộ cuối. Dải này thay cho chip Tất cả, Chưa ghi sổ, Đã ghi sổ, Lệch đối soát (đã bỏ). Bỏ luôn nút Ghi chú FABi, ô chọn dòng và nút Hàng loạt (xoá hàng loạt); cột STT gọn hơn. Bộ lọc thêm Hàng hoá và Theo dõi tồn kho (chứng từ có món theo dõi, hoặc có món không theo dõi tồn kho). Cột Doanh thu chưa thuế, Thuế GTGT đổi tên thành Doanh thu trước thuế, Tiền thuế. Bấm Chưa đồng bộ hiện bảng hoá đơn chưa đồng bộ được: mã hoá đơn, thời gian, tên món (bấm mở danh mục hàng hoá), ĐVT, số lượng, lý do lỗi.
- T117: Xuất bán POS: nút Tải từ FABi đổi thành Đồng bộ POS, mở hộp chọn khoảng thời gian, chi nhánh và ô Bỏ qua hoá đơn đã đồng bộ (chỉ lấy hoá đơn thiếu, thừa, bị xoá, sửa trên FABi).
- T116: Danh sách Xuất bán POS lọc được theo Khách hàng, Kênh bán; đồng bộ chi tiết lọc được thêm theo Phương thức thanh toán.
- T115: Danh sách Xuất bán POS bỏ cột Nguồn; nhãn cách đồng bộ ghi gọn Chi tiết hoặc Tổng hợp.
- T114: Danh mục hàng hoá có trường Theo dõi tồn kho. Chứng từ Xuất bán POS có cột Theo dõi tồn kho (ô tích theo danh mục) ở cuối bảng, luôn dính mép phải.
- T113: Hệ thống, Cấu hình kế toán có mục Đồng bộ bán hàng từ FABi: chọn Chi tiết theo hoá đơn (mỗi hoá đơn FABi một chứng từ Xuất bán POS) hoặc Tổng hợp theo kênh (mỗi ngày, mỗi kênh bán một chứng từ). Danh sách Xuất bán POS có cột Kênh bán và nhãn cách đồng bộ đang dùng.
- T119: Gói thuê bao và bộ nhận diện 4 gói: màn hình Gói thuê bao có thẻ hiện trạng, bộ chọn chu kỳ Năm / Tháng, 4 thẻ gói dịch vụ, bảng so sánh 120 tính năng. Bộ logo vector SVG và gradient mới cho 4 gói.
- T108: Chế độ TT58 (gói Standard): Thông tin đơn vị chọn phương pháp tính thuế GTGT, TNDN; danh sách sổ đổi theo lựa chọn. Các sổ S1 đến S4d-DNSN in đúng cột, dòng in sẵn của biểu mẫu TT58, có tiêu đề cột hai tầng (Nhập, Xuất, Tồn…) và dòng ký hiệu cột. Sổ doanh thu 3.2.5 đổi giữa S1, S2a, S3a. Báo cáo tình hình tài chính B01-DNSN 14 chỉ tiêu, kết quả kinh doanh B02-DNSN 5 chỉ tiêu. Phiếu thu, chi, nhập kho, xuất kho in ký hiệu và ô ký theo TT58. Gói Standard có Sổ tài sản cố định.
- T107: Chi phí phân bổ: tab Danh sách thẻ chi phí với nút Ghi tăng và Ghi tăng dư đầu kỳ; thẻ mở toàn màn hình như phiếu, chọn loại Chi phí trả trước, CCDC, TSCĐ, tab Chi tiết phân bổ tự chia theo cuối tháng (sửa được từng dòng), tab Lịch sử, ngừng phân bổ khi sửa thẻ. Sơ đồ Quy trình có Chi tiền mặt, Chi ngân hàng (lý do Chi phí chờ phân bổ) dẫn tới thẻ; lưu phiếu chi lý do này thì hỏi tạo thẻ ngay. Danh mục lý do thêm Chi phí CCDC, Chi phí thuê nhà, Chi phí TSCĐ, Chi phí chờ phân bổ. Thông tin đơn vị có Ngày đầu năm: chứng từ thêm mới không được trước ngày này.
- T106: Xuất bán POS: bảng chi tiết có thêm % CK, Tiền CK, % Phí dịch vụ, Phí dịch vụ, Doanh thu trước thuế (Giảm thuế GTGT, Phí vận chuyển ẩn sẵn, bật ở nút Tuỳ chỉnh giao diện), cộng thẳng cột; cột Mã hàng, Hàng hoá, ĐVT đứng yên khi cuộn ngang; dải đáy còn Phiếu giảm giá, Tổng tiền; ô Diễn giải đổi thành Ghi chú; bỏ nút Phát hành HĐĐT; đầu phiếu gọn còn hai hàng chữ để bảng chi tiết rộng hơn. Tiền thuế các món cộng lại khớp thuế của ngày (T103).
- T105: Mọi phiếu: khi cuộn bảng chi tiết dài, đầu phiếu và tiêu đề cột đứng yên; tổng tiền nằm ở dải cố định ngay trên thanh nút.
- T104: Xuất bán POS: số chứng từ là số hoá đơn FABi; đầu phiếu gọn hơn (bỏ Cửa hàng, Số đơn POS), bỏ tab Thanh toán, Đơn POS gốc và cột Ghi chú; phần tổng tiền thành dải cố định ở đáy form, cuộn bảng vẫn thấy.
- T102: Chứng từ Xuất bán POS làm lại theo form chung: đầu phiếu có khách hàng, cửa hàng, kênh bán, phương thức thanh toán, thời gian xuất; bảng món có giảm giá, ghi chú; khối thanh toán đủ thành tiền, giảm giá, chiết khấu, phí, thuế, tổng tiền; nút Phát hành HĐĐT.
- T100: Bỏ tiện ích Đồng bộ bán hàng và Xuất kho theo định lượng ở mọi gói. Gói Free tạm ẩn phân hệ Tiện ích. Ô Đơn POS từ FABi trên sơ đồ Bán hàng chỉ để xem, không bấm.
- T99: Bỏ Báo cáo bán hàng và Báo cáo doanh thu ở mọi gói. Các nút, liên kết trước mở hai báo cáo này nay mở Sổ doanh thu bán hàng.
- T98: Gói Free, sơ đồ Quy trình Bán hàng gọn theo kiểu Mua hàng, Thu chi: Đơn POS từ FABi, mũi tên ghi đồng bộ, Xuất bán POS, rồi về khối Báo cáo.
- T97: Gói Free có bộ báo cáo hộ kinh doanh như iFaster: thêm Sổ doanh thu (S2a-HKD), Sổ công nợ, Báo cáo nhập kho, xuất kho. Mọi gói có thêm Tổng hợp quỹ tiền, Báo cáo dòng tiền, Mua hàng theo ngày, Sổ chi phí. Báo cáo không dùng cho thông tư đang chọn thì không hiện.
- T96: Danh sách thu chi có thêm cột Lý do thu, chi.
- T95: Xem phiếu (mọi phiếu): nút Tuỳ chỉnh giao diện nằm ngay ở thanh đáy, cạnh nút In, không còn trong menu Tiện ích.
- T94: Danh sách mua hàng, bán hàng: Bộ lọc nâng cao có thêm Kho và Hàng hoá. Danh sách mua hàng gói Free, Standard, Plus có thêm cột Kho.
- T93: Danh sách mua hàng, bán hàng: bật cột Đã trả, Còn phải trả thì dòng Tổng và Tổng cộng có số tổng của hai cột này.
- T92: Danh sách mua hàng, bán hàng có thêm các cột Ký hiệu HĐ, Số hoá đơn, Ngày hoá đơn, Hạn thanh toán, Đã trả (Đã thu), Còn phải trả (Còn phải thu). Các cột này ẩn sẵn, bật ở nút Tuỳ chỉnh cột.
- T91: Phiếu mua, bán chưa thanh toán hoặc thanh toán một phần có nút Thanh toán ngay (bán: Thu tiền ngay) trên hàng Thanh toán và trong menu Tiện ích. Chọn tiền mặt hoặc chuyển khoản, quỹ, ngày, số tiền thì lập phiếu thu, chi bên Thu chi. Phiếu hiện số đã trả và mã các phiếu; trạng thái thanh toán ở danh sách đổi theo.
- T90: Đầu phiếu mua, bán gọn lại: bỏ ô Nhân viên thực hiện, Người giao hàng và Người mua hàng đổi thành Người giao dịch; Mã số thuế đứng cạnh nhà cung cấp hoặc khách hàng, Ghi chú kéo dài như phiếu thu chi.
- T89: Tuỳ chỉnh giao diện phiếu (mọi phiếu) có thêm khối Đầu phiếu để ẩn các ô không bắt buộc như Địa chỉ, Mã số thuế, Ghi chú, và khối Chân phiếu để ẩn dòng Tổng cộng, khối tổng tiền.
- T88: Danh mục đơn vị tính có 36 đơn vị hay dùng trong nhà hàng, mã viết hoa không dấu (CAI là Cái, KG là kg). Ô chọn đơn vị tính ở panel hàng hoá, quy đổi đơn vị tính, tài sản cố định, bảng giá lấy từ danh mục này.
- T80: Hộp tìm Ctrl K mới: chưa gõ thì hiện 5 màn vừa mở và màn gợi ý, mỗi dòng có biểu tượng, tên màn, phân hệ; thanh phím tắt dưới đáy. Gõ không dấu, gõ tên quen như "nhập mua hàng", "phiếu thu" vẫn ra màn đúng, phần khớp tô xanh.
- T87: Panel sửa hàng hoá điền sẵn ô Nhóm hàng hoá của dòng đang sửa.
- T73: Panel tài khoản mở lần đầu không còn khựng.
- T85: Phiếu mua, phiếu bán chọn Tiền mặt ngay hoặc Chuyển khoản ngay thì khi lưu tự sinh phiếu chi (mua) hoặc phiếu thu (bán) bên Thu chi; phiếu trả lại sinh theo chiều ngược lại. Phiếu gốc hiện mã phiếu thu, chi, bấm vào mở được. Muốn xoá phiếu gốc thì xoá phiếu thu, chi trước. Ô chọn quỹ trên hàng Thanh toán chữ nhỏ bằng phần còn lại.
- T86: Tuỳ chỉnh giao diện phiếu bật tắt được từng cột của bảng chi tiết. Phiếu mua: Tổng tiền là cột cuối, thẳng với Tổng tiền dưới bảng.
- T84: Phiếu mua hàng: mỗi dòng hàng có cột Tiền trước thuế (Thành tiền trừ chiết khấu, đứng trước Thuế suất) cùng Tổng tiền và Giá trị nhập kho (cuối dòng). Khối tổng cuối phiếu chỉ còn Tổng tiền cho gọn.
- T83: Phiếu mua hàng, hoá đơn bán hàng, phiếu trả lại gói Free, Standard, Plus chọn kho ở đầu phiếu thay cho cột Kho trên từng dòng; gói Pro vẫn chọn kho trên dòng. Chi nhánh chỉ có một kho thì phiếu mới điền sẵn kho đó. Phiếu mua tích Nhận kèm hoá đơn, phiếu bán tích Lập kèm hoá đơn thì Mẫu số, Ký hiệu, Số, Ngày hoá đơn thành một cột riêng cạnh Ngày chứng từ, Số phiếu, có dấu bắt buộc; phiếu bán bỏ tab Hoá đơn.
- T82: Gói Free: khung chi tiết dưới mọi danh sách chứng từ không còn tab Ghi sổ.
- T27: Danh sách thu chi 2.1.1: khung chi tiết dưới bảng hiện đúng dòng của phiếu như khi mở form; phiếu thu, chi có thêm cột Lý do thu, Lý do chi.
- T81: Panel bên phải mở mượt hơn (panel danh mục từ 331ms còn khoảng 60ms). Khối thẻ trắng trên nền nhạt, ô nhập cao 36px, công tắc thay ô tích. Tuỳ chỉnh báo cáo hai cột, mục dọc bên trái. Tuỳ chỉnh giao diện phiếu thành panel bên phải. Ô chọn có ô tìm khi trên 8 lựa chọn.
- T79: Đồng bộ bán hàng từ POS và Tải hoá đơn đầu vào từ iPOS Invoice mở hộp chọn khoảng ngày, kho hoặc đơn vị (có tìm), món bán, đồng bộ lại.
- T76: Danh mục Hệ thống tài khoản dạng cây theo TT133, TT99; panel tài khoản đủ trường.
- T70: Mọi panel bên phải rộng hơn, lưới 3 cột, đủ trường theo từng danh mục.
- Sidebar rộng hơn cho vừa logo gói Standard, nút Tìm kiếm (Ctrl K) nằm đầu sidebar. Bảng danh sách hiện màu khi rê chuột ở mọi cột, dòng tổng có viền dưới. Thanh công cụ báo cáo đứng yên khi đổi báo cáo, nút Tờ in / Khổ có pill trượt.

## 09/10/2026

- T78: Đầu mọi phiếu không còn ô Diễn giải, Ghi chú thay chỗ và tự ghi vào diễn giải, nằm cùng hàng Địa chỉ. Phiếu mua, bán chọn Tiền mặt ngay thì chọn quỹ tiền mặt, Chuyển khoản ngay thì chọn quỹ ngân hàng. Phiếu thu, chi ngân hàng ghi Quỹ ngân hàng.
- T77: Đầu phiếu thu chi, chuyển quỹ không còn ô Diễn giải. Phiếu thu chi: Địa chỉ ở cột giữa dưới Lý do, Ghi chú kéo dài qua hai cột; thu, chi ngân hàng ghi Quỹ tiền thay Tài khoản ngân hàng. Chuyển quỹ: Từ quỹ, Đến quỹ một hàng; Người thực hiện, Ghi chú một hàng.
- T74: Bảng danh sách chứng từ theo kiểu iPOS Inventory: cột cố định trái, phải đứng yên khi kéo ngang, đường kẻ liền nét; dòng cao 42px, kẻ dọc mảnh. Bấm số chứng từ (chữ xanh) để mở phiếu, không còn mở bằng đúp chuột. Cột ngày hiện cả giờ.
- T72: Màn xem báo cáo có nút Xem báo cáo: đổi kỳ, bộ lọc xong bấm Xem mới cập nhật số. Độ rộng cột và cỡ chữ chia theo khổ A4 dọc, ngang, giống nhau trên màn hình, bản in và file Excel.
- T71: Tờ báo cáo theo kiểu Ledger Studio: tên đơn vị, mẫu số, tiêu đề chữ hoa đậm, kỳ báo cáo màu nhấn, tiêu đề cột chữ hoa nền nhạt, dòng cộng có nền, ô ký và số trang.
- T75: Nút Tờ in / Bảng và Khổ Dọc / Ngang lên thanh công cụ báo cáo, cạnh Tuỳ chỉnh. Bộ lọc báo cáo chỉ còn các cột lấy từ danh mục (tài khoản, chi nhánh, quỹ, đối tượng, hàng hoá…). Tờ giấy có bóng rõ.
- T59: Thiết kế mẫu in: thanh tab bên phải một hàng, ô tìm mẫu in bên trái, xem trước vừa khung.
- T66: Màn xem báo cáo có cột Bộ lọc bên trái, thu gọn được. Mọi báo cáo lọc được theo các cột đang hiện: cột chữ chọn nhiều giá trị, cột số lọc từ – đến; dòng tổng tính lại theo bộ lọc. Báo cáo tài chính và tờ khai giữ nguyên.
- T67: Bảng danh sách chứng từ giữ hàng tiêu đề và hàng lọc liền một khối khi cuộn, không còn nhảy hay hở khe ở máy đặt tỉ lệ màn hình 125%, 150%.
- T58: Màn Tất cả báo cáo thành danh sách gọn hai cột theo nhóm, mỗi báo cáo một dòng có mã và mẫu số. Biểu tượng theo loại sổ, bảng kê, báo cáo. Có mục Ghim và Mở gần đây. Bỏ thanh tab chỉ có một tab.
- T69: Mọi phiếu có ô Ghi chú. Phiếu đã lưu mở lại giữ đủ người giao, địa chỉ, mã số thuế, hạn và hình thức thanh toán, thông tin hoá đơn.
- T68: Phiếu mua hàng tích Nhận kèm hoá đơn thì thông tin hoá đơn ở cột phải, dưới số phiếu. Cột Số lô, Hạn dùng chỉ có ở gói Pro.
- T57: Màn xem báo cáo gọn hơn: tên báo cáo không còn lặp hai lần, khung báo cáo kéo tới đáy màn hình. Nút Tuỳ chỉnh, Xuất, In có chữ. Thanh dưới có nút Tờ in / Bảng dữ liệu để xem số liệu dạng lưới, cuộn nhanh khi nhiều dòng.
- T65: Form chứng từ: ô lấy từ danh mục (nhà cung cấp, khách hàng, nhân viên, lý do, quỹ, hàng hoá, kho, khoản mục, công việc) có ô tìm; chưa có thì bấm Thêm mới ngay tại form.
- T64: Phiếu Mua hàng có nguồn Thủ công hoặc Excel; bỏ Tải từ iPOS Inventory.
- T63: Mua hàng có báo cáo Tổng hợp mua hàng, Chi tiết mua hàng, Tổng hợp nhập, Chi tiết nhập ở mọi gói; sơ đồ Mua hàng có mũi tên về Sổ sách, báo cáo. Sổ ngân hàng gói Free ghi Thu, Chi, Tồn.
- T62: Phiếu mua hàng tích Nhận kèm hoá đơn thì thông tin hoá đơn ở đầu phiếu. Gói Free không còn tab Ghi sổ.
- T61: Đầu form mọi phiếu như Thu chi: tiêu đề là tên phiếu, giữa ghi Thêm mới, Đang chỉnh sửa hoặc Chi tiết phiếu.
- T56: Hộp in chứng từ chia 2 cột: bên trái chọn mẫu, xem đơn vị và người ký; bên phải xem trước tờ in. Bảng danh sách chứng từ giữ nguyên tiêu đề và hàng lọc khi cuộn, chữ không còn trồi lên ô lọc. Nút In trên Tờ khai GTGT mở hộp in.
- T55: Màn xem báo cáo gọn: tên báo cáo, ngày, lọc, in, xuất cùng một hàng trên cùng; báo cáo kéo tới đáy màn hình. Báo cáo hiện thành một tờ liền, không chia trang khi xem; in vẫn chia trang A4.
- T54: Sổ quỹ tiền mặt, Sổ ngân hàng lọc theo quỹ tiền, số tồn tính lại theo quỹ; Sổ công nợ lọc theo đối tượng. Sổ ngân hàng có cột Quỹ tiền, xem tất cả quỹ mặc định khổ ngang. Gói Free không còn Sổ chi tiết tiền và Sổ công nợ ở Thu chi.
- T53: Thanh bên trái có đường kẻ giữa Danh mục và Hệ thống.
- T52: Thanh bên trái sắp lại: Thu chi (trước là Tiền), Kê khai thuế (trước là Thuế) dưới Chi phí phân bổ (trước là Công cụ dụng cụ), Danh mục xuống ngay trên Hệ thống. Bán hàng có tab Xuất bán POS chỉ tải từ FABi, không lập tay; từ gói Plus có tab Bán hàng lập tay. Gói Free: Bán hàng chỉ Xuất bán POS, Kho chỉ Kiểm kê và Xuất nhập tồn, có Mua hàng và Sổ công nợ nhà cung cấp. Gói Free không còn Tổng hợp (Kết quả kinh doanh xem ở Báo cáo), form không có Đính kèm.
- T51: Form phiếu thu chi có ô Quỹ tiền mặt hoặc Tài khoản ngân hàng ở đầu phiếu; Ghi chú cạnh Địa chỉ. Lưu phiếu mới thì ở lại xem phiếu. Tab Lịch sử có ở gói Free, ghi thêm mới, sửa (ô nào đổi), xoá; Nhật ký thao tác hiện cả phiếu đã xoá.
- T50: Tối ưu bộ khung 1 trang nhìn theo LedgerStudio: danh sách chứng từ và báo cáo chuẩn 100vh không bị thanh cuộn ngoài. Danh sách chứng từ tích hợp Virtual Scrolling cuộn mượt cho dữ liệu lớn, chống giật rung cột khi cuộn, thêm thanh gom nhóm đa cấp (GroupZone) xem tổng hợp nhanh theo loại phiếu, ngày, đối tượng. Màn báo cáo tối ưu hiệu năng cuộn bảng lớn với content-visibility.
- T47: Phân hệ Báo cáo mới dưới Tổng hợp, gom 45 sổ, báo cáo chia theo phân hệ, có ô đổi nhanh sang báo cáo cùng phân hệ. Báo cáo hiện như tờ A4 thật: tự chia trang, lặp tiêu đề cột, khổ dọc hoặc ngang, phóng to thu nhỏ, xem liên tục hoặc từng trang, in đúng như đang xem. Đầu trang ghi Mẫu số và căn cứ theo thông tư đang dùng, sổ có dòng cộng chuyển trang và "Sổ này có N trang". Xuất Excel giữ khung mẫu, CSV, PDF, HTML, XML. Cấu hình kế toán chọn được chế độ (TT133 hoặc TT99 với gói Plus, Pro); danh mục tài khoản, mẫu báo cáo, mẫu in đổi theo. Chứng từ in được theo mẫu (phiếu thu 01-TT, phiếu nhập kho 01-VT…), in hàng loạt, 2 liên. Tiện ích Thiết kế mẫu in sửa cỡ chữ, tên cột, người ký, ẩn hiện, thứ tự, độ rộng cột. Báo cáo có bộ lọc riêng và khung Tuỳ chỉnh cột, gom nhóm, người ký. Thêm 10 sổ còn thiếu theo thông tư.
- T49: Form phiếu thu chi gọn hơn: tiêu đề chỉ tên loại phiếu, giữa đầu form ghi Thêm mới, Đang chỉnh sửa hoặc Chi tiết phiếu kèm số. Đối tượng chọn từ danh mục và chảy xuống từng dòng. Lý do đứng trên Diễn giải, có dòng Ghi chú; chọn lý do thì diễn giải, ghi chú, lý do từng dòng theo. Người giao dịch thay hai ô cũ. Ngày chứng từ có lịch. Gói Free có Tháng hạch toán lãi lỗ. Tổng tiền nằm cố định ở đáy form, thẳng cột Thành tiền; bỏ tab Hạch toán. Mọi phiếu: Tiện ích có Sao chép và Tuỳ chỉnh giao diện phiếu (ẩn hiện cột); phiếu vừa lưu hoặc vừa sửa hiện ngay ở danh sách.
- T48: Danh sách chứng từ mọi phân hệ: gói Free bỏ chip trạng thái, luôn hiện tất cả phiếu. Dòng tổng dưới bảng thành Tổng trang; Tổng cộng mọi trang nằm trên hàng phân trang, số thẳng cột tiền. Tổng tiền là cột cuối, bỏ cột Chức năng (đúp chuột để xem phiếu). Khung chi tiết đóng sẵn, bấm Mở chi tiết mới hiện. Xoá phiếu (Hàng loạt và trong form) luôn hỏi lại; gói Free xoá được mọi phiếu, phiếu thuộc kỳ đã khoá sổ không xoá được.
- T25: Sổ quỹ, Sổ ngân hàng, Sổ công nợ theo chi nhánh chọn trên thanh trên; chọn Tất cả chi nhánh thì gộp số các chi nhánh. Bỏ ô Chi nhánh trên thanh lọc màn báo cáo.
- T46: Date Picker 1 tháng theo theme hệ thống cho ô lọc ngày và hộp phễu nâng cao. Thiết kế lại hộp Tuỳ chỉnh cột hiển thị & Đóng băng theo mẫu mới (công tắc switch, nút đóng băng trái/phải, icon minh hoạ). Chiều cao mỗi dòng bảng chứng từ cố định chuẩn 36px khi danh sách ít dòng. Bật/tắt cột tài khoản trong chứng từ dạng pill sáng rõ nét. Khối chân sơ đồ quy trình dạng lưới 3 nhóm trực quan cân đối.
- T45: Rê chuột vào phân hệ trên sidebar hiện bảng flyout tooltip 2 cột (Nghiệp vụ và Tiện ích). Thêm nút thu gọn và mở màn hình chi tiết chứng từ ở các màn hình danh sách chứng từ để mở rộng tối đa vùng xem danh sách. Xử lý triệt để khoảng hở giữa hàng tiêu đề và hàng lọc cột, khoảng hở dòng tổng cộng và chân phân trang liền mạch.
- T44: Màn hình máy tính xách tay 14 inch (hoặc dưới 1920px) tự động thu nhỏ 90% hiển thị trọn vẹn thoải mái. Chuyển nút tìm kiếm Ctrl K từ sidebar lên thanh trên cạnh ô Chi nhánh, bỏ nút Thêm nhanh ở sidebar. Badge phiên bản Pro đổi sang màu vàng đồng dạng viên thuốc bo tròn theo mẫu iPOS Inventory. Hàng lọc từng cột dưới tiêu đề cho phép bấm vào ô để gõ tìm kiếm trực tiếp cho mọi cột. Xử lý triệt để khoảng hở giữa hàng tiêu đề và hàng lọc khi cuộn bảng.
- T43: Gói đổi tên thành Free, Standard, Plus, Pro. Sidebar và nút cam đổi màu theo logo. Màn không còn trống bên phải. Danh sách chứng từ gọn một hàng, có nút Hàng loạt chỉ hiện thao tác hợp với phiếu đã chọn, bỏ cột Trạng thái và dòng tiêu đề, dòng tổng luôn thấy. Mua hàng có thêm dữ liệu mẫu.

## 08/10/2026

- T42: Màn nhỏ dưới 1700px thu nhỏ toàn bộ giao diện cho bớt chật. Bỏ dòng đường dẫn trên tiêu đề. Nút thêm ghi "Thêm mới", kèm nút xổ gom tải dữ liệu, Excel và thao tác hàng loạt. Dòng tổng dính đáy bảng, phân trang gọn. Hàng lọc cột mở khung lọc theo kiểu chữ, số, ngày, phân loại.
- T41: Danh sách chứng từ và màn Bán hàng có chip trạng thái kèm số phiếu, ô lọc Thời gian, Tìm kiếm, Đối tượng với nút Lọc, khung Bộ lọc nâng cao chọn được ô đưa ra ngoài. Hộp Tuỳ chỉnh cột kéo đổi thứ tự được. Cột có kẻ dọc, kéo giãn được độ rộng. Tick nhiều phiếu thì dùng nút Thao tác hàng loạt để ghi sổ, in, xuất Excel, xoá.
- T40: Mỗi danh mục có biểu tượng riêng, hiện ở menu Khác, ô tìm Ctrl K, hàng Danh mục dưới sơ đồ và sơ đồ Khởi tạo danh mục.
- T39: Danh sách chứng từ ở mọi phân hệ hiện được nhiều phiếu hơn: bỏ chia đôi 50/50, khung chi tiết bên dưới gọn lại. Chọn kỳ đưa lên đầu trang, cạnh nút Excel (nhập, xuất) và nút Tuỳ chỉnh giao diện; bỏ thanh lọc phía dưới và nút In. Bảng có cột STT và hàng lọc từng cột, mỗi ô có phễu chọn điều kiện theo kiểu dữ liệu. Dưới logo hiện gói đang dùng; tiêu đề các màn bỏ dòng mã, giai đoạn, nhãn gói.
- T25: Loại phiếu thu chi đổi tên thành Thu tiền mặt, Chi tiền mặt, Thu ngân hàng, Chi ngân hàng; Chuyển quỹ xuống cuối. Thêm nhanh có đủ 5 loại.
- T38: Sơ đồ Quy trình phân hệ Tiền gọn hơn. Mỗi làn một hàng thấp có màu riêng, nút nghiệp vụ nằm ngang, đường nối liền nét gom về khối Sổ sách, báo cáo.
- T37: Biểu tượng đổi theo iFaster. Sidebar dùng biểu tượng khối đặc, mục thường màu xám, mục đang chọn màu trắng. Biểu tượng đồ vật trong màn cũng thành khối đặc, các nút mũi tên, lọc, tải lại vẫn nét mảnh.
- T36: Gói Free chỉ hiện tính năng có trong gói, ẩn hẳn phân hệ, tab, báo cáo, ô sơ đồ của gói khác. Thanh trên hiện đủ tên công ty kèm nhãn Công ty, ô chi nhánh rộng hơn có nhãn Chi nhánh, nút Trải nghiệm gói màu cam nổi bật. Bỏ chọn vai trò: đăng nhập tài khoản nào thì vào đúng vai trò của tài khoản đó. Sơ đồ Quy trình tiền bỏ khung Báo cáo bị trùng, khối cuối thành Sổ sách, báo cáo.
- T32: Thanh trên có ô chọn chi nhánh làm việc, bỏ ô kỳ và trạng thái đồng bộ FABi. Ô tìm kiếm (Ctrl K) chuyển lên đầu sidebar. Thêm Danh mục chi nhánh. Danh sách chứng từ lọc theo chi nhánh đang chọn; chứng từ mới lập theo chi nhánh đó và không sửa được trên form.
- T25: Phiếu thu, chi có ô Lý do thu, Lý do chi ở đầu phiếu. Gói Free bỏ cột Khoản mục, Công việc ở dòng phiếu tiền. Loại phiếu Nộp tiền vào ngân hàng đổi thành Chuyển quỹ, chọn Từ quỹ, Đến quỹ. Sơ đồ Quy trình phân hệ Tiền vẽ lại: năm làn Thu tiền, Chi tiền, Chuyển quỹ, Đối chiếu công nợ, Phân bổ chi phí chuỗi cùng đổ về Sổ sách quỹ, gọn một trang. Gói Free mở Danh mục quỹ tiền và Sổ ngân hàng.
- T34: Thanh lọc mới trên mọi màn danh mục, danh sách, báo cáo: ô tìm, ô khoảng ngày, nút phễu mở khung Bộ lọc, nút tải lại. Ô khoảng ngày có lịch 2 tháng, chọn theo ngày, tháng, quý, có nút chọn nhanh Hôm nay, Tuần này, Tháng trước. Danh sách chứng từ mở mặc định ở tháng này.
- T29: Màn Bán hàng 3.1.1 chia đôi như Hoá đơn bán hàng: danh sách chứng từ ở trên có phân trang, chi tiết chứng từ đang chọn ở dưới, đúp chuột mở form.
- T28: Ô chọn trong form chứng từ cùng một kiểu, cao bằng ô gõ, ô bị khoá có nền xám. Ba cột thông tin chung thẳng hàng. Màn đăng nhập bỏ sơ đồ kết nối.
- T26: Giao diện đổi theo ngôn ngữ thiết kế iFaster: màu xanh mới, sidebar xám đen, mục đang chọn nổi khối xanh, đầu bảng nền xanh nhạt, thẻ trắng không viền. Logo đổi sang Accounting Powered by iPOS.vn.
- T25: Bấm Trước, Sau trong form chứng từ không còn chớp màn.
- T24: Bố cục danh sách chứng từ chia đôi 50/50 trên dưới cố định 1 trang không cần cuộn, chọn dòng ở trên đổi ngay chi tiết ở dưới; bỏ cụm thẻ stat để khu vực bảng chứng từ cao hơn. Sửa lỗi dính mép card thông tin chung trong chi tiết phiếu, chuẩn hoá cụm nút Trước - Sau cân đối, và bấm Esc từ duyệt phiếu đóng ngay về màn hình trước.
- T21: Sửa danh sách chứng từ bị vỡ bố cục, cột đầu phình to và các dòng trống.
- T22: Danh sách chứng từ có 3 thẻ tổng hợp trên đầu, phân trang 20, 50, 100 dòng, nút Cột để ẩn hiện cột. Ô chữ trong danh sách và danh mục giữ một dòng, rê chuột xem đủ.
- T23: Danh mục đối tượng, hàng hoá, kho có cột Chức năng để lập nhanh hoá đơn, phiếu thu, phiếu mua, xem công nợ, tồn kho. Số dư ban đầu mở bằng 4 thẻ theo loại số dư.

## 07/10/2026

- T17, T18: Dòng phiếu thu chi có Đối tượng, Khoản mục, Công việc; phiếu mua có Số lô, Hạn dùng. Danh mục kho và đối tượng có tài khoản mặc định, đối tượng có điều khoản thanh toán. Bút toán tự động hiện từng dòng định khoản. Số dư ban đầu có chi tiết công nợ và tồn kho.
- T15: Form chứng từ và danh sách chứng từ theo bố cục AMIS. Form mở ở chế độ xem, bấm Sửa để gõ trực tiếp trên bảng, có phím tắt Ctrl+S và Ctrl+E. Nhóm mua và bán có chọn thanh toán ngay, tự đổi tài khoản 1111 hoặc 1121; thêm tab Hoá đơn. Danh sách có lọc kỳ nhanh, cột Ngày và Số chứng từ đứng yên, cột chức năng đứng yên bên phải, thao tác hàng loạt và khung chi tiết bên dưới.
- Menu thả xuống làm lại cho cả app: đơn vị kế toán, Xem thử gói và vai trò, tài khoản, Thêm nhanh chia theo phân hệ, Khác của thanh tab, Tiện ích ở Quy trình, chọn loại phiếu. 22 ô chọn gốc của trình duyệt đổi sang ô chọn mới, dùng được phím mũi tên, Enter, Esc.
- Sửa lỗi mở Xem thử rồi không bấm được gói.
- Biểu tượng Hệ thống đổi sang bánh răng.
- Bản đầu tiên lên https://iaccdemo.pages.dev.
- Logo thật của IACC Cloud thay dấu vẽ bằng CSS, kể cả favicon.
- Bố cục kiểu AMIS: sidebar phân hệ lớn, thanh tab ngang có "Khác", màn Quy trình có sơ đồ bấm mở thẳng form chứng từ, tab Báo cáo, form chứng từ toàn màn hình.
- Khung đầu tiên: 13 phân hệ, 120 tính năng theo Excel, 4 gói Free, Starter, Medium, Advance, dữ liệu giả công ty Phố Mây.
