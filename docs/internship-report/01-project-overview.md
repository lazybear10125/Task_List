# 01. TỔNG QUAN DỰ ÁN TODO_LIST (TASK_TODO)

## 1.1. Thông tin chung về dự án

Qua kiểm tra trực tiếp các tệp cấu hình gốc (`package.json`, `index.html`, `vite.config.js`, `src/repositories/repositoryFactory.js`, `src/pages/settings/index.jsx`), thông tin chính xác của dự án được xác định như sau:

| Thuộc tính | Giá trị thực tế trong mã nguồn | Nguồn xác minh |
| :--- | :--- | :--- |
| **Tên dự án / thư mục** | `Todo_List` | Thư mục gốc `/home/bear/Projects/Todo_List` |
| **Tên package (`name`)** | `task-todo` (`version: "0.0.0"`) | `package.json` (dòng 2–4) |
| **Tên hiển thị ứng dụng** | `Task_Todo` (mặc định trong `DEFAULT_SETTINGS.appName`; `<title>` tĩnh trong `index.html` là `Task-List`) | `src/repositories/memory/MemoryRepository.js` (dòng 61), `index.html` (dòng 6), `src/hooks/useSettingsLogic.js` (dòng 104) |
| **Phiên bản hiển thị UI** | `1.0.0` (ghi tĩnh ở mục About trong Settings, khác với `0.0.0` ở `package.json`) | `src/pages/settings/index.jsx` (dòng 598) |
| **Loại ứng dụng** | Single Page Application (SPA) — Web Application | `src/main.jsx`, `src/App.jsx`, `src/routes/app-router.jsx` |
| **Lĩnh vực** | Quản lý công việc và năng suất cá nhân (Personal Task & Productivity Management) | `src/constants/i18n.js` (dòng 485, 1001) |
| **Nền tảng** | Frontend (Client-side Web) | `src/` |
| **Ngôn ngữ lập trình** | JavaScript (ES Modules, JSX) | `package.json` (`"type": "module"`), `src/**/*.{js,jsx}` |
| **Framework / Thư viện UI** | React (`^19.3.1`) | `package.json` (dòng 17–18) |
| **Công cụ xây dựng** | Vite (`^8.3.6`, thực tế chạy `8.3.7`) | `package.json` (dòng 35), `vite.config.js` |
| **Hệ thống giao diện** | Tailwind CSS v4 (`^4.3.5`) qua `@tailwindcss/vite` | `package.json` (dòng 14, 23), `src/index.css` |
| **Kiến trúc quản lý dữ liệu** | React Context + Custom Hooks + Optimistic State + Repository Pattern (`MemoryRepository` lưu trong RAM) | `src/context/TodoContext.jsx`, `src/hooks/useOptimisticState.js`, `src/repositories/` |

---

## 1.2. Bối cảnh và vấn đề thực tế cần giải quyết

Trong học tập và làm việc cá nhân, người dùng thường gặp các vấn đề phổ biến sau:
1. **Phân mảnh công việc:** Công việc cá nhân, học tập và dự án nhỏ bị ghi chép rời rạc, khó theo dõi tiến độ theo từng nhóm hoặc trạng thái.
2. **Thiếu ưu tiên và quản lý thời hạn:** Không phân biệt được việc cần làm ngay (khẩn cấp/quan trọng), việc có hạn hôm nay, trong 7 ngày tới hay đã quá hạn.
3. **Thiếu công cụ hỗ trợ tập trung và duy trì thói quen:** Khi chuyển từ lập danh sách việc sang thực thi, người dùng thường cần thêm đồng hồ tập trung (Pomodoro), theo dõi thói quen hằng ngày (Habit Tracker) và góc nhìn trực quan (Lịch, Kanban, Timeline, Thống kê) trên cùng một không gian.

Ứng dụng **Todo_List (Task_Todo)** được xây dựng nhằm tập trung các góc nhìn quản lý công việc và năng suất cá nhân vào một giao diện Web thống nhất, phản hồi tức thì ở phía trình duyệt, đồng thời thiết kế sẵn lớp trừu tượng **Repository Contract** để chuẩn bị cho việc kết nối dịch vụ dữ liệu thực tế trong tương lai.

---

## 1.3. Mục tiêu xây dựng hệ thống

