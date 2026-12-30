"""Kiểm công thức báo cáo gói Pro (T1058): quyền Thiết lập công thức báo cáo, sửa công thức làm đổi số BCTC, gói khác không có thẻ.
Cần `npm run dev` đang chạy. In "Không có lỗi." khi đạt hết."""
import json, os, re, sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
URL = os.environ.get('KIEM_TRA_URL', 'http://localhost:5180/')
PHAN = sys.argv[1] if len(sys.argv) > 1 else ''   # so, quyen: chạy một phần; bỏ trống là chạy hết
THE = '/app/he-thong/cau-hinh?tab=bc'
loi, dem = [], 0


def dat(dk, ten):
    global dem
    dem += 1
    if not dk:
        loi.append(ten)


def so(chu):
    chu = chu.strip()
    n = int(re.sub(r'\D', '', chu) or 0)
    return -n if chu.startswith(('(', '-')) else n


with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')

    def mo(goi, role, path, cho, xoa=True, rong=1440, **them):
        """Mở màn bằng phiên mới; xoa=False thì giữ công thức đã lưu, chỉ đổi phiên."""
        pg = mo.trang.get(rong)
        if not pg:
            pg = mo.trang[rong] = b.new_context(viewport=dict(width=rong, height=900), has_touch=rong < 700, is_mobile=rong < 700).new_page()
            pg.set_default_timeout(15000)
            pg.on('pageerror', lambda e: loi.append(f'lỗi trang: {e}'))
            pg.on('console', lambda m: loi.append(f'console {m.text[:160]}') if m.type == 'error' else None)
        ph = dict(loggedIn=True, ten='Trần Thu Hà', email='thuha@phomay.vn', role=role, donVi='pm', goi=goi, goiBan=2, mauBan=2, cheDo='TT99',
                  ttDv=dict(pm=dict(ten='Công ty TNHH Ẩm thực Phố Mây', mst='0319990001', loai='dn')), khoiTao=True, thuGon=False, **them)
        pg.goto(URL + '#/dang-nhap')
        pg.evaluate('([s, x]) => { if (x) localStorage.clear(); localStorage.setItem("iacc-cloud-session", s) }', [json.dumps(ph), xoa])
        pg.goto(f'{URL}?goi={goi}&r={role}&t={dem}#{path}')
        pg.wait_for_selector(cho)
        return pg
    mo.trang = {}

    def nut(pg, ten):
        return pg.get_by_role('button', name=ten, exact=True)

    def dong_b01(role='ktt'):
        pg = mo('PR', role, '/app/tong-hop/10-2-2', '.report table', xoa=False)
        for tr in pg.locator('.report table tbody tr').all():
            o = [x.strip() for x in tr.locator('td').all_inner_texts()]
            if '110' in o[:3]:
                return next(so(x) for x in o[o.index('110') + 1:] if re.search(r'\d{4,}|\d[.,]\d{3}', x))
        raise SystemExit('Không thấy dòng 110 trên B01')

    if PHAN in ('', 'so'):
        # 1. Kế toán trưởng: bỏ 1121 khỏi dòng 111 thì dòng 110 giảm đúng số dư 1121, khôi phục thì về số cũ
        pg = mo('PR', 'ktt', THE, '.ct-bc')
        truoc = dong_b01()
        pg = mo('PR', 'ktt', '/app/tong-hop/10-2-1', '.report table', xoa=False)
        du_1121 = [tr.locator('td').all_inner_texts() for tr in pg.locator('.report table tbody tr').all()]
        du_1121 = next(o for o in du_1121 if '1121' in [x.strip() for x in o[:2]])
        du = so(du_1121[-2])
        dat(du > 0, f'số dư cuối kỳ 1121 phải khác 0, đọc được {du_1121}')

        pg = mo('PR', 'ktt', THE, '.ct-bc', xoa=False)
        dat(pg.get_by_text('Chức vụ của bạn chỉ xem').count() == 0, 'Kế toán trưởng không thấy dòng chỉ xem')
        nut(pg, 'Sửa công thức').first.click()
        pg.locator('[data-dong-id]', has=pg.locator('input.ts1077-inp-ma[value="111"]')).locator('td').first.click()
        o_tk = pg.locator('.ltp-bang').get_by_label('Tài khoản', exact=True)
        cu = o_tk.first.input_value()
        dat('112' in [x.strip() for x in cu.split(',')], f'dòng 111 đang lấy tài khoản {cu}')
        # Số cuối kỳ cộng từ 4 khoản: dư Nợ, dư Có đầu năm, phát sinh Nợ, phát sinh Có luỹ kế; phải bỏ 1121 ở đủ 4 khoản
        for i in range(o_tk.count()):
            o_tk.nth(i).fill(', '.join('1122' if x.strip() == '112' else x.strip() for x in cu.split(',')))
            o_tk.nth(i).blur()
        nut(pg, 'Lưu').click()
        if nut(pg, 'Vẫn lưu').count():
            nut(pg, 'Vẫn lưu').click()
        pg.get_by_text('Đã lưu công thức báo cáo').wait_for()
        sau = dong_b01()
        dat(truoc - sau == du, f'dòng 110 giảm {truoc - sau}, số dư 1121 là {du}')

        # 2. Kế toán viên chưa được cấp quyền: xem được, không sửa được
        pg = mo('PR', 'ktv', THE, '.ct-bc', xoa=False)
        dat(pg.get_by_text('Chức vụ của bạn chỉ xem').count() == 1, 'Kế toán viên thấy dòng chỉ xem')
        dat(pg.get_by_role('button', name='+ Tạo báo cáo').count() == 0, 'Kế toán viên không có nút Tạo báo cáo')
        dat(nut(pg, 'Sửa công thức').count() == 0, 'Kế toán viên không có nút Sửa công thức')
        nut(pg, 'Xem công thức').first.click()
        pg.wait_for_selector('.ts1077-bang')
        for ten in ['Lưu', 'Khôi phục mẫu', 'Cấu hình cột', 'Thêm dòng chỉ tiêu', 'Xoá dòng', 'Khôi phục dòng theo mẫu', 'Thêm dòng', 'Chèn dòng']:
            dat(nut(pg, ten).count() == 0, f'chỉ xem vẫn còn nút {ten}')
        pg.locator('[data-dong-id]', has=pg.locator('input.ts1077-inp-ma[value="111"]')).locator('input.ts1077-inp-ma').click()
        dat(pg.locator('.ltp-dau h3').inner_text().startswith('111'), 'chỉ xem vẫn bấm chọn được dòng 111')
        mo_duoc = pg.locator('.ts1077-sua input:not([readonly]):not(:disabled), .ts1077-sua .sel:not(:disabled), .ts1077-kieu:not(:disabled)').count()
        dat(mo_duoc == 0, f'chỉ xem còn {mo_duoc} ô sửa được')
        nut(pg, 'Lịch sử').click()
        pg.wait_for_selector('.ct-pb-item')
        dat(nut(pg, 'Hoàn tác').count() + nut(pg, 'Khôi phục bản này').count() == 0, 'chỉ xem lịch sử không có Hoàn tác, Khôi phục')
        dat(dong_b01('ktv') == sau, 'Kế toán viên xem B01 vẫn theo công thức đã sửa')

        # 3. Cấp quyền cho Kế toán viên ở Chức vụ và phân quyền
        pg = mo('PR', 'ktt', '/app/he-thong/phan-quyen', '.pq-khung', xoa=False)
        pg.locator('.pq-chon-sel').click()
        pg.get_by_role('option', name=re.compile('^Kế toán tổng hợp')).click()
        o = pg.get_by_label('Thiết lập công thức báo cáo - Sửa')
        dat(not o.is_checked(), 'Kế toán viên mặc định chưa có quyền')
        o.click()
        nut(pg, 'Lưu').click()
        pg.get_by_text('Đã lưu quyền của Kế toán viên').wait_for()
        quyen = pg.evaluate('JSON.parse(localStorage.getItem("iacc-cloud-session")).quyenCongThuc')
        dat(quyen == {'Kế toán viên': True}, f'quyền lưu ra {quyen}')
        pg = mo('PR', 'ktv', THE, '.ct-bc', xoa=False, quyenCongThuc=quyen)
        nut(pg, 'Sửa công thức').first.click()
        nut(pg, 'Khôi phục mẫu').click()
        nut(pg, 'Lưu').click()
        if nut(pg, 'Vẫn lưu').count():
            nut(pg, 'Vẫn lưu').click()
        pg.get_by_text('Đã lưu công thức báo cáo').wait_for()
        dat(dong_b01() == truoc, 'khôi phục mẫu thì dòng 110 về số cũ')
        pg = mo('PR', 'ktt', THE, '.ct-bc', xoa=False, quyenCongThuc={'Kế toán trưởng': False})
        dat(nut(pg, 'Sửa công thức').count() == 0, 'bỏ quyền Kế toán trưởng thì chỉ xem')

    if PHAN in ('', 'quyen'):
        # 4. Điện thoại có cùng dòng quyền; gói Plus không có thẻ và không có dòng quyền
        pg = mo('PR', 'ktt', '/app/he-thong/phan-quyen', '.m-pq2-chan', rong=390)
        pg.locator('input[placeholder*="ìm"]').first.fill('Thiết lập công thức')
        pg.locator('.m-pq2-mod-nut', has_text='Kế toán tổng hợp').click()
        dat(pg.get_by_label('Thiết lập công thức báo cáo: Sửa').count() == 1, 'điện thoại có dòng quyền')
        pg.get_by_label('Thiết lập công thức báo cáo: Sửa').click()
        pg.locator('.m-pq2-chan button').last.click()
        pg.wait_for_timeout(300)
        quyen = pg.evaluate('JSON.parse(localStorage.getItem("iacc-cloud-session")).quyenCongThuc')
        dat(quyen == {'Kế toán viên': True}, f'điện thoại lưu quyền ra {quyen}')
        pg = mo('PL', 'ktt', THE, '.ht-trang')
        dat(pg.locator('.ct-bc').count() == 0, 'gói Plus không có thẻ công thức báo cáo')
        pg = mo('PL', 'ktt', '/app/he-thong/phan-quyen', '.pq-khung')
        pg.locator('.pq-chon-sel').click()
        pg.get_by_role('option', name=re.compile('^Kế toán tổng hợp')).click()
        dat(pg.get_by_label('Thiết lập công thức báo cáo - Sửa').count() == 0, 'gói Plus không có dòng quyền')
    b.close()

print(f'{dem} ca.')
print('\n'.join(['LỖI:'] + loi) if loi else 'Không có lỗi.')
sys.exit(bool(loi))
