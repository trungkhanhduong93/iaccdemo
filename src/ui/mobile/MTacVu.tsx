import { useEffect, useMemo, useState, type FC } from 'react'
import { Link } from 'react-router-dom'
import type { ScreenProps } from '../../modules/types'
import { tenMan } from '../../app/registry'
import { useSession } from '../../app/session'
import { anNgoaiGoi, coTrongGoi } from '../../app/plan'
import { CUA_HANG, KY_KHOA_SO, KY_MO, kyTruoc } from '../../data/mock'
import { daKhoaSoPh } from '../../app/khoa-so'
import type { KyTs } from '../../data/tai-san'
import { lanTinh, loiTinh, thangTinhMoiNhat, theCuaCh, useTaiSan } from '../../modules/tscd/kho-ts'
import { ketQuaThang, tinhKhauHao, type KqTinh } from '../../modules/tscd/sinh-kh'
import { money } from '../format'
import { Icon } from '../Icon'
import { MChon, type MChonMuc } from './MChon'
import { KIEM } from '../../modules/tong-hop/CuoiKy'

export const MTacVu: FC<ScreenProps> = ({ sc, mod }) => {
  const isKiemTra = sc.code === '10.1.4' || sc.slug === '10-1-4'
  const isKhoaSo = sc.code === '10.1.6' || sc.slug === '10-1-6'
  const isTinhKh = sc.code === '7.1.3' || sc.slug === '7-1-3'

  if (isKiemTra) {
    return <MTacVuKiemTra sc={sc} mod={mod} />
  }
  if (isKhoaSo) {
    return <MTacVuKhoaSo sc={sc} mod={mod} />
  }
  if (isTinhKh) {
    return <MTacVuTinhKh sc={sc} mod={mod} />
  }
  return <MTacVuChung sc={sc} mod={mod} />
}

