"""Bộ kiểm tự động Đồng bộ IVT ở phân hệ Kho (T1211.1 – T1211.4), chạy song song 3 trình duyệt trên Chrome.
Cần `npm run dev` đang chạy ở cổng 5180. In `<N> ca. Không có lỗi.` và thoát mã 0 khi đạt hết."""
from concurrent.futures import ThreadPoolExecutor
import json
import os
import re
import sys
import time
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
URL = os.environ.get('KIEM_TRA_URL', 'http://localhost:5180/')
SX_TABS = ['Xuất sơ chế', 'Nhập sơ chế', 'Xuất sản xuất', 'Nhập sản phẩm']


def phien(goi, role='ktt'):
    return json.dumps(dict(
        loggedIn=True,
        ten='Trần Thu Hà',
        email='thuha@phomay.vn',
        role=role,
        donVi='pm',
        goi=goi,
        goiBan=2,
        mauBan=2,
        ttDv=dict(pm=dict(ten='Công ty TNHH Ẩm thực Phố Mây', mst='0319990001', loai='dn')),
        khoiTao=True,
        thuGon=False,
    ))


def tao_bo_dem():
    kq = []

    def dat(dk, ten, thuc=None, dung=None):
        kq.append((ten, bool(dk), thuc, dung))

    return kq, dat


def mo_moi(browser, goi, path, loi_cb, role='ktt', rong=1440, cao=900):
    ctx = browser.new_context(viewport=dict(width=rong, height=cao))
    ctx.add_init_script(f'if (!sessionStorage.getItem("_t1211_init")) {{ localStorage.clear(); localStorage.setItem("iacc-cloud-session", {json.dumps(phien(goi, role))}); sessionStorage.setItem("_t1211_init", "1"); }}')
    pg = ctx.new_page()
    pg.set_default_timeout(12000)
    pg.on('pageerror', lambda e: loi_cb(f'{goi} {path}: pageerror {e}'))
    pg.on('console', lambda m: loi_cb(f'{goi} {path}: console {m.text[:160]}') if m.type == 'error' else None)
    pg.goto(f'{URL}?goi={goi}&r={role}#{path}', timeout=60000)   # vite biên dịch lần đầu, 3 trình duyệt cùng tải thì lâu
    pg.wait_for_selector('.mtabs')
    return ctx, pg


def chon_ky(pg, tu_lui, tu_ngay, den_tien, den_ngay, den_cot=0):
    pg.locator('.hdb-ngay .kn-nut').click()
    pg.wait_for_selector('.kn-lich')
    for _ in range(tu_lui):
        pg.locator('.kn-nav-btn[title="Lùi 1 tháng"]').first.click()
    pg.locator('.kn-cot').first.locator('button.kn-o:not(.ngoai)').get_by_text(str(tu_ngay), exact=True).click()
    for _ in range(den_tien):
        pg.locator('.kn-nav-btn[title="Tiến 1 tháng"]').last.click()
    pg.locator('.kn-cot').nth(den_cot).locator('button.kn-o:not(.ngoai)').get_by_text(str(den_ngay), exact=True).click()
    pg.locator('button:has-text("Xác nhận")').click()


def toi_hash(pg, hash_path, cho_text=None):
    pg.evaluate('(h) => { window.location.hash = h }', hash_path)
    if cho_text:
        pg.wait_for_function('(t) => (document.querySelector("main")?.textContent || "").toLowerCase().includes(t.toLowerCase())', arg=cho_text)
    else:
        pg.wait_for_timeout(200)


def dem_the(pg):
    chips = pg.locator('[data-hd="hdbLoaiCt"] .chc-chips-gom .chc-chip:not(.chc-chip-so)').count()
    so_loc = pg.locator('[data-hd="hdbLoaiCt"] .chc-chips-gom .chc-chip-so')
    n_val = int(so_loc.inner_text().strip().lstrip('+')) if so_loc.count() > 0 else 0
    return chips, n_val, chips + n_val


def doc_tabs_kho(pg):
    hien = [t.strip() for t in pg.locator('.mtabs-in > a').all_inner_texts() if t.strip() != 'Báo cáo']
    more = pg.locator('.mtabs-more')
    if more.count():
        more.click()
        pg.wait_for_selector('.pop-khac')
        them = [t.strip() for t in pg.locator('.pop-khac a').all_inner_texts()]
        pg.keyboard.press('Escape')
        return hien + them
    return hien


def tat_100_dong(pg):
    btn = pg.locator('main button:has-text("20/trang")')
    if btn.count():
        btn.click()
        pg.get_by_role('option', name='100/trang').click()


