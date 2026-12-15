# 03. PHÂN TÍCH YÊU CẦU HỆ THỐNG

## 3.1. Yêu cầu chức năng (Functional Requirements)

Mọi chức năng liệt kê dưới đây đều được đối chiếu trực tiếp từ mã nguồn thực tế trong `src/`.

### A. Quản lý công việc (Task Management)
- **FR-T01 — Tạo công việc mới:** Tạo công việc từ nút `Add Task` trên Header, phím tắt `N`, menu của từng nhóm (`GroupMenu`), nút `+` trong `SmartListPage`, `CalendarPage`, `KanbanPage`, `TimelinePage`, `MatrixPage`, `TagsPage`. Cho phép thiết lập: tiêu đề, mô tả, nhóm/trạng thái, độ ưu tiên (`none`, `low`, `medium`, `high`), ngày bắt đầu, hạn hoàn thành, gắn nhiều thẻ (`tagIds`), thêm nhiều việc con (`subtasks`), đánh dấu ghim (`pinned`), đưa vào Inbox (`inInbox`), đánh dấu hoàn thành (`completed`), đánh dấu Quan trọng (`isImportant`) và Khẩn cấp (`isUrgent`). *(Chứng minh: `src/components/group/task/task-form.jsx`, `src/pages/todo/useTodoLogic.jsx`)*.
- **FR-T02 — Chỉnh sửa công việc:** Mở modal `TaskForm` ở chế độ sửa để cập nhật toàn bộ các trường của công việc, bao gồm cả chuyển sang nhóm khác qua trường `status`. *(Chứng minh: `useTodoLogic.jsx` dòng 410–415, 451–477)*.
- **FR-T03 — Xóa công việc:** Xóa công việc khỏi nhóm; hỗ trợ hộp thoại xác nhận `SweetAlert2` nếu bật cài đặt `confirmBeforeDelete`. *(Chứng minh: `useTodoLogic.jsx` dòng 591–618)*.
- **FR-T04 — Hoàn thành / Khôi phục công việc:** Bật/tắt trạng thái hoàn thành (`toggleTaskComplete`), tự động ghi nhận `completedAt` (ISO timestamp) khi hoàn thành và xóa `completedAt` khi khôi phục. *(Chứng minh: `MemoryRepository.js` dòng 343–359, `SmartTaskRow`, `KanbanPage`, `MatrixPage`)*.
- **FR-T05 — Thay đổi nhóm / trạng thái công việc:** Di chuyển công việc sang nhóm khác thông qua thẻ `<select>` trên `TaskItem`, `SmartTaskRow`, `KanbanPage` hoặc kéo-thả giữa các cột trên `KanbanPage`. *(Chứng minh: `moveTaskToGroup` trong `MemoryRepository.js` dòng 312–341)*.
- **FR-T06 — Ghim công việc:** Đánh dấu ghim (`toggleTaskPin`) để đẩy công việc lên đầu danh sách khi sắp xếp mặc định và các kiểu sắp xếp khác trong `sortTasks`. *(Chứng minh: `task-selectors.js` dòng 258–260)*.
- **FR-T07 — Quản lý việc con (Subtasks):** Thêm/xóa subtask ngay trong `TaskForm` và tick hoàn thành từng subtask trực tiếp tại `SmartTaskRow`. *(Chứng minh: `task-form.jsx` dòng 139–181, `smart-task-row.jsx` dòng 243–274)*.
- **FR-T08 — Tìm kiếm công việc và nhóm:** Tìm kiếm theo từ khóa qua thanh Header (`/search?q=...`), khớp tên nhóm và khớp nhiều trường của công việc (tiêu đề, mô tả, tên nhóm, độ ưu tiên, tên thẻ, trạng thái hoàn thành), kèm bộ lọc phụ theo độ ưu tiên, trạng thái hoàn thành và thẻ ngay trên trang kết quả. *(Chứng minh: `src/pages/search/index.jsx`, `src/utils/task-selectors.js` dòng 294–317)*.

