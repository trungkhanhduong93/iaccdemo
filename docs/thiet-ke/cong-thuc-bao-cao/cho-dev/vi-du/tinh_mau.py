"""Bộ tính tham chiếu cho công thức báo cáo. Đọc để hiểu cách tính, chạy để xem 18 ca test.

    python tinh_mau.py            chạy mọi ca, in ĐẠT hoặc SAI
    python tinh_mau.py 05         chạy ca 05, in cả bảng số

Chỉ dùng thư viện có sẵn của Python 3.9 trở lên. Bản này duyệt từng bút toán cho dễ đọc;
máy chủ thật phải gom sổ cái bằng SQL trước, xem mục 5 của CHO-DEV.md.
"""
import calendar
import json
import math
import re
import sys
from datetime import date, timedelta
from pathlib import Path

GOC = Path(__file__).resolve().parent
SO_CAI = json.loads((GOC / "so-cai.json").read_text(encoding="utf-8"))
DAU_NAM = date.fromisoformat(SO_CAI["dauNam"])


# ---------- 1. Khung ngày ----------

def lui_thang(d, n):
    y, m = divmod(d.year * 12 + d.month - 1 - n, 12)
    return date(y, m + 1, min(d.day, calendar.monthrange(y, m + 1)[1]))


def ky_truoc(tu, den):
    """Kỳ liền trước, cùng độ dài. Kỳ tròn tháng thì lùi theo tháng, kỳ lẻ thì lùi theo ngày."""
    if tu.day == 1 and (den + timedelta(1)).day == 1:
        so_thang = (den.year - tu.year) * 12 + den.month - tu.month + 1
        return lui_thang(tu, so_thang), tu - timedelta(1)
    return tu - (den - tu) - timedelta(1), tu - timedelta(1)


def khung_phat_sinh(khoang, tu, den):
    if khoang == "trongKy":
        return tu, den
    if khoang == "luyKe":
        return DAU_NAM, den
    if khoang == "kyTruoc":
        return ky_truoc(tu, den)
    # cungKyNamTruoc: kỳ tròn tháng thì ngày cuối vẫn là cuối tháng (28/02 hay 29/02)
    cuoi_thang = (den + timedelta(1)).day == 1
    den2 = lui_thang(den, 12)
    if cuoi_thang:
        den2 = den2.replace(day=calendar.monthrange(den2.year, den2.month)[1])
    return lui_thang(tu, 12), den2


def ngay_chot_so_du(moc, tu, den):
    """Số dư tính hết ngày này."""
    return {
        "dauNam": DAU_NAM - timedelta(1),
        "dauKy": tu - timedelta(1),
        "cuoiKy": den,
        "dauKyTruoc": ky_truoc(tu, den)[0] - timedelta(1),
        "cuoiKyTruoc": tu - timedelta(1),
    }[moc]


# ---------- 2. Lấy số từ sổ cái ----------

def khop_dau_so(tk, ds):
    return any(d and tk.startswith(d) for d in ds)


def khop_loc(dong, loc):
    """Các cột nối bằng VÀ, các mã trong một cột nối bằng HOẶC. pd = loại trừ; dòng không có mã thì qua được pd."""
    for cot, dk in (loc or {}).items():
        if not dk["ma"]:
            continue
        co = dong.get(cot) in dk["ma"]
        if co == bool(dk.get("pd")):
            return False
    return True


