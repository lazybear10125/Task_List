# 08. CHI TIẾT CHỨC NĂNG VÀ KIỂM CHỨNG HIỆN TRẠNG

Tài liệu này phân loại trung thực trạng thái triển khai của từng tính năng trong mã nguồn `src/` theo 4 nhóm:
1. **Đã triển khai và xác minh qua đọc mã nguồn + build/lint.**
2. **Đã triển khai nhưng có hạn chế / hành vi đặc biệt / chưa hoàn hảo.**
3. **Mã nguồn tồn đọng / chưa dùng (Legacy/Unused).**
4. **Chưa triển khai (thuộc định hướng tương lai hoặc chưa tích hợp).**

---

## 8.1. Bảng đối chiếu chức năng theo từng phân hệ

| Phân hệ | Chức năng cụ thể | Trạng thái | File thực thi chính | Ghi chú kiểm chứng từ mã nguồn |
| :--- | :--- | :--- | :--- | :--- |
| **Workspace & Layout** | Bootstrap tải dữ liệu ban đầu + màn hình Loading/Retry | Đã triển khai | `TodoContext.jsx`, `bootstrap-gate.jsx` | Tải song song 6 repo qua `Promise.all`; có chống race condition bằng `bootstrapSeqRef`. |
| **Layout** | Sidebar desktop thu gọn + tooltip & Mobile drawer | Đã triển khai | `sidebar.jsx`, `main-layout.jsx` | Responsive ở breakpoint `lg` (`1024px`). |
| **Layout** | Header tìm kiếm, Quick Add Task, Quick Actions, Profile shortcut | Đã triển khai | `header.jsx`, `useHeaderLogic.jsx` | Tích hợp `react-hook-form`, phím `/` focus vào ô tìm kiếm. |
| **Nhóm (Groups)** | Xem lưới nhóm, thêm, sửa, xóa nhóm, khôi phục mặc định | Đã triển khai | `group-*.jsx`, `useTodoLogic.jsx`, `MemoryRepository.js` | Validate 1–20 ký tự, chống trùng tên, xác nhận xóa tùy chọn. |
| **Nhóm (Groups)** | Chọn nhóm từ Sidebar cuộn mượt tới card nhóm | Đã triển khai | `sidebar.jsx`, `TodoContext.jsx`, `pages/todo/index.jsx` | Dùng `requestAnimationFrame` + `window.scrollTo` bù trừ `80px` header. |
| **Công việc (Tasks)** | Thêm / Sửa / Xóa task qua Modal `TaskForm` | Đã triển khai | `task-form.jsx`, `task-schema.js`, `useTodoLogic.jsx` | Validate Zod (tiêu đề 1–20, mô tả 1–50, không trùng tên, ngày hợp lệ). |
| **Công việc (Tasks)** | Chuyển nhóm, hoàn thành/khôi phục, ghim, subtasks | Đã triển khai | `smart-task-row.jsx`, `task-item.jsx`, `MemoryRepository.js` | Lưu ý: trên trang `/home`, `TaskItem` chỉ hiện tiêu đề, mô tả, sửa, xóa, chuyển nhóm; không hiện checkbox hoàn thành, ghim, ngày hay tag. |
| **Smart Lists** | 6 danh sách thông minh (`Inbox`, `Today`, `Tomorrow`, `Next 7 Days`, `All Tasks`, `Completed`) + khu vực Overdue ở `Today` | Đã triển khai | `pages/smart-list/index.jsx`, `task-selectors.js`, `task-toolbar.jsx` | Hỗ trợ lọc ưu tiên/thẻ và 5 kiểu sắp xếp. |
| **Tìm kiếm** | Tìm nhóm & task theo từ khóa `?q=...` + lọc phụ | Đã triển khai | `pages/search/index.jsx`, `task-selectors.js` | Khớp tên nhóm, tiêu đề, mô tả, ưu tiên, tag và status keywords tiếng Anh. |
| **Thẻ (Tags)** | CRUD thẻ màu, gỡ thẻ khỏi task khi xóa, tạo nhanh trong `TaskForm` | Đã triển khai | `pages/tags/index.jsx`, `useTagsLogic.js`, `task-form.jsx` | `createTagSchema` có trong `src/schema/` nhưng chưa gắn vào form (đang validate bằng `useTagsLogic`). |
| **Bộ lọc** | Lọc 7 điều kiện + CRUD bộ lọc tùy chỉnh | Đã triển khai | `pages/filters/index.jsx`, `useFiltersLogic.js` | `sortBy` không được lưu vào `CustomFilter.conditions`. |
| **Lịch (Calendar)** | Xem Tháng/Tuần/Ngày, thêm task vào ngày, kéo-thả đổi ngày, gán ngày việc chưa lên lịch | Đã triển khai | `pages/calendar/index.jsx`, `date-utils.js` | State `showCompleted` cục bộ khởi tạo từ `settings.showCompletedTasks` lúc mount, chỉnh trên trang Calendar không ghi ngược vào `settings`. |
| **Kanban** | Cột theo nhóm, lọc cột, kéo-thả task giữa các nhóm | Đã triển khai | `pages/kanban/index.jsx` | Dùng HTML5 Drag & Drop API (`text/task-id`). |
| **Timeline** | Thang Day/Week/Month, vẽ thanh task theo grid, nút Jump to date & Schedule Today | Đã triển khai | `pages/timeline/index.jsx`, `task-selectors.js` | Thanh task hỗ trợ chỉ có `startDate` hoặc chỉ có `dueDate` (viền nét đứt). |
| **Pomodoro** | Đếm ngược 3 chế độ, liên kết task, chu kỳ Long Break, âm thanh Web Audio, Notification, thống kê & lịch sử | Đã triển khai | `pages/pomodoro/index.jsx`, `usePomodoroLogic.js` | Timer giữ trong `TodoContext` nên vẫn chạy khi đổi route; mất khi đóng/reload tab. |
| **Habit Tracker** | CRUD thói quen (`daily` / `custom` thứ), tick tuần & lịch sử tháng, tính streak & tỷ lệ | Đã triển khai | `pages/habits/index.jsx`, `useHabitsLogic.js`, `habit-utils.js` | Chặn tick ngày tương lai; chỉ chọn trong 8 màu `TAG_COLORS` (không có color picker tự do như Tags). |
| **Eisenhower Matrix** | 4 góc phần tư, lọc, kéo-thả & dropdown đổi góc phần tư, thêm nhanh vào từng góc | Đã triển khai | `pages/matrix/index.jsx` | Đồng bộ trực tiếp với `isImportant` & `isUrgent` của Task. |
| **Thống kê** | 6 KPI + 4 biểu đồ Recharts + tiến độ thói quen | Đã triển khai | `pages/statistics/index.jsx` | 3 KPI/biểu đồ đầu tính trên mọi task; biểu đồ xu hướng hoàn thành, Pomodoro & số lượt tick habit lọc theo `dateRange`. |
| **Cài đặt** | Ngôn ngữ `en`/`vi`, Light/Dark/System, 6 Accent Color, Date Format, First Day of Week, Pomodoro, Shortcuts, Reset All | Đã triển khai | `pages/settings/index.jsx`, `useSettingsLogic.js`, `i18n.js` | Chỉ lưu trong RAM của phiên hiện tại (`themeSessionNotice` đã cảnh báo rõ trên UI). |
| **Xử lý lỗi & Optimistic** | Optimistic UI, khóa thao tác trùng, Rollback, chuẩn hóa mã lỗi HTTP giả lập | Đã triển khai (mức mô phỏng) | `useOptimisticState.js`, `useMutationTracker.js`, `error-mapper.js`, `MemoryRepository.js` | Lỗi HTTP/mạng chỉ xuất hiện khi kích hoạt `__MEMORY_REPO_SIMULATOR__` hoặc `options.simulator`. |

