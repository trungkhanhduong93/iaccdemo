// Cờ bản dev: phần chỉ để thử (bảng Trạng thái thử) hiện ở bản mẫu, ẩn ở bản bán (T1213). Dựng bản bán: đặt VITE_BAN_BAN=1 lúc build.
export const BAN_DEV = import.meta.env.VITE_BAN_BAN !== '1'