### B. Danh sách thông minh (Smart Lists)
Hệ thống dùng chung `SmartListPage` (`src/pages/smart-list/index.jsx`) cho 6 đường dẫn:
- **FR-SL01 — Inbox (`/inbox`):** Hiển thị công việc chưa hoàn thành có `inInbox === true` hoặc thuộc nhóm có `type === "inbox"`.
- **FR-SL02 — Today (`/today`):** Hiển thị công việc chưa hoàn thành có ngày hiệu lực (`dueDate || startDate`) là hôm nay, **kèm khu vực riêng hiển thị các công việc quá hạn (`Overdue`)**.
- **FR-SL03 — Tomorrow (`/tomorrow`):** Hiển thị công việc chưa hoàn thành có ngày hiệu lực là ngày mai.
- **FR-SL04 — Next 7 Days (`/next-7-days`):** Hiển thị công việc chưa hoàn thành có ngày hiệu lực nằm trong khoảng `[hôm nay, hôm nay + 7 ngày]`.
- **FR-SL05 — All Tasks (`/all-tasks`):** Tổng hợp toàn bộ công việc từ tất cả các nhóm.
- **FR-SL06 — Completed (`/completed`):** Hiển thị các công việc đã hoàn thành (mặc định sắp xếp `completed_desc` — mới hoàn thành trước).
- **FR-SL07 — Thanh công cụ lọc/sắp xếp nhanh (`TaskToolbar`):** Lọc theo độ ưu tiên, theo thẻ và sắp xếp theo 5 tiêu chí (`Pinned First`, `Priority High → Low`, `Due Date Earliest`, `Title A → Z`, `Group`).

### C. Quản lý nhóm (Group Management)
- **FR-G01 — Xem bảng các nhóm (`/home`):** Hiển thị danh sách các nhóm theo lưới (`1` cột mobile, `2` cột tablet `md`, `4` cột desktop `lg`) kèm danh sách công việc bên trong từng nhóm (`GroupList` → `GroupItem` → `TaskList` → `TaskItem`).
- **FR-G02 — Thêm nhóm mới:** Mở modal `GroupForm` từ nút `+` cuối bảng nhóm, Sidebar hoặc Quick Actions trên Header.
- **FR-G03 — Đổi tên / Sửa nhóm:** Qua menu 3 chấm (`GroupMenu`) trên từng card nhóm.
- **FR-G04 — Xóa nhóm:** Xóa nhóm và toàn bộ công việc nằm trong nhóm đó (có xác nhận nếu bật `confirmBeforeDelete`).
- **FR-G05 — Khôi phục nhóm mặc định (`resetAllGroups`):** Đưa danh sách nhóm và công việc về 6 nhóm mặc định (`defaultGroups`: `To do`, `In progress`, `Complete`, `Animal`, `Zoo`, `Name`).
- **FR-G06 — Chọn nhanh nhóm từ Sidebar:** Bấm vào tên nhóm ở Sidebar sẽ chuyển về `/home` (nếu đang ở route khác) và tự động cuộn mượt tới card nhóm đó.

### D. Quản lý thẻ và bộ lọc (Tags & Custom Filters)
- **FR-TG01 — Quản lý Tags (`/tags`):** Tạo thẻ (tên, chọn màu từ 8 màu mẫu `TAG_COLORS` hoặc `<input type="color">` bất kỳ), sửa thẻ, xóa thẻ (khi xóa thẻ, ứng dụng đồng thời gỡ `tagId` khỏi tất cả công việc mà không xóa công việc), xem số lượng task theo từng thẻ và lọc danh sách task gắn thẻ tương ứng.
- **FR-TG02 — Tạo nhanh Tag trong TaskForm:** Nút `+ New Tag` ngay bên trong form tạo/sửa công việc (`TaskForm`) giúp tạo tag mới và tự động gắn vào task đang soạn.
- **FR-F01 — Lọc đa điều kiện (`/filters`):** Kết hợp đồng thời 7 điều kiện: từ khóa, trạng thái hoàn thành, hạn hoàn thành (`all`, `overdue`, `today`, `tomorrow`, `next7days`, `no_date`), mức độ ưu tiên (chọn nhiều), chỉ việc ghim (`pinnedOnly`), nhóm (chọn nhiều), thẻ (chọn nhiều), cùng tùy chọn sắp xếp.
- **FR-F02 — Lưu / Sửa / Áp dụng / Xóa bộ lọc tùy chỉnh:** Lưu cấu hình điều kiện hiện tại thành `CustomFilter` có tên riêng, áp dụng lại bằng 1 cú nhấp chuột, cập nhật hoặc xóa.