def tinh_thanh_phan(tp, tu, den, nhom=None):
    """Trả {mã nhóm: số}. Không có nhóm thì mọi số nằm ở khoá ''."""
    ng, dau, ra = tp["nguon"], tp["dau"], {}

    def cong(ma, so):
        ra[ma] = ra.get(ma, 0) + dau * so

    if ng["loai"] == "giaTri":
        cong("", tp.get("giaTri") or 0)
        return ra

    if ng["loai"] == "phatSinh":
        a, b = khung_phat_sinh(ng["khoang"], tu, den)
        chinh, doi = ("no", "co") if ng["ben"] == "no" else ("co", "no")
        du = tp.get("doiUng")
        for bt in SO_CAI["butToan"]:
            if not a <= date.fromisoformat(bt["ngay"]) <= b:
                continue
            if not khop_dau_so(bt[chinh], tp["tk"]) or not khop_loc(bt, tp.get("loc")):
                continue
            if du and khop_dau_so(bt[doi], du["tk"]) != (du["kieu"] == "chi"):
                continue
            cong(bt.get(nhom) or "" if nhom else "", bt["tien"])
        return ra

    # Số dư: gom theo tài khoản, hoặc theo (tài khoản, đối tượng), rồi mới bỏ phần âm
    chot = ngay_chot_so_du(ng["moc"], tu, den)
    theo_dt = ng["loai"] == "soDuDoiTuong"
    gom = {}  # khoá bù trừ -> {mã nhóm: Nợ trừ Có}

    def ghi(tk, dong, so):
        if khop_dau_so(tk, tp["tk"]) and khop_loc(dong, tp.get("loc")):
            o = gom.setdefault((tk, dong.get("dt") or "") if theo_dt else tk, {})
            ma = (dong.get(nhom) or "") if nhom else ""
            o[ma] = o.get(ma, 0) + so

    for d in SO_CAI["soDuDau"]:
        ghi(d["tk"], d, d["no"] - d["co"])
    for bt in SO_CAI["butToan"]:
        if date.fromisoformat(bt["ngay"]) <= chot:
            ghi(bt["no"], bt, bt["tien"])
            ghi(bt["co"], bt, -bt["tien"])
    ben = 1 if ng["ben"] == "no" else -1
    for o in gom.values():
        if ben * sum(o.values()) > 0:
            for ma, so in o.items():
                cong(ma, ben * so)
    return ra


# ---------- 3. Biểu thức ----------

TU_VUNG = re.compile(r"\s*(?:(\[[^\]]+\])|(\d+(?:\.\d+)?)|([A-Za-z]\w*)|(<>|<=|>=|[=<>])|([-+*/();,×÷−]))")
DOI_DAU = {"×": "*", "÷": "/", "−": "-", ",": ";"}
HAM = {
    "IF": lambda a: a[1] if a[0] else a[2],
    "AND": lambda a: int(all(a)),
    "OR": lambda a: int(any(a)),
    "ABS": lambda a: abs(a[0]),
    "ROUND": lambda a: math.floor(a[0] * 10 ** int(a[1] if len(a) > 1 else 0) + 0.5) / 10 ** int(a[1] if len(a) > 1 else 0),
    "MIN": min,
    "MAX": max,
}
SO_SANH = {
    "=": lambda a, b: a == b, "<>": lambda a, b: a != b, "<": lambda a, b: a < b,
    ">": lambda a, b: a > b, "<=": lambda a, b: a <= b, ">=": lambda a, b: a >= b,
}


def phan_tich(chuoi):
    """Biến chuỗi thành cây. Không dùng eval. Trả (cây, danh sách mã được nhắc)."""
    tu, i, nhac = [], 0, []
    chuoi = chuoi.rstrip()
    while i < len(chuoi):
        m = TU_VUNG.match(chuoi, i)
        if not m:
            raise ValueError(f'ký tự lạ ở "{chuoi[i:i + 6]}"')
        i = m.end()
        ref, so, ten, ss, dau = m.groups()
        tu.append(("ref", ref[1:-1].strip()) if ref else ("so", float(so)) if so else ("ten", ten.upper()) if ten
                  else ("ss", ss) if ss else ("dau", DOI_DAU.get(dau, dau)))
    vt = [0]

    def xem(*gt):
        return vt[0] < len(tu) and tu[vt[0]][0] in ("dau", "ss") and tu[vt[0]][1] in gt

    def lay():
        if vt[0] >= len(tu):
            raise ValueError("biểu thức sai cú pháp")
        vt[0] += 1
        return tu[vt[0] - 1]

    def hai_ngoi(con, *phep):
        trai = con()
        while xem(*phep):
            p = lay()[1]
            trai = (p, trai, con())
        return trai

    def so_sanh():
        return hai_ngoi(cong_tru, *SO_SANH)

    def cong_tru():
        return hai_ngoi(nhan_chia, "+", "-")

    def nhan_chia():
        return hai_ngoi(don, "*", "/")

    def dong_ngoac():
        if not xem(")"):
            raise ValueError("thiếu dấu đóng ngoặc")
        lay()

    def don():
        loai, gt = lay()
        if (loai, gt) == ("dau", "-"):
            return ("am", don())
        if (loai, gt) == ("dau", "+"):
            return don()
        if (loai, gt) == ("dau", "("):
            trong = so_sanh()
            dong_ngoac()
            return trong
        if loai == "so":
            return ("so", gt)
        if loai == "ten" and gt in HAM and xem("("):
            lay()
            ts = [so_sanh()]
            while xem(";"):
                lay()
                ts.append(so_sanh())
            dong_ngoac()
            return ("ham", gt, ts)
        if loai in ("ref", "ten"):
            nhac.append(gt)
            return ("ref", gt)
        raise ValueError("biểu thức sai cú pháp")

    cay = so_sanh()
    if vt[0] < len(tu):
        raise ValueError("biểu thức sai cú pháp")
    return cay, nhac