/** Màn 10.1.4: Kiểm tra cuối kỳ */
function MTacVuKiemTra({ sc }: ScreenProps) {
  const { toast } = useSession()
  const [dangChay, setDangChay] = useState(false)

  const onThucHien = () => {
    setDangChay(true)
    setTimeout(() => {
      setDangChay(false)
      toast('Đã kiểm tra lại 7 mục')
    }, 600)
  }

  const soDat = KIEM.filter(k => k[0] === 'ok').length
  const soCanhBao = KIEM.filter(k => k[0] === 'warn').length
  const soLoi = KIEM.filter(k => k[0] === 'err').length

  return (
    <div className="m-tacvu">
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Kết quả kiểm tra</div>
        <div className="m-tacvu-mota">
          Lúc 07/10/2026 09:30 · Kỳ {KY_KHOA_SO.thang}/{KY_KHOA_SO.nam}
        </div>
        <div className="m-tacvu-pills">
          <span className="m-tacvu-pill ok">{soDat} đạt</span>
          <span className="m-tacvu-pill warn">{soCanhBao} cảnh báo</span>
          <span className="m-tacvu-pill err">{soLoi} lỗi</span>
        </div>
      </div>

      <div className="m-tacvu-kt-ds">
        {KIEM.map(([k, b, sub, to]) => (
          <div key={b} className="m-tacvu-kt-dong">
            <div className="m-tacvu-kt-trai">
              <span className={`m-tacvu-kt-cham ${k}`} />
              <div className="m-tacvu-kt-info">
                <span className="m-tacvu-kt-ten">{b}</span>
                <span className="m-tacvu-kt-sub">{sub}</span>
              </div>
            </div>
            <div className="m-tacvu-kt-phai">
              <span className={`m-tacvu-badge ${k}`}>
                {k === 'ok' ? 'Đạt' : k === 'warn' ? 'Cảnh báo' : 'Cần xử lý'}
              </span>
              <Link to={to} className="m-tacvu-kt-link" title={`Xem ${b}`}>
                <span>Xem</span>
                <Icon n="chevr" className="ic sm" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="m-tacvu-day">
        <button
          type="button"
          className="m-tacvu-btn-thuc-hien btn acc"
          disabled={dangChay}
          onClick={onThucHien}
        >
          <Icon n={dangChay ? 'refresh' : 'refresh'} className="ic sm" />
          <span>{dangChay ? 'Đang kiểm tra…' : 'Thực hiện kiểm tra lại'}</span>
        </button>
      </div>
    </div>
  )
}

/** Màn 10.1.6: Khoá sổ kỳ kế toán */
function MTacVuKhoaSo({ sc }: ScreenProps) {
  const { s, toast } = useSession()
  const [khoa, setKhoa] = useState(false)
  const [moChon, setMoChon] = useState(false)
  const [kyChon, setKyChon] = useState(`Tháng ${KY_KHOA_SO.thang}/${KY_KHOA_SO.nam}`)

  const coKiem = coTrongGoi('10.1.4', s.goi)
  const coKc = coTrongGoi('10.1.5', s.goi)

  const buoc: [string, string, string, boolean][] = [
    ['done', 'Đồng bộ đủ dữ liệu bán hàng tháng 9', '30/30 ngày từ FABi', true],
    ['done', 'Đối soát doanh thu với sổ', 'Khớp 100%', true],
    ['now', 'Tính giá vốn cuối kỳ', 'Chưa chạy bản chính thức', true],
    ['', 'Phân bổ CCDC, chi phí trả trước', '6 khoản phân bổ', true],
    ['', 'Kiểm tra cuối kỳ', coKiem ? '1 lỗi, 1 cảnh báo' : 'Có từ gói Pro', coKiem],
    ['', 'Kết chuyển lãi lỗ', coKc ? 'Kết chuyển 632, 642, 511 sang 911' : 'Có từ gói Pro', coKc],
  ]

  const dsBuoc = anNgoaiGoi(s.goi) ? buoc.filter(b => b[3]) : buoc

  const dsKy: MChonMuc[] = [
    { k: 'Tháng 9/2026', ten: 'Tháng 9/2026', moTa: 'Khoá sổ đến 30/09/2026' },
    { k: 'Tháng 10/2026', ten: 'Tháng 10/2026', moTa: 'Khoá sổ đến 31/10/2026' },
    { k: 'Tháng 11/2026', ten: 'Tháng 11/2026', moTa: 'Khoá sổ đến 30/11/2026' },
    { k: 'Tháng 12/2026', ten: 'Tháng 12/2026', moTa: 'Khoá sổ đến 31/12/2026' },
  ]

  const onBatKhoa = () => {
    if (khoa) {
      setKhoa(false)
      toast('Đã mở khoá kỳ 9/2026')
    } else {
      setKhoa(true)
      toast('Đã khoá sổ kỳ 9/2026')
    }
  }

  const lichSu = [
    ...(khoa ? [{ ky: '9/2026', viec: 'Khoá sổ', ai: s.ten, luc: '07/10/2026' }] : []),
    { ky: '8/2026', viec: 'Khoá sổ', ai: 'Trần Thu Hà', luc: '05/09/2026' },
    { ky: '7/2026', viec: 'Mở khoá, lý do: bổ sung hoá đơn điện', ai: 'Trần Thu Hà', luc: '12/08/2026' },
    { ky: '7/2026', viec: 'Khoá sổ', ai: 'Trần Thu Hà', luc: '06/08/2026' },
  ]

  return (
    <div className="m-tacvu">
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Kỳ khoá sổ & Trạng thái</div>
        <div className="m-tacvu-cd-ds">
          <div className="m-tacvu-cd-dong" onClick={() => setMoChon(true)}>
            <span className="m-tacvu-cd-nhan">Chọn kỳ khoá</span>
            <div className="m-tacvu-cd-tri">
              <span>{kyChon}</span>
              <Icon n="chevr" className="ic sm" />
            </div>
          </div>
          <div className="m-tacvu-cd-dong">
            <span className="m-tacvu-cd-nhan">Trạng thái</span>
            <span className={`m-tacvu-badge ${khoa ? 'err' : 'ok'}`}>
              {khoa ? 'Đã khoá' : 'Đang mở'}
            </span>
          </div>
        </div>
        <div className={`m-tacvu-ks-note ${khoa ? 'ok' : 'warn'}`}>
          {khoa
            ? 'Kỳ 9/2026 đã khoá lúc 07/10/2026. Chứng từ trong kỳ không sửa được. Sai sót phát hiện sau thì lập bút toán điều chỉnh ở kỳ đang mở.'
            : 'Khoá sổ khi chưa làm đủ các bước thì báo cáo tài chính kỳ 9 có thể sai. Vẫn khoá được, hệ thống ghi lại người khoá và thời điểm.'}
        </div>
      </div>

      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Các bước khoá sổ {kyChon}</div>
        <div className="m-tacvu-bc-ds">
          {dsBuoc.map(([st, b, sub, ok]) => (
            <div key={b} className={`m-tacvu-bc-dong${!ok ? ' mo' : ''}`}>
              <span className={`m-tacvu-bc-ic ${khoa || st === 'done' ? 'ok' : st === 'now' ? 'now' : ''}`}>
                {(khoa || st === 'done') ? <Icon n="check" className="ic sm" /> : null}
              </span>
              <div className="m-tacvu-bc-info">
                <span className="m-tacvu-bc-ten">{b}</span>
                <span className="m-tacvu-bc-sub">{sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Lịch sử khoá sổ</div>
        <div className="m-tacvu-nk-ds">
          {lichSu.map((ls, idx) => (
            <div key={idx} className="m-tacvu-nk-dong">
              <div className="m-tacvu-nk-trai">
                <span className="m-tacvu-nk-nd">{ls.viec} kỳ {ls.ky}</span>
                <span className="m-tacvu-nk-luc">{ls.ai} · {ls.luc}</span>
              </div>
              <span className={`m-tacvu-badge ${ls.viec === 'Khoá sổ' ? 'err' : 'ok'}`}>
                {ls.viec}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="m-tacvu-day">
        <button
          type="button"
          className={`m-tacvu-btn-thuc-hien btn ${khoa ? '' : 'acc'}`}
          onClick={onBatKhoa}
        >
          <Icon n="lock" className="ic sm" />
          <span>{khoa ? 'Mở khoá kỳ' : `Khoá sổ ${kyChon}`}</span>
        </button>
      </div>

      <MChon
        mo={moChon}
        onDong={() => setMoChon(false)}
        tieuDe="Chọn kỳ khoá sổ"
        ds={dsKy}
        chon={kyChon}
        onChon={k => setKyChon(k)}
      />
    </div>
  )
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const kySo = (k: KyTs) => k.nam * 12 + k.thang
const fmtKy = (k: KyTs) => `${pad2(k.thang)}/${k.nam}`
const tenCh = (id: string) => CUA_HANG.find(c => c.id === id)?.ten ?? id
const ngayCuoiThang = (k: KyTs) => `${pad2(new Date(k.nam, k.thang, 0).getDate())}/${pad2(k.thang)}/${k.nam}`

/** Màn 7.1.3: Tính khấu hao TSCĐ trên điện thoại */
function MTacVuTinhKh(_props: ScreenProps) {
  const { s, toast } = useSession()
  const { ban } = useTaiSan()
  const [khoaLan, setKhoaLan] = useState(0)
  const [thang, setThang] = useState(KY_MO.thang)
  const [moChon, setMoChon] = useState(false)
  const [kq, setKq] = useState<KqTinh | null>(null)

  useEffect(() => {
    const on = () => setKhoaLan(x => x + 1)
    window.addEventListener('iacc-khoa-so', on)
    return () => window.removeEventListener('iacc-khoa-so', on)
  }, [])

  const k: KyTs = useMemo(() => ({ thang, nam: KY_MO.nam }), [thang])

  const thongTinCh = useMemo(() => {
    const ngayCuoi = ngayCuoiThang(k)
    return CUA_HANG.map(c => {
      const { du, thieu, sot } = theCuaCh(k, c.id)
      const lt = lanTinh(k, c.id)
      const khoa = daKhoaSoPh(ngayCuoi, c.id, ['ts'])
      const err = loiTinh(k, c.id)
      const duoc = !khoa && !err && (du.length > 0 || thieu.length > 0 || Boolean(lt))
      const tien = du.reduce((tong, x) => tong + x.tien, 0)
      let sub = ''
      if (khoa) sub = 'Đã khoá sổ'
      else if (err) sub = err
      else if (lt) sub = sot.length > 0 ? `${du.length} thẻ · ${money(tien)} đ · ${sot.length} thẻ chưa tính` : `${du.length} thẻ · ${money(tien)} đ · Đã tính`
      else if (du.length > 0) sub = `${du.length} thẻ · ${money(tien)} đ`
      else if (thieu.length > 0) sub = `${thieu.length} thẻ thiếu thông tin`
      else sub = 'Không có tài sản'
      return { c, du, thieu, sot, lt, khoa, err, duoc, tien, sub }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, ban, khoaLan])

  const dsHopLe = useMemo(
    () => thongTinCh.filter(x => x.du.length > 0 || x.thieu.length > 0 || Boolean(x.lt)),
    [thongTinCh],
  )
  const dsDuoc = useMemo(() => dsHopLe.filter(x => x.duoc), [dsHopLe])

  const [chon, setChon] = useState<string[]>(() =>
    dsDuoc.filter(x => !x.lt || x.sot.length > 0).map(x => x.c.id),
  )

  useEffect(() => {
    const uuTien = dsDuoc.filter(x => !x.lt || x.sot.length > 0)
    setChon((uuTien.length > 0 ? uuTien : dsDuoc).map(x => x.c.id))
  }, [thang, dsDuoc])

  const chonHopLe = chon.filter(id => dsDuoc.some(x => x.c.id === id))
  const chonSet = new Set(chonHopLe)
  const tongDuTinh = dsHopLe.filter(x => chonSet.has(x.c.id)).reduce((tong, x) => tong + x.tien, 0)

  const lyDoChan = useMemo(() => {
    if (dsDuoc.length > 0) return ''
    if (!dsHopLe.length) return 'Không có tài sản cần khấu hao trong tháng này.'
    const ngayCuoi = ngayCuoiThang(k)
    if (dsHopLe.every(x => daKhoaSoPh(ngayCuoi, x.c.id, ['ts']))) return `Đã khoá sổ tháng ${fmtKy(k)}.`
    const moiNhat = thangTinhMoiNhat()
    if (kySo(moiNhat) > kySo(k)) return `Xoá khấu hao tháng ${fmtKy(moiNhat)} trước.`
    const errDau = dsHopLe.find(x => x.err)?.err
    if (errDau) return errDau
    return `Tính khấu hao tháng ${fmtKy(kyTruoc(k))} trước.`
  }, [dsDuoc, dsHopLe, k])

  const daTinhDu =
    dsHopLe.length > 0 &&
    dsHopLe.every(x => (x.du.length === 0 || Boolean(x.lt)) && x.sot.length === 0)
  const coDaTinh = dsHopLe.some(x => Boolean(x.lt))
  const kqHien = kq && kq.k.thang === k.thang && kq.k.nam === k.nam ? kq : coDaTinh ? ketQuaThang(k) : null

  const dsKy: MChonMuc[] = Array.from({ length: KY_MO.thang }, (_, i) => {
    const m = KY_MO.thang - i
    return { k: String(m), ten: `Tháng ${m}/${KY_MO.nam}` }
  })

  const batTatCh = (id: string, duoc: boolean) => {
    if (!duoc) return
    setChon(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const onThucHien = () => {
    if (!chonHopLe.length) return
    const res = tinhKhauHao(k, chonHopLe, s.cheDo, s.ten)
    setKq(res)
    toast(`Đã tính khấu hao tháng ${fmtKy(k)}.`)
  }

  const tongTheKq = kqHien ? kqHien.tinh.reduce((a, r) => a + r.soThe, 0) : 0
  const tongTienKq = kqHien ? kqHien.tinh.reduce((a, r) => a + r.tien, 0) : 0

  return (
    <div className="m-tacvu">
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Kỳ tính khấu hao</div>
        <div className="m-tacvu-cd-ds">
          <div className="m-tacvu-cd-dong" onClick={() => setMoChon(true)}>
            <span className="m-tacvu-cd-nhan">Tháng (2026)</span>
            <div className="m-tacvu-cd-tri">
              <span>Tháng {thang}/{KY_MO.nam}</span>
              <Icon n="chevr" className="ic sm" />
            </div>
          </div>
          <div className="m-tacvu-cd-dong">
            <span className="m-tacvu-cd-nhan">Trạng thái</span>
            <span className={`m-tacvu-badge ${daTinhDu ? 'ok' : 'warn'}`}>
              {daTinhDu ? 'Đã tính đủ' : coDaTinh ? 'Tính một phần' : 'Chưa tính'}
            </span>
          </div>
        </div>
        {lyDoChan ? (
          <div className="m-tacvu-ks-note warn">{lyDoChan}</div>
        ) : (
          <div className="m-tacvu-ks-note">Xoá khấu hao làm trên máy tính.</div>
        )}
      </div>

      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Cửa hàng tính khấu hao</div>
        <div className="m-tacvu-bc-ds">
          {dsHopLe.map(x => {
            const daChon = chonSet.has(x.c.id)
            return (
              <div
                key={x.c.id}
                className={`m-tacvu-bc-dong${x.duoc ? '' : ' mo'}`}
                onClick={() => batTatCh(x.c.id, x.duoc)}
              >
                <span className={`m-tacvu-bc-ic ${daChon ? 'ok' : ''}`}>
                  {daChon ? <Icon n="check" className="ic sm" /> : null}
                </span>
                <div className="m-tacvu-bc-info">
                  <span className="m-tacvu-bc-ten">{x.c.ten}</span>
                  <span className="m-tacvu-bc-sub">{x.sub}</span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="m-tacvu-cd-ds">
          <div className="m-tacvu-cd-dong">
            <span className="m-tacvu-cd-nhan">Tổng tiền dự tính</span>
            <div className="m-tacvu-cd-tri">
              <b>{money(tongDuTinh)} đ</b>
            </div>
          </div>
        </div>
      </div>

      {kqHien && (
        <div className="m-tacvu-the">
          <div className="m-tacvu-the-tieu">Kết quả tháng {fmtKy(kqHien.k)}</div>
          <div className="m-tacvu-pills">
            <span className="m-tacvu-pill ok">{tongTheKq} thẻ</span>
            <span className="m-tacvu-pill ok">{money(tongTienKq)} đ</span>
            {kqHien.thieu.length > 0 && (
              <span className="m-tacvu-pill err">{kqHien.thieu.length} thẻ thiếu</span>
            )}
          </div>
          <div className="m-tacvu-nk-ds">
            {kqHien.tinh.map(r => (
              <div key={r.ch} className="m-tacvu-nk-dong">
                <div className="m-tacvu-nk-trai">
                  <span className="m-tacvu-nk-nd">{tenCh(r.ch)} · {r.so}</span>
                  <span className="m-tacvu-nk-luc">{r.soThe} thẻ</span>
                </div>
                <span className="m-tacvu-badge ok">{money(r.tien)} đ</span>
              </div>
            ))}
            {kqHien.thieu.map(t => (
              <div key={t.ma} className="m-tacvu-nk-dong">
                <div className="m-tacvu-nk-trai">
                  <span className="m-tacvu-nk-nd">{t.ma} · {t.ten}</span>
                  <span className="m-tacvu-nk-luc">{tenCh(t.ch)} · Thiếu: {t.thieu.join(', ')}</span>
                </div>
                <span className="m-tacvu-badge err">Thiếu</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {lyDoChan && (
        <div className="m-tacvu-the">
          <div className="m-tacvu-ks-note">Xoá khấu hao làm trên máy tính.</div>
        </div>
      )}

      <div className="m-tacvu-day">
        <button
          type="button"
          className="m-tacvu-btn-thuc-hien btn acc"
          disabled={Boolean(lyDoChan) || chonHopLe.length === 0}
          onClick={onThucHien}
        >
          <Icon n="play" className="ic sm" />
          <span>Thực hiện</span>
        </button>
      </div>

      <MChon
        mo={moChon}
        onDong={() => setMoChon(false)}
        tieuDe="Chọn tháng (2026)"
        ds={dsKy}
        chon={String(thang)}
        onChon={v => {
          setThang(Number(v))
          setKq(null)
        }}
      />
    </div>
  )
}

/** Màn tác vụ chung: kind === 'tool' */
function MTacVuChung({ sc }: ScreenProps) {
  const { toast } = useSession()
  const ten = tenMan(sc)
  const cfg = sc.tool ?? { mota: `${ten} cho kỳ kế toán đang chọn.`, nut: 'Thực hiện' }
  const [chay, setChay] = useState(false)

  const [caiDat, setCaiDat] = useState<[string, string][]>(
    () => cfg.caiDat ?? [['Kỳ áp dụng', 'Tháng 9/2026'], ['Cửa hàng', 'Tất cả cửa hàng']]
  )

  const [nhatKy, setNhatKy] = useState<[string, string, string][]>(
    () =>
      cfg.nhatKy ?? [
        ['30/09/2026 17:42', `${ten}, kỳ 9/2026`, 'Xong'],
        ['31/08/2026 18:05', `${ten}, kỳ 8/2026`, 'Xong'],
      ]
  )

  const [moChonKy, setMoChonKy] = useState(false)
  const [idxKy, setIdxKy] = useState<number | null>(null)

  const dsKyMacDinh: MChonMuc[] = [
    { k: 'Tháng 9/2026', ten: 'Tháng 9/2026' },
    { k: 'Tháng 8/2026', ten: 'Tháng 8/2026' },
    { k: 'Tháng 7/2026', ten: 'Tháng 7/2026' },
    { k: 'Quý 3/2026', ten: 'Quý 3/2026' },
    { k: 'Năm 2026', ten: 'Năm 2026' },
  ]

  const laTruongKy = (nhan: string) =>
    /kỳ|tháng|quý|năm|tuần/i.test(nhan)

  const onMoChon = (i: number) => {
    setIdxKy(i)
    setMoChonKy(true)
  }

  const onChonKy = (val: string) => {
    if (idxKy !== null) {
      setCaiDat(prev => {
        const copy: [string, string][] = [...prev]
        copy[idxKy] = [copy[idxKy][0], val]
        return copy
      })
    }
  }

  const onDoiGiaTri = (i: number, val: string) => {
    setCaiDat(prev => {
      const copy: [string, string][] = [...prev]
      copy[i] = [copy[i][0], val]
      return copy
    })
  }

  const onThucHien = () => {
    setChay(true)
    setTimeout(() => {
      setChay(false)
      toast(`${cfg.nut}: xong`)
      setNhatKy(prev => [
        ['Vừa xong', `${ten}, ${caiDat[0]?.[1] ?? 'kỳ 9/2026'}`, 'Xong'],
        ...prev,
      ])
    }, 1000)
  }

  return (
    <div className="m-tacvu">
      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Mô tả tác vụ</div>
        <div className="m-tacvu-lenh">
          <b>{cfg.nut}</b>
        </div>
        <p className="m-tacvu-mota">{cfg.mota}</p>
      </div>

      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Cài đặt tham số</div>
        <div className="m-tacvu-cd-ds">
          {caiDat.map(([l, v], i) => (
            laTruongKy(l) ? (
              <div key={l} className="m-tacvu-cd-dong" onClick={() => onMoChon(i)}>
                <span className="m-tacvu-cd-nhan">{l}</span>
                <div className="m-tacvu-cd-tri">
                  <span>{v}</span>
                  <Icon n="chevr" className="ic sm" />
                </div>
              </div>
            ) : (
              <div key={l} className="m-tacvu-cd-dong">
                <span className="m-tacvu-cd-nhan">{l}</span>
                <input
                  type="text"
                  className="m-tacvu-inp"
                  value={v}
                  onChange={e => onDoiGiaTri(i, e.target.value)}
                />
              </div>
            )
          ))}
          <button
            type="button"
            className="m-tacvu-btn-luu btn sm"
            onClick={() => toast('Đã lưu cài đặt')}
          >
            Lưu cài đặt
          </button>
        </div>
      </div>

      <div className="m-tacvu-the">
        <div className="m-tacvu-the-tieu">Lần chạy gần đây</div>
        <div className="m-tacvu-nk-ds">
          {nhatKy.map(([luc, nd, kq], i) => (
            <div key={i} className="m-tacvu-nk-dong">
              <div className="m-tacvu-nk-trai">
                <span className="m-tacvu-nk-nd">{nd}</span>
                <span className="m-tacvu-nk-luc">{luc}</span>
              </div>
              <span className={`m-tacvu-badge ${kq === 'Xong' ? 'ok' : kq.startsWith('Lỗi') ? 'err' : 'warn'}`}>
                {kq}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="m-tacvu-day">
        <button
          type="button"
          className="m-tacvu-btn-thuc-hien btn acc"
          disabled={chay}
          onClick={onThucHien}
        >
          <Icon n={chay ? 'refresh' : 'play'} className="ic sm" />
          <span>{chay ? 'Đang thực hiện…' : 'Thực hiện'}</span>
        </button>
      </div>

      <MChon
        mo={moChonKy}
        onDong={() => setMoChonKy(false)}
        tieuDe="Chọn kỳ áp dụng"
        ds={dsKyMacDinh}
        chon={idxKy !== null ? caiDat[idxKy]?.[1] : undefined}
        onChon={onChonKy}
      />
    </div>
  )
}