# ── Nhóm 1: T1211.1 + T1211.3(1-3,6) + T1211.4(1, 2-Plus) + T1211.2(12) ──
def nhom_1_ui():
    kq, dat = tao_bo_dem()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')

        # 1A. Gói Plus
        ctx, pg = mo_moi(b, 'PL', '/app/kho/5-1-1', lambda m: dat(False, m))
        tabs_pl = [t.strip() for t in pg.locator('.mtabs-in > a').all_inner_texts()]
        dat(not any(t in tabs_pl for t in SX_TABS), 'T1211.4(1) Plus ẩn 4 tab sơ chế, sản xuất', tabs_pl, 'không có 4 tab SX')

        for slug in ('/app/kho/5-1-1', '/app/kho/5-1-10', '/app/kho/5-1-12'):
            toi_hash(pg, f'#{slug}')
            nut = pg.locator('.mtabs .ds-nut-dong-bo')
            ke_tiep = pg.evaluate('() => { const t = document.querySelector(".mtabs .dbtc-tab"); return t && t.nextElementSibling ? t.nextElementSibling.className : ""; }')
            dat(nut.count() == 1 and nut.inner_text().strip() == 'Đồng bộ IVT' and 'mtabs-hdn' in ke_tiep,
                f'T1211.3(1) Plus {slug} nút Đồng bộ IVT cạnh Hướng dẫn', (nut.count(), ke_tiep), '1 nút, cạnh mtabs-hdn')

        dat(pg.locator('.mtabs .dbtc-cho').count() == 0, 'T1211.3(6) Plus chưa đồng bộ không có nhãn vàng')

        # Chứng từ kho Plus không có Xuất sơ chế / Xuất sản xuất
        toi_hash(pg, '#/app/kho/chung-tu-kho')
        pg.wait_for_selector('.tbl tbody tr')
        ctk_pl = pg.evaluate("""async () => {
            const { default: kho } = await import('/src/modules/kho/index.ts');
            const ctk = kho.screens.find(s => s.slug === 'chung-tu-kho');
            const rows = ctk.report.rows(10, undefined, undefined, undefined, 'PL');
            const loai = [...new Set(rows.map(r => r.loai))];
            return { len: rows.length, coXsc: loai.includes('Xuất sơ chế'), coXcb: loai.includes('Xuất sản xuất') };
        }""")
        dat(not ctk_pl['coXsc'] and not ctk_pl['coXcb'] and ctk_pl['len'] > 0,
            'T1211.4(2) Plus Chứng từ kho không gộp Xuất sơ chế/Xuất sản xuất', ctk_pl, 'coXsc=False, coXcb=False')

        toi_hash(pg, '#/app/kho/5-1-1')
        pg.locator('.mtabs .ds-nut-dong-bo').click()
        pg.wait_for_selector('.hdb-hop')
        tieu_de = pg.locator('.hdb-tieu-de').inner_text().strip()
        phu = pg.locator('.hdb-phu').inner_text().strip()
        chan = pg.locator('[data-hd="hdbLamLai"]').inner_text()
        dat(tieu_de == 'Đồng bộ chứng từ từ IVT' and phu == 'Chọn kỳ, loại chứng từ và cửa hàng cần lấy từ iPOS Inventory.',
            'T1211.3(2) Plus tiêu đề và dòng phụ hộp đồng bộ', (tieu_de, phu))
        dat('Đồng bộ lại phiếu đã có' in chan and 'Gồm cả phiếu đã xoá trên Accounting' in chan,
            'T1211.3(3) Plus ô tích chân hộp và chữ phụ', chan)

        nhans = [n.strip().upper() for n in pg.locator('.hdb-than .hdb-nhan').all_inner_texts()]
        dat(nhans[:3] == ['KHOẢNG THỜI GIAN', 'LOẠI CHỨNG TỪ', 'CỬA HÀNG ĐỒNG BỘ'],
            'T1211.1(3) Thứ tự nhãn Khoảng thời gian -> Loại chứng từ -> Cửa hàng đồng bộ', nhans)

        pg.locator('[data-hd="hdbLoaiCt"] .chc-o').click()
        pg.wait_for_selector('.pop-chc')
        da_chon = pg.locator('.pop-chc .chc-cot-phai .chc-dong')
        dat(da_chon.count() == 10, 'T1211.1(3) Plus mở hộp chọn sẵn 10 mục', da_chon.count(), 10)

        khoa_rows = pg.locator('.pop-chc .chc-cot-trai .chc-dong.khoa')
        khoa_ten = [x.evaluate('e => e.childNodes[0]?.textContent?.trim() || ""') for x in khoa_rows.locator('.chc-dong-ten').all()]
        khoa_nhan = [x.inner_text().strip() for x in khoa_rows.locator('.chc-khoa-nhan').all()]
        dat(khoa_rows.count() == 4 and khoa_ten == ['Nhập chế biến', 'Nhập sơ chế', 'Xuất chế biến', 'Xuất sơ chế'] and khoa_nhan == ['Pro'] * 4,
            'T1211.1(1) Plus 4 dòng khoá Pro đúng tên và nhãn', (khoa_ten, khoa_nhan))
        khoa_rows.first.click(force=True)
        khoa_rows.first.dispatch_event('keydown', {'key': 'Enter'})
        dat(da_chon.count() == 10, 'T1211.1(1) Plus bấm/Enter mục khoá Pro vẫn giữ 10 mục', da_chon.count(), 10)
        nk_phu = pg.locator('.pop-chc .chc-cot-phai .chc-dong', has_text='Nhập khác').locator('.chc-dong-ma').inner_text().strip()
        dat(nk_phu == 'Về: Nhập kho', 'T1211.1(1) Dòng Nhập khác hiện "Về: Nhập kho"', nk_phu, 'Về: Nhập kho')

        pg.locator('.pop-chc .chc-cot-trai .chc-tim-inp').fill('sơ chế')
        tim_cnt = pg.locator('.pop-chc .chc-cot-trai .chc-dong').count()
        pg.locator('.pop-chc .chc-cot-trai .chc-tim-inp').fill('')
        dat(tim_cnt == 2, 'T1211.1(6) Ô tìm tìm được 2 dòng sơ chế', tim_cnt, 2)

        pg.locator('.pop-chc .chc-bo-tat-ca').click()
        dat(da_chon.count() == 0 and pg.locator('[data-hd="hdbNut"]').is_disabled(),
            'T1211.1(5)(6) Bỏ chọn tất cả còn 0 mục và nút Đồng bộ ngay disabled',
            (da_chon.count(), pg.locator('[data-hd="hdbNut"]').is_disabled()), (0, True))
        pg.locator('.pop-chc .chc-chon-tat-ca').click()
        dat(da_chon.count() == 10 and not pg.locator('[data-hd="hdbNut"]').is_disabled(),
            'T1211.1(1) Chọn lại tất cả chỉ chọn 10 mục không khoá', da_chon.count(), 10)
        pg.keyboard.press('Escape')

        # Đồng bộ Plus kỳ 01/10-06/10/2026
        chon_ky(pg, 0, 1, 0, 6)
        pg.locator('[data-hd="hdbNut"]').click()
        pg.wait_for_selector('.tb')
        tb_pl = pg.locator('.tb').inner_text()
        dat('29 phiếu đã vào sổ' in tb_pl and 'Còn 1 phiếu IVT chưa vào sổ' in tb_pl and 'TT-0403' in tb_pl,
            'T1211.2(12) Plus kỳ 01/10-06/10: 29 phiếu về, 1 phiếu chờ TT-0403', tb_pl[:160])
        pg.locator('.tb button:has-text("Đóng")').click()
        plus_sx = pg.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return ['kho/5-1-3-2', 'kho/5-1-6-2', 'kho/5-1-3', 'kho/5-1-6'].flatMap(m => dx.apKhoPhieu(m, []).filter(r => String(r.id).startsWith('ivt-')).map(r => r.id));
        }""")
        dat(plus_sx == [], 'T1211.2(12) Plus không sinh phiếu ivt-NCB/NSC/XCB/XSC', plus_sx, [])
        ctx.close()

        # 1B. Gói Pro (bề rộng 1440): 4 tab SX, thẻ +N, bỏ chọn Nhập mua rồi đồng bộ
        ctx2, pg2 = mo_moi(b, 'PR', '/app/kho/5-1-1', lambda m: dat(False, m))
        tabs_pr = doc_tabs_kho(pg2)
        idx_xdc = tabs_pr.index('Xuất điều chuyển') if 'Xuất điều chuyển' in tabs_pr else -1
        dat(idx_xdc >= 0 and tabs_pr[idx_xdc + 1:idx_xdc + 5] == SX_TABS,
            'T1211.4(1) Pro hiện 4 tab sơ chế, sản xuất đúng thứ tự sau Xuất điều chuyển', tabs_pr[idx_xdc + 1:idx_xdc + 5], SX_TABS)

        for slug in ('/app/kho/5-1-1', '/app/kho/5-1-10', '/app/kho/5-1-12'):
            toi_hash(pg2, f'#{slug}')
            nut = pg2.locator('.mtabs .ds-nut-dong-bo')
            ke_tiep = pg2.evaluate('() => { const t = document.querySelector(".mtabs .dbtc-tab"); return t && t.nextElementSibling ? t.nextElementSibling.className : ""; }')
            dat(nut.count() == 1 and nut.inner_text().strip() == 'Đồng bộ IVT' and 'mtabs-hdn' in ke_tiep,
                f'T1211.3(1) Pro {slug} nút Đồng bộ IVT cạnh Hướng dẫn', (nut.count(), ke_tiep), '1 nút, cạnh mtabs-hdn')

        toi_hash(pg2, '#/app/kho/5-1-1')
        pg2.locator('.mtabs .ds-nut-dong-bo').click()
        pg2.wait_for_selector('.hdb-hop')
        o_box = pg2.locator('[data-hd="hdbLoaiCt"] .chc-o').bounding_box()
        c1, n1, tong1 = dem_the(pg2)
        dat(o_box is not None and o_box['height'] <= 40 and c1 > 0 and n1 > 0 and tong1 == 14,
            'T1211.1(2)(3) Pro 1440px ô Loại chứng từ 1 dòng, thẻ + N = 14', (o_box and o_box['height'], c1, n1, tong1))

        pg2.locator('[data-hd="hdbLoaiCt"] .chc-o').click()
        pg2.wait_for_selector('.pop-chc')
        da_chon_pr = pg2.locator('.pop-chc .chc-cot-phai .chc-dong').count()
        khoa_pr = pg2.locator('.pop-chc .chc-cot-trai .chc-dong.khoa').count()
        dat(da_chon_pr == 14 and khoa_pr == 0, 'T1211.1(3) Pro mở hộp chọn sẵn 14 mục, 0 mục khoá', (da_chon_pr, khoa_pr), (14, 0))
        pg2.keyboard.press('Escape')

        # Bấm × trên thẻ Nhập mua, đồng bộ -> không có ivt-NM- về Mua hàng
        chip_nm = pg2.locator('[data-hd="hdbLoaiCt"] .chc-chip', has_text='Nhập mua').first
        chip_nm.locator('.chc-chip-x').click()
        _, _, tong2 = dem_the(pg2)
        dat(tong2 == 13, 'T1211.1(4) Bỏ thẻ Nhập mua còn 13 loại', tong2, 13)
        chon_ky(pg2, 0, 1, 0, 6)
        pg2.locator('[data-hd="hdbNut"]').click()
        pg2.wait_for_selector('.tb')
        pg2.locator('.tb button:has-text("Đóng")').click()
        toi_hash(pg2, '#/app/mua-hang/4-1-1')
        pg2.wait_for_selector('.tbl tbody')
        nm_ids = pg2.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return dx.apKhoPhieu('mua-hang/4-1-1', []).filter(r => String(r.id).startsWith('ivt-NM-')).map(r => r.id);
        }""")
        dat(nm_ids == [] and 'Nhập mua IVT NM-' not in pg2.locator('.tbl tbody').first.inner_text(),
            'T1211.1(4) Bỏ Nhập mua rồi đồng bộ: không có phiếu ivt-NM- về Mua hàng', nm_ids, [])

        # T1211.4(2) Pro Chứng từ kho có ivt-XSC-0401 và ivt-XCB-0401 (kiểm trực tiếp trên bảng giao diện)
        sx_sos = pg2.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return {
                xsc: dx.apKhoPhieu('kho/5-1-6', []).find(r => r.id === 'ivt-XSC-0401')?.so || '',
                xcb: dx.apKhoPhieu('kho/5-1-3', []).find(r => r.id === 'ivt-XCB-0401')?.so || '',
            };
        }""")
        toi_hash(pg2, '#/app/kho/chung-tu-kho', 'Chứng từ kho')
        pg2.wait_for_selector('.tbl tbody tr')
        pg2.locator('button:has-text("01/09/2026 – 30/09/2026")').click()
        pg2.wait_for_selector('.kn-lich')
        pg2.locator('.kn-cot').nth(1).locator('button.kn-o:not(.ngoai)').get_by_text('1', exact=True).click()
        pg2.locator('.kn-cot').nth(1).locator('button.kn-o:not(.ngoai)').get_by_text('31', exact=True).click()
        pg2.locator('button:has-text("Xác nhận")').click()
        inp_ctk = pg2.locator('input[placeholder="Tìm trong báo cáo"]')
        inp_ctk.fill(sx_sos['xsc'])
        pg2.locator('button:has-text("Lọc")').click()
        pg2.wait_for_timeout(120)
        xsc_row_txt = pg2.locator('.tbl tbody').first.inner_text()
        inp_ctk.fill(sx_sos['xcb'])
        pg2.locator('button:has-text("Lọc")').click()
        pg2.wait_for_timeout(120)
        xcb_row_txt = pg2.locator('.tbl tbody').first.inner_text()
        dat(bool(sx_sos['xsc']) and sx_sos['xsc'] in xsc_row_txt and 'Xuất sơ chế IVT XSC-0401' in xsc_row_txt
            and bool(sx_sos['xcb']) and sx_sos['xcb'] in xcb_row_txt and 'Xuất sản xuất IVT XCB-0401' in xcb_row_txt,
            'T1211.4(2) Pro Chứng từ kho có ivt-XSC-0401 và ivt-XCB-0401',
            (sx_sos, sx_sos['xsc'] in xsc_row_txt, sx_sos['xcb'] in xcb_row_txt),
            (sx_sos, True, True))
        ctx2.close()

        # 1C. T1211.2(9) Chỉ chọn Nhập điều chuyển -> 3 phiếu nhập vẫn về
        ctx3, pg3 = mo_moi(b, 'PR', '/app/kho/5-1-4-2', lambda m: dat(False, m))
        pg3.locator('.mtabs .ds-nut-dong-bo').click()
        pg3.wait_for_selector('.hdb-hop')
        pg3.locator('[data-hd="hdbLoaiCt"] .chc-o').click()
        pg3.wait_for_selector('.pop-chc')
        pg3.locator('.pop-chc .chc-bo-tat-ca').click()
        pg3.locator('.pop-chc .chc-cot-trai .chc-tim-inp').fill('Nhập điều chuyển')
        pg3.locator('.pop-chc .chc-cot-trai .chc-dong').first.click()
        pg3.keyboard.press('Escape')
        chon_ky(pg3, 0, 1, 0, 6)
        pg3.locator('[data-hd="hdbNut"]').click()
        pg3.wait_for_selector('.tb', timeout=15000)
        tb_ndc = pg3.locator('.tb').inner_text()
        pg3.locator('.tb button:has-text("Đóng")').click()
        ndc_len = pg3.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return dx.apKhoPhieu('kho/5-1-4-2', []).filter(r => String(r.id).startsWith('ivt-NDC-')).length;
        }""")
        dat('3 phiếu đã vào sổ' in tb_ndc and ndc_len == 3,
            'T1211.2(9) Chỉ chọn Nhập điều chuyển: 3 phiếu nhập vẫn về', (tb_ndc[:100], ndc_len), 3)
        ctx3.close()
        b.close()
    return kq


