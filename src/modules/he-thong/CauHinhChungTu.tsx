// Cấu hình kế toán, tab Chứng từ (PhuongXT): chọn loại chứng từ ở cột trái như cột nhóm báo cáo; giữa là tuỳ chọn, phải là cách đánh số.
// Mỗi loại lưu riêng: màn xem chỉ hiện thành phần có bật theo thứ tự 1, 2, 3...; bấm Sửa cách đặt để đặt lại đầy đủ. Chỉ có trên bản web.
import { useMemo, useState } from 'react'
import { useSession } from '../../app/session'
import { Card } from '../../ui/Page'
import { Select } from '../../ui/Dropdown'
import { CUA_HANG, HOM_NAY } from '../../data/mock'
import {
  CAU_HINH_CT_MAC_DINH, DS_NGAN, DS_RESET, THU_TU_GOC, TEN_THANH_PHAN, chuanHoaDanhSo, cungKyDanhSo, danhSoMacDinh, dsThanhPhan, ghepDanhSo,
  type CauHinhCt, type DanhSoCt, type ThanhPhan,
} from '../../app/cau-hinh-ct'
import { dsLoaiCt, type LoaiCt } from '../../app/ds-loai-ct'

const MAU: Record<ThanhPhan | 'sep', string> = { tt: 'tt', ch: 'ch', nam: 'nam', thang: 'thang', ngay: 'ngay', stt: 'stt', ht: 'ht', sep: 'sep' }
const RESET_TEN = { ngay: 'ngày', thang: 'tháng', nam: 'năm' } as const
const tenNgan = (v: string) => DS_NGAN.find(n => n.v === v)?.t ?? 'Không'

/** Giá trị mô tả của một thành phần ở màn xem */
function moTa(c: DanhSoCt, m: ThanhPhan) {
  switch (m) {
    case 'tt': return c.tienTo
    case 'ch': return 'Mã cửa hàng, ví dụ Q1'
    case 'nam': return c.namDang === 'YYYY' ? '4 chữ số, ví dụ 2026' : '2 chữ số, ví dụ 26'
    case 'thang': return '2 chữ số, ví dụ 10'
    case 'ngay': return '2 chữ số, ví dụ 07'
    case 'stt': return 'Tăng dần theo từng chứng từ'
    case 'ht': return c.hauTo
  }
}

function Vi({ c, ngay, maCh, stt }: { c: DanhSoCt; ngay: Date; maCh: string; stt: number }) {
  return <>{ghepDanhSo(c, ngay, maCh, stt).map((p, i) => <span key={i} className={`cct-m cct-m-${MAU[p.m]}`}>{p.t}</span>)}</>
}