1. **Về mặt nghiệp vụ người dùng:**
   - Cung cấp bảng quản lý nhóm công việc (`All Groups`) kèm các danh sách thông minh (`Inbox`, `Today`, `Tomorrow`, `Next 7 Days`, `All Tasks`, `Completed`).
   - Hỗ trợ quản lý thuộc tính chi tiết của công việc: độ ưu tiên, ngày bắt đầu/hạn chót, thẻ màu (`Tags`), việc con (`Subtasks`), ghim (`Pin`), mức độ quan trọng/khẩn cấp (`Eisenhower Matrix`).
   - Cung cấp đa dạng góc nhìn dữ liệu trên cùng một nguồn trạng thái: `Calendar` (Tháng/Tuần/Ngày), `Kanban`, `Timeline`, `Eisenhower Matrix`, `Filters` đa điều kiện và `Statistics` (biểu đồ trực quan bằng Recharts).
   - Tích hợp công cụ năng suất cá nhân: `Pomodoro` (gắn với task cụ thể, âm thanh Web Audio API, thông báo trình duyệt) và `Habit Tracker` (theo dõi chuỗi ngày liên tiếp và lịch sử theo tháng).
   - Hỗ trợ đa ngôn ngữ Anh/Việt (`en`/`vi`), giao diện Sáng/Tối/Hệ thống, màu chủ đạo (`Accent Color`) và phím tắt điều hướng nhanh.

2. **Về mặt kỹ thuật phần mềm:**
   - Tách biệt rõ tầng giao diện (`components`, `pages`), tầng nghiệp vụ & trạng thái (`hooks`, `context`, `utils`, `schema`) và tầng truy cập dữ liệu (`repositories/contracts`, `repositories/memory`).
   - Áp dụng cơ chế **Optimistic UI** kèm khóa thao tác đồng thời (`useMutationTracker`) và cơ chế **Rollback** khi xảy ra lỗi ở tầng Repository.
   - Chuẩn hóa xử lý lỗi qua `error-mapper.js` và phản hồi trực quan qua `SweetAlert2`.

---

## 1.4. Đối tượng sử dụng và phạm vi hệ thống

- **Đối tượng sử dụng:** Cá nhân (sinh viên, lập trình viên, nhân viên văn phòng) cần quản lý công việc, lịch trình và thói quen cá nhân trên trình duyệt. Trong hệ thống hiện tại chỉ có **một vai trò người dùng duy nhất** (không phân quyền, không đăng nhập, không đa người dùng).
- **Phạm vi triển khai thực tế của mã nguồn Frontend (`src/`):**
  - Chạy hoàn toàn phía trình duyệt (Client-side).
  - Khởi tạo dữ liệu mẫu sẵn từ `defaultGroups` (6 nhóm, 18 công việc mẫu tại `src/constants/default-groups.js`).
  - Mọi dữ liệu tạo mới/chỉnh sửa trong phiên làm việc được giữ trong bộ nhớ RAM của `MemoryRepository` (`src/repositories/memory/MemoryRepository.js`) và **mất đi khi tải lại trang hoặc đóng tab**.
  - **Không sử dụng** `localStorage`, `sessionStorage` hay `IndexedDB`.
  - **Không kết nối** HTTP API, Backend hay cơ sở dữ liệu trong mã nguồn Frontend hiện tại.

> **Ghi nhận trung thực về thư mục `backend/` trong workspace:** Khi khảo sát cây thư mục `/home/bear/Projects/Todo_List`, có tồn tại một thư mục `backend/` chưa được theo dõi trên Git (`?? backend/` gồm dự án Spring Boot 3 + SQLite + Flyway). Tuy nhiên, toàn bộ mã nguồn Frontend trong `src/` **không hề gọi API nào tới `backend/`**, không có `HttpApiRepository`, `fetch` hay `axios`, và `src/repositories/repositoryFactory.js` chỉ đăng ký duy nhất driver `"memory"`. Do đó, theo hiện trạng hoạt động của ứng dụng Frontend và đúng phạm vi yêu cầu, `backend/` chưa được tích hợp vào ứng dụng Todo_List hiện tại.

---

## 1.5. Lợi ích của hệ thống hiện tại

- **Trải nghiệm mượt mà, không độ trễ mạng:** Mọi thao tác CRUD, kéo-thả Kanban/Calendar/Matrix đều phản hồi ngay lập tức nhờ xử lý trong bộ nhớ và Optimistic UI.
- **Tính nhất quán dữ liệu xuyên suốt nhiều màn hình:** Cùng một danh sách `groups`/`tasks`, `tags`, `habits`, `sessions` được đồng bộ qua `TodoContext`, thay đổi ở màn hình này (ví dụ sửa task ở Calendar hoặc hoàn thành ở Kanban) cập nhật ngay ở Statistics, Smart Lists và Sidebar counts.
- **Kiến trúc dễ bảo trì và mở rộng:** Nhờ 6 Repository Contracts (`todo`, `tag`, `filter`, `habit`, `pomodoro`, `settings`) đều trả về `Promise`, hệ thống có sẵn nền tảng để thay thế `MemoryRepository` bằng một driver lưu trữ bền vững ở giai đoạn phát triển tiếp theo mà không phải viết lại giao diện hay hook nghiệp vụ.