### E. Lịch và quản lý thời gian / năng suất
- **FR-C01 — Lịch (`/calendar`):** 3 chế độ xem (`Month`, `Week`, `Day`), điều hướng tiến/lùi/Hôm nay, ẩn/hiện việc đã xong, tạo việc nhanh vào ngày đang chọn, danh sách việc của ngày đang chọn, danh sách việc chưa lên lịch (`Unscheduled Tasks`) với nút gán nhanh ngày (`Set Date`) và **kéo-thả công việc vào ô ngày** (giữ nguyên độ dài khoảng ngày `span` nếu task có cả `startDate` và `dueDate`).
- **FR-K01 — Bảng Kanban (`/kanban`):** Mỗi nhóm là một cột Kanban; hỗ trợ lọc theo từ khóa, ưu tiên, thẻ, trạng thái; hoàn thành/ghim/sửa/xóa/chuyển nhóm; **kéo-thả thẻ công việc giữa các cột nhóm**.
- **FR-TL01 — Dòng thời gian (`/timeline`):** 3 thang thời gian (`Day` = 7 ngày, `Week` = 14 ngày, `Month` = các ngày trong tháng), vẽ thanh công việc theo khoảng `[startDate, dueDate]` (nét đứt trái/phải nếu thiếu `startDate` hoặc `dueDate`), nút `Jump to date` cho task nằm ngoài cửa sổ hiện tại, và danh sách việc chưa lên lịch kèm nút `Schedule Today`.
- **FR-P01 — Pomodoro (`/pomodoro`):** 3 chế độ (`Focus` 25p, `Short Break` 5p, `Long Break` 15p), vòng tròn tiến độ SVG, Bắt đầu/Tạm dừng/Tiếp tục/Đặt lại, liên kết phiên tập trung với một công việc chưa hoàn thành, tự động đếm chu kỳ và chuyển sang `Long Break` sau `longBreakInterval` chu kỳ (mặc định 4), tùy chọn thời lượng, tự động chuyển phiên (`autoSwitch`), âm thanh (`soundEnabled`), thông báo trình duyệt (`notificationsEnabled`), thống kê nhanh và lịch sử phiên hoàn thành.
- **FR-H01 — Theo dõi thói quen (`/habits`):** Tạo/sửa/xóa thói quen (tên, mục tiêu, mô tả, tần suất `daily` hoặc `custom` chọn thứ trong tuần, màu đại diện), đánh dấu hoàn thành theo từng ngày (nút `Mark Today`, lưới 7 ngày tuần hiện tại, và lịch sử theo từng tháng), tự động tính `currentStreak`, `bestStreak`, `totalCompleted`, `completionRate`.
- **FR-M01 — Ma trận Eisenhower (`/matrix`):** Phân chia công việc thành 4 góc phần tư dựa trên `isImportant` và `isUrgent` (`Q1: Do First`, `Q2: Schedule`, `Q3: Delegate`, `Q4: Later / Eliminate`), lọc theo nhóm/thẻ/trạng thái, thêm task trực tiếp vào từng góc phần tư, đổi góc phần tư bằng dropdown hoặc **kéo-thả giữa 4 ô ma trận**.

### F. Thống kê (`/statistics`)
- **FR-ST01 — Thẻ KPI tổng quan:** Tổng công việc, Đã hoàn thành (+ còn lại), Quá hạn, Tỷ lệ hoàn thành (%), Thời gian tập trung Pomodoro (+ số phiên), Tỷ lệ thói quen trung bình (+ chuỗi cao nhất).
- **FR-ST02 — Biểu đồ phân tích (Recharts):**
  - Biểu đồ cột xếp chồng: Công việc theo Nhóm (`incomplete` + `completed`).
  - Biểu đồ tròn (Donut PieChart): Công việc theo Độ ưu tiên.
  - Biểu đồ cột xu hướng hoàn thành theo Ngày / Tuần / Tháng (dựa trên `completedAt` trong khoảng thời gian `7d`, `30d`, `month`, `all`).
  - Biểu đồ cột số phút tập trung Pomodoro theo ngày.
  - Danh sách thanh tiến độ chi tiết từng thói quen.