# ── Nhóm 2: T1211.2(1-9,11,13,14) + T1211.3(4,6) + T1211.4(2-Pro) + đối chứng ──
def nhom_2_pro_luong():
    kq, dat = tao_bo_dem()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')

        # 2A. Pro đồng bộ đủ 14 loại kỳ 01/10-06/10/2026
        ctx, pg = mo_moi(b, 'PR', '/app/kho/5-1-1', lambda m: dat(False, m))
        pg.wait_for_selector('.tbl tbody tr')
        so_nk_truoc = pg.locator('.tbl tbody tr').count()
        dat(pg.locator('.mtabs .dbtc-cho').count() == 0, 'T1211.3(6) Pro trước đồng bộ chưa có nhãn vàng')

        pg.locator('.mtabs .ds-nut-dong-bo').click()
        pg.wait_for_selector('.hdb-hop')
        chon_ky(pg, 0, 1, 0, 6)
        dat('01/10/2026 – 06/10/2026' in pg.locator('.hdb-ngay .kn-nut').inner_text(), 'Kỳ chọn 01/10/2026 - 06/10/2026')
        pg.locator('[data-hd="hdbNut"]').click()
        pg.wait_for_selector('.tb')
        tb1 = pg.locator('.tb').inner_text()
        dong_cho = pg.locator('.dbi-bang tbody tr')
        dat('41 phiếu đã vào sổ' in tb1 and 'Còn 1 phiếu IVT chưa vào sổ' in tb1,
            'T1211.2(1)(2) & T1211.3(4) Pro 01/10-06/10: 41 phiếu về, 1 phiếu chờ', tb1[:160])
        dat(dong_cho.count() == 1 and 'TT-0403' in dong_cho.inner_text() and 'Phiếu mua NM-0404 chưa đồng bộ' in dong_cho.inner_text(),
            'T1211.2(7) TT-0403 chờ với lý do "Phiếu mua NM-0404 chưa đồng bộ"', dong_cho.inner_text() if dong_cho.count() else '')
        pg.locator('.tb button:has-text("Đóng")').click()

        nhan_txt = ' '.join(pg.locator('.mtabs .dbtc-cho').inner_text().split()) if pg.locator('.mtabs .dbtc-cho').count() else ''
        dat(nhan_txt == '1 phiếu IVT chưa đồng bộ', 'T1211.3(6) Nhãn vàng hiện "1 phiếu IVT chưa đồng bộ"', nhan_txt, '1 phiếu IVT chưa đồng bộ')
        so_nk_sau = pg.locator('.tbl tbody tr').count()
        dat(so_nk_sau == so_nk_truoc + 3, 'Pro đồng bộ xong tự thêm 3 phiếu NK trên danh sách', (so_nk_truoc, so_nk_sau))

        # Đọc số phiếu các cặp cần đối chiếu chéo từ dữ liệu phiên
        so_map = pg.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            const lay = (man, id) => dx.apKhoPhieu(man, []).find(r => r.id === id);
            return {
                nm1: lay('mua-hang/4-1-1', 'ivt-NM-0401')?.so,
                nm2: lay('mua-hang/4-1-1', 'ivt-NM-0402')?.so,
                tt1: lay('tien/2-1-1', 'ivt-TT-0401')?.so,
                tt2: lay('tien/2-1-1', 'ivt-TT-0402')?.so,
                ban1: lay('ban-hang/3-1-1', 'ivt-BAN-0401')?.so,
                thu1: lay('tien/2-1-1', 'ivt-BAN-0401-tt')?.so,
                xbh1: lay('ban-hang/3-1-1', 'ivt-BAN-0401')?._xdlSo,
                xbhDs: ['ivt-BAN-0401', 'ivt-BAN-0402', 'ivt-BAN-0403'].map(id => lay('ban-hang/3-1-1', id)?._xdlSo).filter(Boolean),
                xdc1: lay('kho/5-1-4', 'ivt-XDC-0401')?.so,
                ndc1: lay('kho/5-1-4-2', 'ivt-NDC-0401')?.so,
                nk1: lay('kho/5-1-1', 'ivt-NK-0401')?.so,
            };
        }""")

        # T1211.2(3) Mở từng màn trong bảng, kiểm đủ số phiếu mới và tiền tố đúng
        man_kt = [
            ('mua-hang/4-1-1', 'ivt-NM-', 'MH', 3, None, 'Mua hàng'),
            ('kho/5-1-4-2', 'ivt-NDC-', 'NNB', 3, 'Đã nhập', 'Nhập điều chuyển'),
            ('kho/5-1-3-2', 'ivt-NCB-', 'NCB', 3, None, 'Nhập sản phẩm'),
            ('kho/5-1-6-2', 'ivt-NSC-', 'NSC', 3, None, 'Nhập sơ chế'),
            ('kho/5-1-1', 'ivt-NK-', 'NK', 3, None, 'Nhập kho'),
            ('mua-hang/4-1-4', 'ivt-TRA-', 'TLM', 3, None, 'Trả lại hàng cho nhà cung cấp'),
            ('ban-hang/3-1-1?tab=tay', 'ivt-BAN-', 'BH', 3, None, 'Bán hàng'),
            ('kho/5-1-4', 'ivt-XDC-', 'XNB', 3, 'Đã nhập', 'Xuất điều chuyển'),
            ('kho/5-1-3', 'ivt-XCB-', 'XCB', 3, 'Đã nhập', 'Xuất sản xuất'),
            ('kho/5-1-6', 'ivt-XSC-', 'XSC', 3, 'Đã nhập', 'Xuất sơ chế'),
            ('kho/5-1-2-3', 'ivt-XH-', 'XH', 3, None, 'Xuất huỷ'),
            ('kho/5-1-2-4', 'ivt-XK-', 'XK', 3, None, 'Xuất khác'),
            ('kho/5-1-10', 'ivt-KK-', 'KK', 3, None, 'Kiểm kê số lượng'),
            ('tien/2-1-1', 'ivt-TT-0401', 'PC', 1, None, 'PC2610-'),
            ('tien/2-1-1?nhom=nh', 'ivt-TT-0402', 'BN', 1, None, 'BN2610-'),
        ]
        ban1_row_txt = ''
        for man, id_pre, so_pre, ky_vong, chip, cho in man_kt:
            man_goc = man.split('?')[0]
            toi_hash(pg, f'#/app/{man}', cho)
            pg.wait_for_selector('.tbl tbody')
            if chip:
                nut_c = pg.locator('.ds-chip, button', has_text=chip).first
                if nut_c.count():
                    nut_c.click()
                    pg.wait_for_timeout(100)
            if man_goc == 'ban-hang/3-1-1':
                tat_100_dong(pg)
            ds_p = pg.evaluate("""async ([m, pre]) => {
                const dx = await import('/src/ui/generic/daXoa.ts');
                return dx.apKhoPhieu(m, []).filter(r => String(r.id).startsWith(pre)).map(r => ({ id: r.id, so: String(r.so || '') }));
            }""", [man_goc, id_pre])
            tb_txt = pg.locator('.tbl tbody').first.inner_text()
            hop_le = (len(ds_p) == ky_vong
                      and all(re.match(rf'^({so_pre})\d{{4}}-', x['so']) for x in ds_p)
                      and all(x['so'] in tb_txt for x in ds_p))
            dat(hop_le, f'T1211.2(3) {man}: đủ {ky_vong} phiếu tiền tố {so_pre} hiện trên bảng', ds_p, f'{ky_vong} phiếu {so_pre}')
            if man == 'ban-hang/3-1-1?tab=tay':
                row_ban1 = pg.locator('tbody tr', has_text=so_map['ban1'])
                ban1_row_txt = row_ban1.inner_text() if row_ban1.count() else ''

        # Màn Xuất kho bán hàng (ban-hang/5-1-2) có đủ 3 phiếu XBH từ BAN-0401..0403; kho/dieu-chinh có phiếu chênh lệch KK
        toi_hash(pg, '#/app/ban-hang/5-1-2', 'Xuất kho bán hàng')
        pg.wait_for_selector('.tbl tbody')
        tat_100_dong(pg)
        xbh_txt = pg.locator('.tbl tbody').first.inner_text()
        xbh_ds = so_map['xbhDs'] or []
        dat(len(xbh_ds) == 3 and all(re.match(r'^XBH\d{4}-', s) and s in xbh_txt for s in xbh_ds),
            'T1211.2(3)(5) ban-hang/5-1-2: đủ 3 phiếu XBH hiện trên bảng', xbh_ds, '3 phiếu XBH')

        toi_hash(pg, '#/app/kho/dieu-chinh', 'Điều chỉnh')
        pg.wait_for_selector('.tbl tbody')
        dc_ids = pg.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return dx.apKhoPhieu('kho/dieu-chinh', []).filter(r => String(r.id).startsWith('ivt-KK-')).map(r => r.id).sort();
        }""")
        dat(dc_ids == ['ivt-KK-0401-xdc', 'ivt-KK-0402-ndc', 'ivt-KK-0402-xdc'],
            'T1211.2(3) kho/dieu-chinh sinh đúng phiếu chênh lệch cho KK-0401 và KK-0402', dc_ids)

        # T1211.2(4)(6) NM-0401, NM-0402, TT-0401, TT-0402
        toi_hash(pg, '#/app/mua-hang/4-1-1/ivt-NM-0401', 'Phiếu mua hàng')
        nm1_txt = pg.locator('main').inner_text()
        m_nm1 = re.search(r'Đã trả:\s*([\d.]+)\s*/\s*([\d.]+)', nm1_txt)
        tong_nm1 = int(m_nm1.group(2).replace('.', '')) if m_nm1 else 0
        tra_nm1 = int(m_nm1.group(1).replace('.', '')) if m_nm1 else -1
        dat(m_nm1 is not None and tong_nm1 > 1_000_000 and tra_nm1 == 1_000_000 and so_map['tt1'] in nm1_txt,
            'T1211.2(4)(6) NM-0401 Đã trả 1.000.000 / Tổng > 1.000.000, tham chiếu TT-0401', (tra_nm1, tong_nm1))

        toi_hash(pg, '#/app/mua-hang/4-1-1', 'Mua hàng')
        pg.get_by_role('button', name=so_map['nm2']).click()
        pg.wait_for_function('() => (document.querySelector("main")?.textContent || "").includes("Chi tiết phiếu")')
        nm2_txt = pg.locator('main').inner_text()
        dat('Đã thanh toán' in nm2_txt and so_map['tt2'] in nm2_txt,
            'T1211.2(6) NM-0402 Đã thanh toán (Còn nợ = 0), tham chiếu TT-0402', nm2_txt[:240])

        toi_hash(pg, '#/app/tien/2-1-1/ivt-TT-0401', 'Chi tiền mặt')
        tt1_txt = pg.locator('main').inner_text()
        dat('Chi tiền mặt' in tt1_txt and '1.000.000' in tt1_txt and so_map['nm1'] in tt1_txt,
            'T1211.2(6) TT-0401 về Chi tiền mặt 1.000.000 tham chiếu NM-0401', (so_map['nm1'], tt1_txt[:220]))

        toi_hash(pg, '#/app/tien/2-1-1?nhom=nh', so_map['tt2'])
        pg.get_by_role('button', name=so_map['tt2']).click()
        pg.wait_for_function('() => (document.querySelector("main")?.textContent || "").includes("Chi ngân hàng")')
        tt2_txt = pg.locator('main').inner_text()
        dat('Chi ngân hàng' in tt2_txt and so_map['nm2'] in tt2_txt,
            'T1211.2(6) TT-0402 về Chi ngân hàng tham chiếu NM-0402', (so_map['nm2'], tt2_txt[:220]))

        # T1211.2(5) BAN-0401: bán hàng lập tay đã thu, phiếu thu, xuất kho bán hàng cùng tổng và tham chiếu
        tong_ban1_str = ban1_row_txt.strip().split()[-1] if ban1_row_txt else ''
        dat('Đã thanh toán' in ban1_row_txt and so_map['thu1'] in ban1_row_txt and so_map['xbh1'] in ban1_row_txt,
            'T1211.2(5) BAN-0401 ở tab Bán hàng lập tay đã thanh toán, đủ tham chiếu PT và XBH', ban1_row_txt.replace('\n', ' | '))

        toi_hash(pg, '#/app/tien/2-1-1/ivt-BAN-0401-tt', 'Thu tiền mặt')
        thu1_txt = pg.locator('main').inner_text()
        dat('Thu tiền mặt' in thu1_txt and tong_ban1_str in thu1_txt and so_map['ban1'] in thu1_txt,
            'T1211.2(5) Phiếu thu BAN-0401 cùng tổng và tham chiếu BH', (tong_ban1_str, so_map['ban1']))

        toi_hash(pg, '#/app/ban-hang/5-1-2/bt-ivt-BAN-0401', 'Xuất kho bán hàng')
        xbh1_txt = pg.locator('main').inner_text()
        dat('Xuất kho bán hàng' in xbh1_txt and so_map['ban1'] in xbh1_txt,
            'T1211.2(5) Xuất kho bán hàng BAN-0401 tham chiếu BH', so_map['ban1'])

        # T1211.2(8)(9) XDC-0401 và NDC-0401 tham chiếu số của nhau
        toi_hash(pg, '#/app/kho/5-1-4-2/ivt-NDC-0401', 'Phiếu nhập điều chuyển')
        ndc1_txt = pg.locator('main').inner_text()
        toi_hash(pg, '#/app/kho/5-1-4/ivt-XDC-0401', 'Phiếu xuất điều chuyển')
        xdc1_txt = pg.locator('main').inner_text()
        dat(so_map['xdc1'] in ndc1_txt and so_map['ndc1'] in xdc1_txt,
            'T1211.2(8)(9) XDC-0401 và NDC-0401 tham chiếu số của nhau', (so_map['xdc1'], so_map['ndc1']))

        # T1211.2(13) ivt-NK-0401 không có nút Sửa, có nút Xoá; phiếu mẫu có sẵn có nút Sửa và bị chặn xoá khi đã ghi sổ
        toi_hash(pg, '#/app/kho/5-1-1/ivt-NK-0401', 'Phiếu nhập kho')
        dat(pg.locator('.xp-footer-phai button:has-text("Sửa")').count() == 0
            and pg.locator('.xp-footer-phai button:has-text("Xoá")').count() == 1,
            'T1211.2(13) ivt-NK-0401 không có nút Sửa, có nút Xoá')

        toi_hash(pg, '#/app/kho/5-1-1', 'NK2610-')
        pg.get_by_role('button', name='NK2610-0250').click()
        pg.wait_for_function('() => document.querySelector("main")?.innerText.includes("Phiếu nhập kho")')
        dat(pg.locator('.xp-footer-phai button:has-text("Sửa")').count() >= 1,
            'T1211.2(13) Phiếu Nhập kho mẫu có sẵn vẫn có nút Sửa')
        pg.locator('.xp-footer-phai button:has-text("Xoá")').click()
        pg.wait_for_selector('.tb')
        chan_mau = pg.locator('.tb').inner_text()
        dat('KHÔNG XOÁ ĐƯỢC' in chan_mau.upper() and 'đã ghi sổ' in chan_mau,
            'Đối chứng: phiếu Nhập kho mẫu đã ghi sổ (NK2610-0250) bấm Xoá ra hộp Không xoá được', chan_mau[:120])
        pg.locator('.tb button:has-text("Đóng")').click()

        # T1211.2(11) Đồng bộ lần 2 -> 0 phiếu mới; xoá ivt-NK-0401 qua UI -> đồng bộ không tích vẫn mất -> tích Làm lại về đúng số cũ, không trùng
        toi_hash(pg, '#/app/kho/5-1-1', 'NK2610-')
        pg.locator('.mtabs .ds-nut-dong-bo').click()
        pg.wait_for_selector('.hdb-hop')
        chon_ky(pg, 0, 1, 0, 6)
        pg.locator('[data-hd="hdbNut"]').click()
        pg.wait_for_selector('.tb')
        tb2 = pg.locator('.tb').inner_text()
        dat('Không có phiếu mới vào sổ' in tb2, 'T1211.2(11) Đồng bộ lần hai cùng kỳ: 0 phiếu mới', tb2[:120])
        pg.locator('.tb button:has-text("Đóng")').click()

        # Xoá ivt-NK-0401 bằng nút Xoá thật + xác nhận
        pg.get_by_role('button', name=so_map['nk1']).click()
        pg.wait_for_function('() => document.querySelector("main")?.innerText.includes("Phiếu nhập kho")')
        pg.locator('.xp-footer-phai button:has-text("Xoá")').click()
        pg.wait_for_selector('.tb')
        pg.locator('.tb button:has-text("Xoá phiếu")').click()
        pg.wait_for_selector('.tbl tbody')
        dat(pg.locator('tbody tr', has_text=so_map['nk1']).count() == 0,
            'T1211.2(11) Bấm nút Xoá trên ivt-NK-0401 xoá khỏi danh sách')

        # Đồng bộ lại không tích -> vẫn mất
        pg.locator('.mtabs .ds-nut-dong-bo').click()
        pg.wait_for_selector('.hdb-hop')
        chon_ky(pg, 0, 1, 0, 6)
        pg.locator('[data-hd="hdbNut"]').click()
        pg.wait_for_selector('.tb')
        pg.locator('.tb button:has-text("Đóng")').click()
        dat(pg.locator('tbody tr', has_text=so_map['nk1']).count() == 0,
            'T1211.2(11) Đồng bộ lại không tích Làm lại thì ivt-NK-0401 vẫn mất')

        # Tích Làm lại -> về lại đúng số cũ, đúng 1 dòng
        pg.locator('.mtabs .ds-nut-dong-bo').click()
        pg.wait_for_selector('.hdb-hop')
        chon_ky(pg, 0, 1, 0, 6)
        pg.locator('[data-hd="hdbLamLai"] input[type="checkbox"]').check()
        pg.locator('[data-hd="hdbNut"]').click()
        pg.wait_for_selector('.tb')
        pg.locator('.tb button:has-text("Đóng")').click()
        cnt_nk1 = pg.locator('tbody tr', has_text=so_map['nk1']).count()
        dat(cnt_nk1 == 1, 'T1211.2(11) Tích Làm lại: ivt-NK-0401 về lại đúng số cũ, có 1 dòng', cnt_nk1, 1)

        # T1211.2(14) Xoá phiếu chi TT-0401 bằng nút Xoá thật -> Còn nợ NM-0401 bằng Tổng
        toi_hash(pg, '#/app/tien/2-1-1/ivt-TT-0401', 'Chi tiền mặt')
        pg.locator('.xp-footer-phai button:has-text("Xoá")').click()
        pg.wait_for_selector('.tb')
        pg.locator('.tb button:has-text("Xoá phiếu")').click()
        pg.wait_for_selector('.tbl tbody')
        toi_hash(pg, '#/app/mua-hang/4-1-1/ivt-NM-0401', 'Phiếu mua hàng')
        nm1_sau_txt = pg.locator('main').inner_text()
        m_sau = re.search(r'Đã trả:\s*([\d.]+)\s*/\s*([\d.]+)', nm1_sau_txt)
        con_no_du = ('Đã trả' not in nm1_sau_txt and 'Chưa thanh toán' in nm1_sau_txt) or (m_sau is not None and m_sau.group(1) == '0')
        dat(con_no_du, 'T1211.2(14) Xoá phiếu chi TT-0401: Còn nợ NM-0401 bằng Tổng', nm1_sau_txt[:220])
        ctx.close()
        b.close()
    return kq