def tinh_cay(cay, tra):
    loai = cay[0]
    if loai == "so":
        return cay[1]
    if loai == "ref":
        return tra(cay[1])
    if loai == "am":
        return -tinh_cay(cay[1], tra)
    if loai == "ham":
        return HAM[cay[1]]([tinh_cay(x, tra) for x in cay[2]])
    a, b = tinh_cay(cay[1], tra), tinh_cay(cay[2], tra)
    if loai in SO_SANH:
        return int(SO_SANH[loai](a, b))
    return a + b if loai == "+" else a - b if loai == "-" else a * b if loai == "*" else (a / b if b else 0)


def xep_thu_tu(phu_thuoc):
    """Xếp để dòng được nhắc tính trước. Gặp vòng thì trả chuỗi mã của vòng."""
    xong, dang, thu_tu = set(), [], []

    def tham(ma):
        if ma in xong or ma not in phu_thuoc:
            return None
        if ma in dang:
            return dang[dang.index(ma):] + [ma]
        dang.append(ma)
        for ke in phu_thuoc[ma]:
            vong = tham(ke)
            if vong:
                return vong
        dang.pop()
        xong.add(ma)
        thu_tu.append(ma)
        return None

    for ma in phu_thuoc:
        vong = tham(ma)
        if vong:
            return None, vong
    return thu_tu, None


# ---------- 4. Tính cả báo cáo ----------

def tinh_bao_cao(mau, tu, den):
    """Trả {"giaTri": {id dòng: {mã cột: số}}, "tach": {id dòng: [...]}, "loi": [...]}."""
    dong, cot_so = mau["dong"], [c for c in mau["cot"] if c["kieu"] == "dong"]
    cot_pt = {c["ma"]: c for c in mau["cot"] if c["kieu"] == "phepTinh"}
    theo_ma, loi = {}, []
    for d in dong:
        if d.get("ma"):
            if d["ma"] in theo_ma:
                loi.append(f"Mã chỉ tiêu {d['ma']} bị trùng.")
            theo_ma.setdefault(d["ma"], d)

    cay_dong = {}
    for d in dong:
        if d["kieu"] == "tong":
            cay_dong[d["ma"]] = phan_tich(d["bieuThuc"])
            for ma in dict.fromkeys(cay_dong[d["ma"]][1]):
                if ma not in theo_ma:
                    loi.append(f"Dòng {d['ma']} nhắc mã {ma}, báo cáo không có mã này.")
    thu_tu, vong = xep_thu_tu({m: n for m, (_, n) in cay_dong.items()})
    if vong:
        loi.append(f"Vòng tính: {' → '.join(vong)}.")
    cay_cot = {m: phan_tich(c["bieuThuc"]) for m, c in cot_pt.items()}
    thu_tu_cot, vong = xep_thu_tu({m: [x.split(":")[0] for x in n] for m, (_, n) in cay_cot.items()})
    if vong:
        loi.append(f"Vòng tính cột: {' → '.join(vong)}.")
    if loi:
        return {"giaTri": {}, "tach": {}, "loi": loi}

    so = {d["id"]: {} for d in dong}
    cat = lambda d, v: 0 if d.get("amVe0") and v is not None and v < 0 else v
    thang = f"{den:%Y-%m}"

    def tinh_dong_tong(cot):
        for ma in thu_tu:
            v = tinh_cay(cay_dong[ma][0], lambda r: so[theo_ma[r]["id"]].get(cot) or 0)
            so[theo_ma[ma]["id"]][cot] = v

    # Bước 1: cột số, dòng lấy từ sổ cái và dòng nhập tay. Bước 2: dòng tổng, theo thứ tự phụ thuộc
    for c in cot_so:
        for d in dong:
            if d["kieu"] == "chiTiet":
                tp = [t for t in d.get("thanhPhan", []) if t["cot"] == c["ma"]]
                so[d["id"]][c["ma"]] = cat(d, sum(sum(tinh_thanh_phan(t, tu, den).values()) for t in tp))
            elif d["kieu"] == "nhapTay":
                so[d["id"]][c["ma"]] = cat(d, d.get("nhapTay", {}).get(c["ma"], {}).get(thang))
            elif d["kieu"] == "tieuDe":
                so[d["id"]][c["ma"]] = None
        for ma in thu_tu:
            d = theo_ma[ma]
            so[d["id"]][c["ma"]] = cat(d, tinh_cay(cay_dong[ma][0], lambda r: so[theo_ma[r]["id"]].get(c["ma"]) or 0))

    # Bước 3: cột phép tính
    def o_cot(ma_cot, dong_nay):
        def tra(r):
            if ":" in r:
                cot, ma = (x.strip() for x in r.split(":"))
                return so[theo_ma[ma]["id"]].get(cot) or 0
            return dong_nay.get(r) or 0
        v = tinh_cay(cay_cot[ma_cot][0], tra)
        return v * 100 if cot_pt[ma_cot].get("dinhDang") == "phanTram" else v

    for mc in thu_tu_cot:
        cong_don = cot_pt[mc].get("congDon") and cot_pt[mc].get("dinhDang") != "phanTram"
        for d in dong:
            if d["kieu"] == "tieuDe":
                so[d["id"]][mc] = None
            elif not (cong_don and d["kieu"] == "tong"):
                so[d["id"]][mc] = o_cot(mc, so[d["id"]])
        if cong_don:
            tinh_dong_tong(mc)

    # Bước 4: tách dòng có Field nhóm. Số của chỉ tiêu ở `so` không đổi
    tach = {}
    for d in dong:
        if d["kieu"] != "chiTiet" or not d.get("nhom"):
            continue
        bang = {}
        for c in cot_so:
            gop = {}
            for t in d.get("thanhPhan", []):
                if t["cot"] == c["ma"]:
                    for ma, v in tinh_thanh_phan(t, tu, den, d["nhom"]).items():
                        gop[ma] = gop.get(ma, 0) + v
            if d.get("amVe0") and sum(gop.values()) < 0:
                continue
            for ma, v in gop.items():
                if v:
                    bang.setdefault(ma, {})[c["ma"]] = v
        dm = SO_CAI["danhMuc"].get(d["nhom"], [])
        ten, vi_tri = dict(dm), {m: i for i, (m, _) in enumerate(dm)}
        tach[d["id"]] = []
        for ma in sorted(bang, key=lambda m: (m == "", vi_tri.get(m, 10 ** 6), m)):
            o = {c["ma"]: bang[ma].get(c["ma"], 0) for c in cot_so}
            for mc in thu_tu_cot:
                o[mc] = o_cot(mc, o)
            tach[d["id"]].append({"ma": ma, "ten": ten.get(ma, ma) if ma else d["ten"], "giaTri": o})
    return {"giaTri": so, "tach": tach, "loi": []}