---

## 8.2. Các thành phần mã nguồn tồn đọng / chưa kết nối

1. **`MenuProp` (`src/components/header/menu/menu-prop.jsx`, `index.jsx`):** Thành phần drawer menu cũ trước khi có `Sidebar`, hiện không được import ở bất kỳ file nào.
2. **`useScrollHeader` (`src/hooks/useScrollHeader.js`):** Hook ẩn header theo cuộn trang, hiện không được import ở bất kỳ file nào (`Header` dùng `sticky top-0`).
3. **Code dư thừa trong `useHeaderLogic.jsx`:** Hàm `handleResetGroups`, state `isMenuOpen`, `handleOpenMenu`, `handleCloseMenu`, `filteredGroups`, `isGroupNotFound` không còn được `Header` sử dụng (`Header` dùng `resetAllGroups` từ `TodoContext`).
4. **Schema chưa nối UI:** `tagSchema` / `createTagSchema` (`src/schema/tag-schema.js`) và `createCustomFilterSchema` (`src/schema/filter-schema.js`) đã được export trong `src/schema/index.js` nhưng chưa dùng với `react-hook-form` ở `TagsPage` và `FiltersPage`.
5. **Chú thích cũ trong `PAGE_META` (`src/constants/navigation.js`):** Còn các thuộc tính `phase: "Phase 3..6"` và `description: "... will be implemented in Phase ..."` dù toàn bộ tính năng đã được xây dựng xong.

---

## 8.3. Các chức năng CHƯA triển khai trong ứng dụng Frontend (`src/`)

- **Lưu trữ bền vững phía Client:** Chưa có `localStorage`, `sessionStorage`, `IndexedDB`.
- **Kết nối Backend / REST API:** Chưa có `HttpApiRepository`, chưa có `fetch`/`axios` gọi tới máy chủ nào trong `src/`.
- **Xác thực & Phân quyền (Authentication / Authorization):** Chưa có màn hình Đăng nhập, Đăng ký, JWT token hay quản lý đa người dùng.
- **Kiểm thử tự động Frontend:** Chưa có unit test, integration test hay E2E test (Vitest/Jest/Playwright) trong `src/`.
- **Xuất/Nhập dữ liệu (Export/Import JSON/CSV) hoặc Kéo-thả sắp xếp thứ tự task trong cùng 1 nhóm/cột.**
