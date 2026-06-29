# Tính học phí

## 1. Định nghĩa buổi tính phí

Một buổi được tính phí khi:
1. `session.status = 'completed'`
2. `attendance.status IN ('present', 'late')` — mặc định
3. (Tùy chọn) `attendance.status = 'excused'` nếu `app_settings.excused_counts_as_billable = 1`

## 2. Công thức

```
Số buổi tính phí = COUNT(buổi thỏa điều kiện trên trong kỳ)
Đơn giá = FeeOverride(student, class) ?? ClassFee(class)
Học phí kỳ = Số buổi × Đơn giá
Công nợ = SUM(học phí các kỳ) − SUM(payments)
```

## 3. Case study

### Case 1 — Học viên thường
- Lớp IELTS: 200.000đ/buổi
- Tháng 6: 8 buổi present → **1.600.000đ**

### Case 2 — Giảm giá 20%
- `FeeOverride`: 160.000đ/buổi, lý do "học sinh cũ"
- 8 buổi present → **1.280.000đ**

### Case 3 — Học 2 lớp
- Lớp A: 4 buổi × 200k = 800k
- Lớp B: 4 buổi × 150k = 600k
- Tổng tháng: **1.400.000đ**

### Case 4 — Vắng có phép
- 6 present + 2 excused (không tính phí) → 6 × 200k = **1.200.000đ**

### Case 5 — Buổi hủy
- Buổi `cancelled` → không tính dù đã điểm danh

## 4. Thanh toán
- Ghi `Payment` khi nhận tiền (có thể trả một phần)
- Công nợ = tích lũy − đã thu