# ---------- 5. Chạy ca test ----------

def lech(mong, that, duong=""):
    if isinstance(mong, dict):
        return [x for k, v in mong.items() for x in lech(v, (that or {}).get(k, "thiếu"), f"{duong}/{k}")]
    if isinstance(mong, list):
        if not isinstance(that, list) or len(mong) != len(that):
            return [f"{duong}: mong {mong}, ra {that}"]
        return [x for i, v in enumerate(mong) for x in lech(v, that[i], f"{duong}/{i}")]
    if isinstance(mong, (int, float)) and isinstance(that, (int, float)):
        return [] if abs(mong - that) < 0.001 else [f"{duong}: mong {mong:,}, ra {that:,}"]
    return [] if mong == that else [f"{duong}: mong {mong}, ra {that}"]


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    chon, hong = sys.argv[1:], 0
    ds = json.loads((GOC / "ca-test.json").read_text(encoding="utf-8"))
    for ca in ds:
        if chon and ca["id"] not in chon:
            continue
        mau = ca.get("mau") or json.loads((GOC / ca["mauFile"]).read_text(encoding="utf-8"))
        kq = tinh_bao_cao(mau, date.fromisoformat(ca["ky"]["tu"]), date.fromisoformat(ca["ky"]["den"]))
        theo_ma = {d["ma"]: kq["giaTri"].get(d["id"]) for d in mau["dong"] if d.get("ma")}
        sai = lech(ca.get("ketQua", {}), theo_ma) + lech(ca.get("tach", {}), kq["tach"]) + lech(ca.get("loi", []), kq["loi"])
        hong += bool(sai)
        print(f"{'SAI ' if sai else 'ĐẠT '} ca {ca['id']}: {ca['ten']}")
        for s in sai:
            print("      ", s)
        if chon:
            for ma, o in theo_ma.items():
                print("      ", ma, o)
    print(f"\n{len(ds) if not chon else len(chon)} ca, {hong} sai")
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
