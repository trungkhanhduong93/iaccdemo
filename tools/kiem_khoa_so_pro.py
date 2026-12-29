"""Kiểm màn Khoá sổ gói Pro (T478): 4 cách khoá, mở khoá, hàng loạt, phân quyền, chặn lưu phiếu, điện thoại, gói khác không đổi.
Cần `npm run dev` đang chạy. In "Không có lỗi." khi đạt hết."""
import json, os, sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
URL = os.environ.get('KIEM_TRA_URL', 'http://localhost:5180/')
PHAN = sys.argv[1] if len(sys.argv) > 1 else ''   # man, quyen, phieu, dt: chạy một phần; bỏ trống là chạy hết
loi, dem = [], 0


def dat(dk, ten):
    global dem
    dem += 1
    if not dk:
        loi.append(ten)


def phien(goi, role='ktt', **them):
    return json.dumps(dict(loggedIn=True, ten='Trần Thu Hà', email='thuha@phomay.vn', role=role, donVi='pm', goi=goi, goiBan=2, mauBan=2,
                           ttDv=dict(pm=dict(ten='Công ty TNHH Ẩm thực Phố Mây', mst='0319990001', loai='dn')), khoiTao=True, thuGon=False, **them))


with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    ngu_canh = {}

    def mo(goi, role='ktt', path='/app/he-thong/khoa-so', rong=1440, cao=900, cho='.ks-bang', **them):
        # Mỗi khổ màn một ngữ cảnh dùng chung để giữ bộ nhớ đệm, khỏi tải lại toàn bộ file của Vite mỗi ca
        if rong not in ngu_canh:
            ngu_canh[rong] = b.new_context(viewport=dict(width=rong, height=cao), has_touch=rong < 700, is_mobile=rong < 700)
        for cu in ngu_canh[rong].pages:
            cu.close()
        pg = ngu_canh[rong].new_page()
        pg.set_default_timeout(15000)
        pg.on('pageerror', lambda e: loi.append(f'{goi} {path}: {e}'))
        pg.on('console', lambda m: loi.append(f'{goi} {path}: console {m.text[:160]}') if m.type == 'error' else None)
        pg.goto(URL + '#/dang-nhap')
        pg.wait_for_selector('.auth-box')
        pg.evaluate('([a]) => { localStorage.clear(); localStorage.setItem("iacc-cloud-session", a) }', [phien(goi, role, **them)])
        pg.goto(f'{URL}?goi={goi}&r={role}#{path}')
        pg.wait_for_selector(cho)
        return pg

    def dong(pg, thang):
        return pg.locator('.ks-bang tbody tr', has=pg.get_by_text(f'Tháng {thang}', exact=True)).inner_text()

    def nut(pg, thang, ten):
        pg.locator('.ks-bang tbody tr', has=pg.get_by_text(f'Tháng {thang}', exact=True)).get_by_role('button', name=ten).click()

    def chon(pg, nhan, gt):
        pg.locator(f'.ks-thanh-loc [aria-label="{nhan}"]').click()
        pg.get_by_role('option', name=gt, exact=True).first.click()

    def doi_cach(pg, *ten):
        pg.get_by_role('button', name='Đổi cách khoá').click()
        for t in ten:
            pg.locator('.ks-cach label', has_text=t).first.click()
        pg.get_by_role('button', name='Lưu', exact=True).click()

    if PHAN in ('', 'man'):
        # 1. Theo cửa hàng: khoá một cửa hàng, cửa hàng khác không đổi
        pg = mo('PR')
        dat('theo cửa hàng' in pg.locator('.ks-ten-cach').inner_text(), 'mặc định khoá theo cửa hàng')
        dat(pg.locator('.ks-thanh-loc [aria-label="Phân hệ"]').count() == 0, 'theo cửa hàng không có ô Phân hệ')
        dat('Chưa khoá' in dong(pg, 9) and 'Đã khoá' in dong(pg, 8), 'trạng thái đầu tháng 9 mở, 8 khoá')
        nut(pg, 9, 'Khoá sổ')
        dat('Khoá sổ tháng 9/2026' in pg.locator('.tb').first.inner_text(), 'hộp khoá có tiêu đề')
        pg.get_by_role('button', name='Khoá sổ tháng 9').click()
        dat('Đã khoá' in dong(pg, 9) and 'Trần Thu Hà' in dong(pg, 9), 'khoá tháng 9 xong có tên người khoá')
        chon(pg, 'Cửa hàng', 'Phố Mây Nguyễn Trãi')
        dat('Chưa khoá' in dong(pg, 9), 'cửa hàng khác không khoá theo')

        # 2. Theo phân hệ, toàn bộ MST: giữ mốc cũ, Tổng hợp chờ
        doi_cach(pg, 'Theo phân hệ')
        dat('theo phân hệ, toàn bộ MST' in pg.locator('.ks-ten-cach').inner_text(), 'đổi sang phân hệ toàn MST')
        dat('Khoá một phần' in dong(pg, 9) and 'Đã khoá' in dong(pg, 8), 'đổi cách giữ tháng đã khoá')
        dat(pg.locator('.ks-thanh-loc [aria-label="Cửa hàng"]').count() == 0, 'toàn MST không có ô Cửa hàng')
        chon(pg, 'Phân hệ', 'Tổng hợp')
        dat('Chờ 5 phân hệ' in dong(pg, 9), 'Tổng hợp chờ 5 phân hệ')
        chon(pg, 'Phân hệ', 'Kho')
        nut(pg, 9, 'Khoá sổ')
        dat('phân hệ Kho' in pg.locator('.tb').first.inner_text(), 'hộp khoá nêu phân hệ Kho')
        pg.get_by_role('button', name='Khoá sổ tháng 9').click()
        chon(pg, 'Phân hệ', 'Tất cả phân hệ')
        dat('Đã khoá 1/6 phân hệ' in dong(pg, 9), 'đếm 1/6 phân hệ')

        # 3. Hàng loạt: đủ 6 phân hệ khoá được; bỏ một phân hệ thì Tổng hợp bị chặn
        pg.get_by_role('button', name='Khoá sổ hàng loạt').click()
        pg.get_by_role('button', name='Khoá 6 phân hệ').click()
        dat('Đã khoá' in dong(pg, 9) and '/6' not in dong(pg, 9), 'hàng loạt khoá đủ phân hệ')

        # 4. Mở Kho kéo Tổng hợp, bắt buộc lý do
        chon(pg, 'Phân hệ', 'Kho')
        nut(pg, 9, 'Mở khoá')
        pg.get_by_role('button', name='Mở khoá tháng 9').click()
        dat(pg.locator('#ks-ly-do-mo').count() == 1, 'thiếu lý do thì hộp còn mở')
        dat('Tổng hợp' in pg.locator('.tb').first.inner_text(), 'hộp mở nêu Tổng hợp mở theo')
        pg.fill('#ks-ly-do-mo', 'Bổ sung phiếu nhập')
        pg.get_by_role('button', name='Mở khoá tháng 9').click()
        dat('Chưa khoá' in dong(pg, 9), 'Kho tháng 9 mở lại')
        chon(pg, 'Phân hệ', 'Tổng hợp')
        dat('Chờ 1 phân hệ' in dong(pg, 9), 'Tổng hợp mở theo, chờ Kho')
        chon(pg, 'Phân hệ', 'Tiền')
        dat('Đã khoá' in dong(pg, 9), 'Tiền vẫn khoá')
        pg.locator('[data-hd=lichSu]').click()
        ls = pg.locator('.ks-ls-pro').inner_text()
        dat('Bổ sung phiếu nhập' in ls and 'Đổi cách khoá' in ls and 'Toàn bộ MST' in ls, 'lịch sử đủ mở khoá, đổi cách')
        pg.get_by_role('button', name='Đóng', exact=True).last.click()

        # 5. Tải lại trang giữ mốc; phiếu tháng 9 lưu bị chặn khi Tiền đã khoá
        pg.reload()
        pg.wait_for_selector('.ks-bang')
        dat('theo phân hệ' in pg.locator('.ks-ten-cach').inner_text(), 'tải lại giữ cách khoá')
        chon(pg, 'Phân hệ', 'Tiền')
        dat('Đã khoá' in dong(pg, 9), 'tải lại giữ mốc khoá')

        # 6. Theo phân hệ từng cửa hàng, rồi theo MST
        doi_cach(pg, 'Theo phân hệ', 'Theo từng cửa hàng')
        dat(pg.locator('.ks-thanh-loc [aria-label="Cửa hàng"]').count() == 1 and pg.locator('.ks-thanh-loc [aria-label="Phân hệ"]').count() == 1, 'phân hệ từng cửa hàng có đủ hai ô')
        doi_cach(pg, 'Theo MST')
        dat(pg.locator('.ks-thanh-loc [aria-label="Cửa hàng"]').count() == 0 and pg.locator('.ks-thanh-loc [aria-label="Phân hệ"]').count() == 0, 'theo MST không có ô Cửa hàng, Phân hệ')
        dat('Khoá một phần' in dong(pg, 9), 'theo MST tháng khoá dở hiện Khoá một phần')

    if PHAN in ('', 'quyen'):
        # 7. Quyền: kế toán viên chỉ xem; tắt Xem thì mất menu, vào thẳng thì báo
        pv = mo('PR', 'ktv')
        dat(pv.locator('.ks-bang').get_by_role('button', name='Khoá sổ').count() == 0 and pv.get_by_role('button', name='Khoá sổ hàng loạt').count() == 0 and pv.get_by_role('button', name='Đổi cách khoá').count() == 0, 'chỉ xem không có nút khoá')
        pv = mo('PR', 'ktv', cho='text=không được xem màn Khoá sổ', quyenKhoaSo={'Kế toán viên': dict(xem=False, lam=False)})
        dat(pv.locator('a[href$="/he-thong/khoa-so"]').count() == 0, 'không được xem thì ẩn khỏi menu')
        pv = mo('PR', path='/app/he-thong/phan-quyen', cho='.pq-thanh')
        pv.get_by_role('button', name='Lưu', exact=True).click()
        dat(pv.evaluate('JSON.parse(localStorage.getItem("iacc-cloud-session")).quyenKhoaSo?.["Kế toán viên"]') == dict(xem=True, lam=False), 'lưu quyền giữ xem, không thực hiện')

        # 8. Đường dẫn cũ, gói khác
        mo('PR', path='/app/tong-hop/10-1-6')
        for g in ('S', 'PL'):
            pk = mo(g)
            dat(pk.locator('.ks-ten-cach').count() == 0 and pk.get_by_role('button', name='Đổi cách khoá').count() == 0, f'gói {g} giữ màn cũ')

    if PHAN in ('', 'phieu'):
        # 9. Lập phiếu chi ngày 15/08/2026 (tháng 8 đã khoá): gói Pro chặn lưu, gói Plus không; tháng mở thì Pro không chặn
        for goi, ngay, chan in (('PR', '15/08/2026', True), ('PR', '07/10/2026', False), ('PL', '15/08/2026', False)):
            pc = mo(goi, path='/app/tien/2-1-1/moi?loai=chi', cho='text=Chọn cửa hàng lập chứng từ')
            pc.get_by_text('Phố Mây Lê Lợi', exact=True).last.click()
            o = pc.locator('.ct-ngay-nut').first.locator('xpath=..').locator('input')
            o.fill(ngay)
            o.press('Tab')
            dat(o.input_value() == ngay, f'gói {goi} nhập được ngày {ngay}')
            pc.locator('button.xp-btn-sua').click()
            pc.wait_for_timeout(600)
            dat((pc.get_by_text('Không lưu được phiếu').count() > 0) == chan, f'gói {goi} phiếu ngày {ngay} ' + ('bị chặn' if chan else 'không bị chặn'))

        # 9b. Thanh toán ngay trên phiếu mua còn nợ: ngày thuộc tháng Tiền đã khoá thì không lập phiếu chi
        pc = mo('PR', path='/app/mua-hang/4-1-1', cho='text=Chưa thanh toán')
        pc.locator('tbody tr', has_text='Chưa thanh toán').first.locator('button').first.click()
        pc.get_by_role('button', name='Thanh toán ngay').first.click()
        hop = pc.locator('.ds-hop')
        o = hop.locator('.ct-ngay-nut').locator('xpath=..').locator('input')
        for ngay, chan in (('15/08/2026', True), ('07/10/2026', False)):
            o.fill(ngay)
            o.press('Tab')
            hop.locator('.btn.pri').click()
            pc.wait_for_timeout(400)
            dat((pc.get_by_text('Phân hệ Tiền đã khoá sổ tháng 8/2026').count() > 0 and hop.count() == 1) if chan else hop.count() == 0, f'thanh toán ngay {ngay} ' + ('bị chặn' if chan else 'lập được'))

    if PHAN in ('', 'dt'):
        # 10. Điện thoại
        m = mo('PR', rong=390, cao=844, cho='.m-ks-ds')
        dat('Khoá theo cửa hàng' in m.locator('.m-ks-dai').inner_text(), 'điện thoại hiện tên cách khoá')
        m.locator('.m-ks-dai').get_by_role('button', name='Đổi').click()
        m.locator('.ks-cach label', has_text='Theo phân hệ').first.click()
        m.get_by_role('button', name='Lưu', exact=True).click()
        dat('Tất cả phân hệ' in m.locator('.m-ks-loc-hang').inner_text(), 'điện thoại có ô phân hệ')
        m.locator('.m-ks-dong', has_text='Tháng 09/2026').get_by_role('button', name='Khoá sổ').click()
        m.get_by_role('button', name='Khoá sổ tháng 9').click()
        dat('Đã khoá' in m.locator('.m-ks-dong', has_text='Tháng 09/2026').inner_text(), 'điện thoại khoá tháng 9')
        m.locator('.m-ks-dong', has_text='Tháng 09/2026').get_by_role('button', name='Mở khoá').click()
        m.fill('#m-ks-ly-do', 'Thử')
        m.get_by_role('button', name='Mở khoá tháng 9').click()
        dat('Chưa khoá' in m.locator('.m-ks-dong', has_text='Tháng 09/2026').inner_text(), 'điện thoại mở tháng 9')
        m.get_by_role('button', name='Khoá sổ hàng loạt').click()
        m.locator('.m-ks-ch-muc', has_text='Thuế').click()
        dat('Tổng hợp khoá sau cùng' in m.locator('.m-ks-sheet').inner_text(), 'điện thoại báo Tổng hợp khoá sau cùng')
        dat(m.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'điện thoại không tràn ngang')

        # 11. Điện thoại lập phiếu chi ngày 15/08/2026: gói Pro chặn lưu, gói Plus không
        for goi, chan in (('PR', True), ('PL', False)):
            m = mo(goi, path='/app/tien/2-1-1/moi?loai=chi', rong=390, cao=844, cho='text=Phố Mây Lê Lợi')
            m.get_by_text('Phố Mây Lê Lợi', exact=True).last.click()
            m.get_by_text('Chọn lý do', exact=True).last.click()
            m.get_by_text('Chi phí khác', exact=True).last.click()
            m.locator('.m-lp-tien-inp').first.fill('100000')
            m.get_by_text('07/10/2026', exact=True).last.click()
            for _ in range(2):
                m.get_by_role('button', name='Tháng trước').last.click()
            m.locator('[aria-label="15/08/2026"]').click()
            m.get_by_role('button', name='Xong', exact=True).last.click()
            cv = m.get_by_text('Công việc Nợ', exact=True)
            if cv.count():
                cv.last.locator('xpath=..').get_by_text('Chọn', exact=True).click()
                m.get_by_text('Văn phòng').last.click()
            m.locator('.m-lp-nut-luu').click()
            m.wait_for_timeout(700)
            dat((m.get_by_text('Không lưu được phiếu').count() > 0) == chan, f'điện thoại gói {goi} phiếu tháng 8 ' + ('bị chặn' if chan else 'không bị chặn'))
            dat((m.locator('.m-lp-nut-luu').count() == 0) != chan, f'điện thoại gói {goi} ' + ('còn ở màn lập phiếu' if chan else 'lưu xong rời màn lập phiếu'))
    b.close()

print(f'{dem - len(loi)}/{dem} đạt' if loi else f'{dem} mục. Không có lỗi.')
for x in loi:
    print(' -', x)
sys.exit(1 if loi else 0)