# ── Nhóm 3: T1211.2(10) + T1211.3(5,6) + Standard (T1211.3(1), T1211.4(1), Mua hàng & Kiểm kê) ──
def nhom_3_khoa_so_va_std():
    kq, dat = tao_bo_dem()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')

        # 3A. Pro kỳ 01/08-06/10/2026: NM-0404 khoá sổ -> mở khoá -> đồng bộ lại hết phiếu chờ, mất nhãn vàng
        ctx, pg = mo_moi(b, 'PR', '/app/kho/5-1-1', lambda m: dat(False, m))
        pg.locator('.mtabs .ds-nut-dong-bo').click()
        pg.wait_for_selector('.hdb-hop')
        chon_ky(pg, 2, 1, 1, 6, den_cot=1)
        pg.locator('[data-hd="hdbNut"]').click()
        pg.wait_for_selector('.tb')
        tb_ks = pg.locator('.tb').inner_text()
        r_nm = pg.locator('.dbi-bang tbody tr', has=pg.locator('td:first-child b', has_text='NM-0404'))
        r_tt = pg.locator('.dbi-bang tbody tr', has=pg.locator('td:first-child b', has_text='TT-0403'))
        nm_lydo = r_nm.locator('td').nth(1).inner_text().strip() if r_nm.count() else ''
        nm_href = r_nm.locator('a').get_attribute('href') if r_nm.locator('a').count() else ''
        dat('41 phiếu đã vào sổ' in tb_ks and 'Còn 2 phiếu IVT chưa vào sổ' in tb_ks,
            'T1211.2(10) Pro 01/08-06/10: 41 phiếu về, 2 phiếu chờ', tb_ks[:140])
        dat(nm_lydo.startswith('Kỳ đã khoá sổ tới') and nm_href == '#/app/tong-hop/10-1-6' and r_tt.locator('a').count() == 0,
            'T1211.2(10) & T1211.3(5) Pro: NM-0404 có link /app/tong-hop/10-1-6, TT-0403 không có link',
            (nm_lydo, nm_href, r_tt.locator('a').count()))
        pg.locator('.tb button:has-text("Đóng")').click()

        nhan_2 = ' '.join(pg.locator('.mtabs .dbtc-cho').inner_text().split())
        dat(nhan_2 == '2 phiếu IVT chưa đồng bộ', 'T1211.3(6) Hiện nhãn vàng "2 phiếu IVT chưa đồng bộ"', nhan_2)

        # Bấm nhãn vàng -> bấm Mở khoá sổ -> mở khoá tháng 8 -> quay lại đồng bộ lại -> hết phiếu chờ, mất nhãn
        pg.locator('.mtabs .dbtc-cho').click()
        pg.wait_for_selector('.dbi-bang')
        pg.locator('.dbi-bang tr', has_text='NM-0404').locator('a').click()
        pg.wait_for_selector('.ks-bang')
        pg.locator('.ks-bang tbody tr', has=pg.get_by_text('Tháng 8', exact=True)).get_by_role('button', name='Mở khoá').click()
        pg.wait_for_selector('#ks-ly-do-mo')
        pg.fill('#ks-ly-do-mo', 'Đồng bộ IVT')
        pg.get_by_role('button', name='Mở khoá tháng 8').click()
        pg.wait_for_timeout(150)

        toi_hash(pg, '#/app/kho/5-1-1')
        pg.wait_for_selector('.mtabs .dbtc-cho')
        pg.locator('.mtabs .dbtc-cho').click()
        pg.wait_for_selector('.tb')
        pg.locator('.tb button:has-text("Đồng bộ lại")').click()
        pg.wait_for_timeout(200)
        tb_het = pg.locator('.tb').inner_text()
        dat('Đã đồng bộ chứng từ từ IVT' in tb_het and 'phiếu đã vào sổ' in tb_het and pg.locator('.dbi-bang').count() == 0,
            'Mở khoá sổ rồi đồng bộ lại: NM-0404 và TT-0403 vào sổ hết', tb_het[:140])
        pg.locator('.tb button:has-text("Đóng")').click()
        dat(pg.locator('.mtabs .dbtc-cho').count() == 0, 'T1211.3(6) Hết phiếu chờ thì nhãn vàng mất')
        ctx.close()

        # 3B. Plus kỳ 01/08-06/10/2026: link /app/he-thong/khoa-so
        ctx2, pg2 = mo_moi(b, 'PL', '/app/kho/5-1-1', lambda m: dat(False, m))
        pg2.locator('.mtabs .ds-nut-dong-bo').click()
        pg2.wait_for_selector('.hdb-hop')
        chon_ky(pg2, 2, 1, 1, 6, den_cot=1)
        pg2.locator('[data-hd="hdbNut"]').click()
        pg2.wait_for_selector('.tb')
        r_nm_pl = pg2.locator('.dbi-bang tbody tr', has=pg2.locator('td:first-child b', has_text='NM-0404'))
        r_tt_pl = pg2.locator('.dbi-bang tbody tr', has=pg2.locator('td:first-child b', has_text='TT-0403'))
        nm_href_pl = r_nm_pl.locator('a').get_attribute('href') if r_nm_pl.locator('a').count() else ''
        dat(nm_href_pl == '#/app/he-thong/khoa-so' and r_tt_pl.locator('a').count() == 0,
            'T1211.3(5) Plus: NM-0404 có link /app/he-thong/khoa-so, TT-0403 không có link',
            (nm_href_pl, r_tt_pl.locator('a').count()))
        ctx2.close()

        # 3C. Gói Standard: không có nút trên thanh tab Kho, ẩn 4 tab SX, nút cũ ở Mua hàng và Kiểm kê vẫn chạy
        ctx3, pg3 = mo_moi(b, 'S', '/app/kho/5-1-1', lambda m: dat(False, m))
        tabs_s = [t.strip() for t in pg3.locator('.mtabs-in > a').all_inner_texts()]
        dat(pg3.locator('.mtabs button:has-text("Đồng bộ IVT")').count() == 0,
            'T1211.3(1) Standard: 0 nút Đồng bộ IVT trên thanh tab Kho')
        dat(not any(t in tabs_s for t in SX_TABS), 'T1211.4(1) Standard ẩn 4 tab sơ chế, sản xuất', tabs_s)

        # Standard Mua hàng 4-1-1
        toi_hash(pg3, '#/app/mua-hang/4-1-1', 'Mua hàng')
        pg3.wait_for_selector('.ds-nut-dong-bo')
        pg3.locator('.ds-nut-dong-bo').click()
        pg3.wait_for_selector('.hdb-hop')
        dat(pg3.locator('.hdb-tieu-de').inner_text().strip() == 'Đồng bộ mua hàng từ IVT'
            and pg3.locator('[data-hd="hdbLoaiCt"]').count() == 0,
            'Standard Mua hàng mở hộp đồng bộ cũ (không có Loại chứng từ)')
        pg3.locator('[data-hd="hdbNut"]').click()
        pg3.wait_for_selector('.tb', timeout=15000)
        tb_std_mua = pg3.locator('.tb').inner_text()
        pg3.locator('.tb button:has-text("Đóng")').click()
        nm_std = pg3.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return dx.apKhoPhieu('mua-hang/4-1-1', []).filter(r => String(r.id).startsWith('ivt-NM-')).length;
        }""")
        dat('đã đồng bộ mua hàng từ ivt' in tb_std_mua.lower() and nm_std >= 3,
            'Standard nút Đồng bộ IVT ở Mua hàng vẫn chạy và lấy được phiếu', (tb_std_mua[:100], nm_std))

        # Standard Kiểm kê 5-1-10
        toi_hash(pg3, '#/app/kho/5-1-10', 'Kiểm kê số lượng')
        pg3.wait_for_selector('.page-voucher .ds-nut-dong-bo')
        pg3.locator('.page-voucher .ds-nut-dong-bo').click()
        pg3.wait_for_selector('.hdb-hop')
        dat(pg3.locator('.hdb-tieu-de').inner_text().strip() == 'Đồng bộ kiểm kê từ IVT',
            'Standard Kiểm kê mở hộp đồng bộ cũ')
        pg3.locator('[data-hd="hdbNut"]').click()
        pg3.wait_for_selector('.tb', timeout=15000)
        tb_std_kk = pg3.locator('.tb').inner_text()
        pg3.locator('.tb button:has-text("Đóng")').click()
        kk_std = pg3.evaluate("""async () => {
            const dx = await import('/src/ui/generic/daXoa.ts');
            return dx.apKhoPhieu('kho/5-1-10', []).filter(r => String(r.id).startsWith('ivt-KK-')).length;
        }""")
        dat('phiếu vào sổ' in tb_std_kk.lower() and kk_std >= 3,
            'Standard nút Đồng bộ IVT ở Kiểm kê vẫn chạy và lấy được phiếu', (tb_std_kk[:100], kk_std))
        ctx3.close()
        b.close()
    return kq


def main():
    t0 = time.monotonic()

    def chay(fn):
        ts = time.monotonic()
        res = fn()
        return res, time.monotonic() - ts

    with ThreadPoolExecutor(max_workers=3) as pool:
        f1 = pool.submit(chay, nhom_1_ui)
        f2 = pool.submit(chay, nhom_2_pro_luong)
        f3 = pool.submit(chay, nhom_3_khoa_so_va_std)
        r1, t1 = f1.result()
        r2, t2 = f2.result()
        r3, t3 = f3.result()
        tat_ca = r1 + r2 + r3
    print(f'Thời gian: tổng={time.monotonic() - t0:.1f}s (nhom1={t1:.1f}s, nhom2={t2:.1f}s, nhom3={t3:.1f}s)')

    loi = []
    for ten, ok, thuc, dung in tat_ca:
        if ok:
            print(f'[PASS] {ten}')
        else:
            chi = ''
            if thuc is not None or dung is not None:
                chi = f' (thấy={thuc!r}' + (f', đúng={dung!r})' if dung is not None else ')')
            print(f'[FAIL] {ten}{chi}')
            loi.append(f'{ten}{chi}')

    if loi:
        print(f'{len(tat_ca) - len(loi)}/{len(tat_ca)} đạt. LỖI ({len(loi)}):')
        for x in loi:
            print(' -', x)
        sys.exit(1)
    print(f'{len(tat_ca)} ca. Không có lỗi.')


if __name__ == '__main__':
    main()