export function CauHinhChungTu() {
  const { s, set, toast } = useSession()
  const nhoms = useMemo(() => dsLoaiCt(), [])
  const tat = useMemo(() => nhoms.flatMap(n => n.ds), [nhoms])
  const [chon, setChon] = useState(tat[0]?.k ?? '')
  const l: LoaiCt = tat.find(x => x.k === chon) ?? tat[0]
  const cauDaLuu: CauHinhCt = { ...CAU_HINH_CT_MAC_DINH, ...s.cauHinhCt?.[s.donVi]?.[l.k] }
  const dsDaLuu: DanhSoCt = s.danhSoCt?.[s.donVi]?.[l.k] ?? danhSoMacDinh(l.tt)
  const [sua, setSua] = useState<Record<string, { cau: CauHinhCt; ds: DanhSoCt } | undefined>>({})
  const nhap = sua[l.k]
  const cau = nhap?.cau ?? cauDaLuu
  const ds = nhap?.ds ?? dsDaLuu
  const doiCau = (p: Partial<CauHinhCt>) => setSua(x => ({ ...x, [l.k]: { cau: { ...cau, ...p }, ds } }))
  const doiDs = (p: Partial<DanhSoCt>) => setSua(x => ({ ...x, [l.k]: { cau, ds: { ...ds, ...p } } }))
  const doiTp = (m: ThanhPhan, k: 'on' | 'ord' | 'ngan', v: boolean | number | string) => doiDs({ [k]: { ...ds[k], [m]: v } } as Partial<DanhSoCt>)
  const luu = () => {
    const chuan = chuanHoaDanhSo(ds)
    set({
      cauHinhCt: { ...s.cauHinhCt, [s.donVi]: { ...s.cauHinhCt?.[s.donVi], [l.k]: cau } },
      danhSoCt: { ...s.danhSoCt, [s.donVi]: { ...s.danhSoCt?.[s.donVi], [l.k]: chuan } },
    })
    setSua(x => ({ ...x, [l.k]: undefined }))
    toast(`Đã lưu cấu hình ${l.ten}, thứ tự đã đánh lại từ 1`)
  }
  const daChinh = (k: string) => Boolean(s.danhSoCt?.[s.donVi]?.[k] || s.cauHinhCt?.[s.donVi]?.[k])
  const ngayMau = HOM_NAY
  const tenCh = CUA_HANG[0]?.ten ?? ''
  const kyMoi = ds.reset === 'ngay' ? new Date(2026, 9, 8) : ds.reset === 'thang' ? new Date(2026, 10, 1) : ds.reset === 'nam' ? new Date(2027, 0, 1) : null
  const nhanKy = ds.reset === 'ngay' ? 'Sang ngày 08/10/2026' : ds.reset === 'thang' ? 'Sang tháng 11, ngày 01/11/2026' : 'Sang năm 2027, ngày 01/01/2027'
  const ch2 = CUA_HANG[1]?.id ?? 'q5'
  const vd: [string, Date, string, number][] = [
    [`Chứng từ đầu tiên, ${CUA_HANG[0]?.ngan ?? ''}, 07/10/2026`, ngayMau, (CUA_HANG[0]?.id ?? 'q1').toUpperCase(), 1],
    ['Chứng từ thứ hai, cùng cửa hàng, cùng ngày', ngayMau, (CUA_HANG[0]?.id ?? 'q1').toUpperCase(), 2],
    ['Cửa hàng ' + (CUA_HANG[1]?.ngan ?? '') + ', cùng ngày', ngayMau, ch2.toUpperCase(), ds.on.ch ? 1 : 3],
    [kyMoi ? `${nhanKy}, số về 1` : 'Sang kỳ mới, số vẫn tiếp tục', kyMoi ?? new Date(2026, 10, 1), (CUA_HANG[0]?.id ?? 'q1').toUpperCase(), kyMoi ? 1 : ds.on.ch ? 3 : 4],
  ]
  void cungKyDanhSo
  const hien = dsThanhPhan(ds)
  // Nút bật tắt luôn đứng đầu hàng; màn xem cùng bố cục với màn sửa nhưng nút bị khoá
  const batTat = (dang: boolean, ten: string, on: (v: boolean) => void, goiY?: string) => (
    <label className="ch-gv-bat cct-bat"><input type="checkbox" className="bat-tat" checked={dang} disabled={!nhap} onChange={e => on(e.target.checked)} />
      <span>{ten}{goiY && <small>{goiY}</small>}</span></label>
  )
  const hangTp = (m: ThanhPhan, noiDung?: React.ReactNode) => {
    const bat = m === 'stt' || ds.on[m as Exclude<ThanhPhan, 'stt'>]
    return (
      <div className="cct-tp-dong" key={m}>
        <div className="cct-tp-ten">
          <input type="checkbox" className="bat-tat" checked={bat} disabled={m === 'stt'} aria-label={`Bật ${TEN_THANH_PHAN[m]}`}
            onChange={e => doiTp(m, 'on', e.target.checked)} />
          <i className={`cct-sw cct-m-${m}`} /><span>{TEN_THANH_PHAN[m]}{m === 'stt' && <small> (luôn có)</small>}</span>
        </div>
        <div className="cct-tp-nd">{noiDung}</div>
        {bat ? <input className="inp cct-ord" type="number" min={1} max={9} value={ds.ord[m]} aria-label={`Thứ tự hiển thị của ${TEN_THANH_PHAN[m]}`}
          onChange={e => doiTp(m, 'ord', Math.min(9, Math.max(1, Math.floor(Number(e.target.value)) || 1)))} /> : <span className="cct-lbl">Chưa bật</span>}
        <Select className="inp" value={ds.ngan[m]} aria-label={`Dấu ngăn sau ${TEN_THANH_PHAN[m]}`} disabled={!bat}
          onChange={e => doiTp(m, 'ngan', e.target.value)} ds={DS_NGAN.map(n => ({ v: n.v, t: n.t }))} />
      </div>
    )
  }

  return (
    <div className="cct" data-hd="cauHinhCt">
      <div className="cct-dang" role="status">
        <span className="cct-lbl">Đang thiết lập cho</span><b>{l.ten}</b>
        {l.kenh && <span className={`cct-chip cct-${l.kenh}`}>{l.kenh === 'tm' ? 'Tiền mặt' : 'Ngân hàng'}</span>}
        {l.auto && <span className="cct-chip cct-nh">Hệ thống tự sinh</span>}
        <span className="cct-gian" />
        {nhap
          ? <><button type="button" className="btn ghost" onClick={() => setSua(x => ({ ...x, [l.k]: undefined }))}>Huỷ</button>
            <button type="button" className="btn pri" data-hd="luuCt" onClick={luu}>Lưu</button></>
          : <button type="button" className="btn ghost" data-hd="suaCt" onClick={() => setSua(x => ({ ...x, [l.k]: { cau: cauDaLuu, ds: dsDaLuu } }))}>Sửa cách đặt</button>}
      </div>
      <div className="cct-luoi">
        <div className="cct-khung cct-rail-khung">
          <nav className="cct-rail" aria-label="Loại chứng từ">
            {nhoms.map(n => (
              <div key={n.nhom}>
                <h3><span>{n.nhom}</span><span>{n.ds.length}</span></h3>
                {n.ds.map(x => (
                  <button key={x.k} type="button" className={x.k === l.k ? 'on' : ''} aria-current={x.k === l.k ? 'true' : undefined} onClick={() => setChon(x.k)}>
                    <span className="cct-ten">{x.ten}</span><i className={`cct-cham${daChinh(x.k) ? ' co' : ''}`} title="Đã chỉnh so với mặc định" />
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <Card title={`Cấu hình chứng từ: ${l.ten}`}>
          <div className="cct-opts">
            {l.auto
              ? <p className="cct-lbl">Chứng từ do hệ thống tự sinh khi chạy nghiệp vụ cuối kỳ, luôn ghi sổ ngay. Chỉ cấu hình cách đánh số.</p>
              : <>
                {s.goi === 'PR' && batTat(cau.chuaGhiSo,'Chưa ghi sổ khi thêm mới', v => doiCau({ chuaGhiSo: v }), 'Thêm mới gắn nhãn Chưa ghi sổ, chưa lên sổ sách nào.')}
                {l.ly && batTat(cau.lyDo, 'Lý do nghiệp vụ hiện ở đầu phiếu', v => doiCau({ lyDo: v }))}
                {l.kho && batTat(cau.kho, `${l.kho} hiện ở đầu phiếu`, v => doiCau({ kho: v }))}
                {l.thue && batTat(cau.gomThue, 'Đơn giá mặc định bao gồm thuế', v => doiCau({ gomThue: v }), 'Không bật là thuế xuôi.')}
              </>}
          </div>
        </Card>

        <Card title={`Cách đánh số chứng từ: ${l.ten}`}>
          <div className="cct-ds">
            {nhap ? <>
              <section className="cct-sec">
                <h4>Thành phần của số chứng từ</h4>
                <p className="cct-lbl">Bật để thành phần có mặt trong số. Ô Thứ tự: số nhỏ hiện trước, số lớn hiện sau. Dấu ngăn đi kèm thành phần và dời theo thành phần đó.</p>
                <div className="cct-tp">
                  <div className="cct-tp-dong cct-tp-dau"><span>Thành phần</span><span /><span>Thứ tự</span><span>Dấu ngăn sau thành phần</span></div>
                  {hangTp('tt', <input className="inp code" value={ds.tienTo} maxLength={8} disabled={!ds.on.tt} aria-label="Tiền tố"
                    onChange={e => doiDs({ tienTo: e.target.value.toUpperCase().replace(/\s/g, '') })} />)}
                  {hangTp('ch', <span className="cct-lbl">Lấy mã cửa hàng vào số</span>)}
                  {hangTp('nam', <Select className="inp" value={ds.namDang} aria-label="Kiểu năm" disabled={!ds.on.nam} onChange={e => doiDs({ namDang: e.target.value as DanhSoCt['namDang'] })}
                    ds={[{ v: 'YY', t: '2 chữ số (26)' }, { v: 'YYYY', t: '4 chữ số (2026)' }]} />)}
                  {hangTp('thang')}
                  {hangTp('ngay')}
                  {hangTp('stt')}
                  {hangTp('ht', <input className="inp code" value={ds.hauTo} maxLength={8} placeholder="Không có" disabled={!ds.on.ht} aria-label="Hậu tố"
                    onChange={e => doiDs({ hauTo: e.target.value.toUpperCase().replace(/\s/g, '') })} />)}
                </div>
              </section>
              <section className="cct-sec">
                <h4>Số thứ tự</h4>
                <div className="cct-hai">
                  <div className="f"><label>Độ dài tối thiểu</label>
                    <input className="inp" type="number" min={1} max={10} value={ds.doDai} aria-label="Độ dài tối thiểu"
                      onChange={e => doiDs({ doDai: Math.min(10, Math.max(1, Math.floor(Number(e.target.value)) || 1)) })} /></div>
                  <div className="f"><label>Số thứ tự về 1</label>
                    <Select className="inp" value={ds.reset} aria-label="Số thứ tự về 1" onChange={e => doiDs({ reset: e.target.value as DanhSoCt['reset'] })} ds={DS_RESET} /></div>
                </div>
                <p className="cct-lbl">Số thứ tự có tối thiểu {ds.doDai} chữ số, thiếu thì chèn số 0 bên trái (số 7 thành {String(7).padStart(ds.doDai, '0')}).</p>
              </section>
            </> : (
              <section className="cct-sec">
                <h4>Cách đánh số đã lưu</h4>
                <p className="cct-lbl">Chỉ hiện các thành phần có bật, theo thứ tự hiển thị. Dấu ngăn đi kèm từng thành phần.</p>
                <ol className="cct-ol">
                  {hien.map((m, i) => (
                    <li key={m}><span className="cct-no">{i + 1}</span>
                      <span><i className={`cct-sw cct-m-${m}`} /> {TEN_THANH_PHAN[m]}</span>
                      <span className={m === 'tt' || m === 'ht' ? 'code' : ''}>{moTa(ds, m)}</span>
                      <span className="cct-lbl">{i < hien.length - 1 ? `Dấu ngăn: ${tenNgan(ds.ngan[m])}` : 'Thành phần cuối'}</span></li>
                  ))}
                </ol>
                <h4 className="cct-sub-h">Số thứ tự</h4>
                <div className="cct-hai cct-hai-xem">
                  <div className="f"><label>Độ dài tối thiểu</label><b>{ds.doDai} chữ số</b><small className="cct-lbl">Thiếu thì chèn số 0 bên trái (số 7 thành {String(7).padStart(ds.doDai, '0')})</small></div>
                  <div className="f"><label>Số thứ tự về 1</label><b>{DS_RESET.find(r => r.v === ds.reset)?.t}</b>
                    <small className="cct-lbl">{ds.reset === 'khong' ? 'Số tăng liên tục, không quay về 1' : `Sang ${RESET_TEN[ds.reset]} mới thì số thứ tự quay về 1`}</small></div>
                </div>
              </section>
            )}
            <section className="cct-sec">
              <h4>Ví dụ</h4>
              <div className="cct-vd">
                <span className="cct-lbl">Chứng từ đầu tiên, cửa hàng {tenCh}, ngày 07/10/2026</span>
                <div className="cct-big code"><Vi c={ds} ngay={ngayMau} maCh={(CUA_HANG[0]?.id ?? 'q1').toUpperCase()} stt={1} /></div>
                <div className="cct-chuthich">
                  {[...new Set(ghepDanhSo(ds, ngayMau, 'Q1', 1).filter(p => p.m !== 'sep').map(p => p.m as ThanhPhan))].map(m => (
                    <span key={m}><i className={`cct-sw cct-m-${m}`} />{TEN_THANH_PHAN[m]}</span>))}
                </div>
              </div>
              <table className="tbl cct-bang">
                <thead><tr><th>Trường hợp</th><th>Số chứng từ</th></tr></thead>
                <tbody>{vd.map(([t, ng, ch, st]) => <tr key={t}><td>{t}</td><td className="code"><Vi c={ds} ngay={ng} maCh={ch} stt={st} /></td></tr>)}</tbody>
              </table>
            </section>
          </div>
        </Card>
      </div>
    </div>
  )
}

void THU_TU_GOC