### G. Cài đặt và tùy biến (`/settings`)
- **FR-S01 — Cài đặt chung:** Tên ứng dụng (`appName`), ngôn ngữ (`en` / `vi`), định dạng ngày (`MMM D, YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`), ngày đầu tuần (`Monday` / `Sunday`), xác nhận trước khi xóa (`confirmBeforeDelete`).
- **FR-S02 — Giao diện (`Appearance`):** Chế độ `Light` / `Dark` / `System` và 6 màu chủ đạo (`Blue`, `Indigo`, `Emerald`, `Rose`, `Amber`, `Violet`).
- **FR-S03 — Cài đặt công việc & Pomodoro:** Độ ưu tiên mặc định khi tạo task, hiển thị việc đã xong trong Calendar & Timeline, quyền thông báo trình duyệt, thời lượng Pomodoro & chu kỳ nghỉ dài, `autoSwitch`, `soundEnabled`.
- **FR-S04 — Phím tắt bàn phím:** Bật/tắt toàn bộ phím tắt (`N`, `/`, `G + H/I/T/C/K/S`, `Esc`).
- **FR-S05 — Khôi phục tất cả cài đặt (`Reset All Settings`).**

---

## 3.2. Yêu cầu phi chức năng (Non-Functional Requirements)

| Nhóm yêu cầu | Phân tích từ mã nguồn thực tế |
| :--- | :--- |
| **Khả năng sử dụng (Usability)** | Hỗ trợ song ngữ Anh/Việt đầy đủ qua `TRANSLATIONS` (`src/constants/i18n.js`), có badge đếm số lượng trực tiếp trên Sidebar, phím tắt điều hướng nhanh (`useKeyboardShortcuts`), phản hồi SweetAlert2 rõ ràng và trạng thái rỗng (Empty State) có nút hành động dẫn hướng ở mọi trang. |
| **Tính đáp ứng (Responsiveness)** | Sử dụng Tailwind CSS responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`): Sidebar cố định có thể thu gọn (`w-[72px]`/`w-64`) trên màn hình `lg+` và chuyển thành drawer trượt phủ màn hình trên `< lg`; lưới nhóm chuyển 1 → 2 → 4 cột; Kanban/Calendar/Timeline có `overflow-x-auto` để không vỡ layout trên màn hình nhỏ. |
| **Hiệu năng giao diện** | Áp dụng `React.lazy` + `Suspense` cho 13/14 route, chia `manualChunks` trong `vite.config.js`, dùng `useMemo`/`useCallback` cho các phép lọc/thống kê nặng (`flattenTasks`, `filterTasks`, `calculateHabitStats`), và **Optimistic UI** giúp giao diện cập nhật tức thì trước khi Promise của Repository hoàn tất. |
| **Khả năng bảo trì & Tái sử dụng** | Tách module rõ ràng: `Button`, `Modal`, `SmartTaskRow`, `TaskToolbar`, `GroupItem`, `TaskItem` tái sử dụng trên nhiều trang; logic định dạng ngày, lọc/sắp xếp task, tính thống kê thói quen gom về `src/utils/`. |
| **Quản lý trạng thái & Độ tin cậy** | Mọi thay đổi bất đồng bộ đi qua `useMutationTracker` (khóa theo `lockKey` và `entityKeys` tránh double-submit hoặc thao tác trên item đang bị xóa) kết hợp `useOptimisticState` (lưu `confirmedRef` + `pendingOpsRef` để **rollback** chính xác khi lỗi). |
| **Khả năng mở rộng** | Tách 6 hợp đồng Repository (`src/repositories/contracts/`) và factory `getRepositories(driver)` để có thể thay `MemoryRepository` bằng driver khác (như API hoặc lưu trữ trình duyệt) ở tương lai. |
| **Tính nhất quán giao diện** | Thống nhất bảng màu Slate/Blue, kích thước bo góc (`rounded-xl`, `rounded-lg`), biến CSS `--app-accent` và quy tắc Dark Mode tập trung trong `src/index.css`. |
| **Giới hạn bảo mật & lưu trữ hiện tại** | Không có xác thực người dùng, không truyền dữ liệu qua mạng; mọi dữ liệu chỉ tồn tại cục bộ trong phiên bộ nhớ trình duyệt. |
