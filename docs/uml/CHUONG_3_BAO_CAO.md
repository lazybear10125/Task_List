# CHƯƠNG 3. KẾT QUẢ THỰC HIỆN

## 3.1. Website tự xây dựng

### 3.1.1. Giới thiệu tổng quan về dự án
**Task_Todo** (`Task_List`) là ứng dụng quản lý công việc cá nhân và theo dõi năng suất được xây dựng trên nền tảng Web bằng **ReactJS** (kết hợp **Vite**, **Tailwind CSS** và **React Router DOM**).

Ứng dụng hướng đến việc giúp người dùng tổ chức công việc theo từng nhóm (**Group**), theo dõi tiến độ thực hiện và quản lý danh sách nhiệm vụ (**Task**) một cách trực quan. Thông qua giao diện hiện đại, người dùng có thể dễ dàng thêm mới, chỉnh sửa nội dung, thay đổi trạng thái, di chuyển công việc giữa các nhóm, tìm kiếm, lọc đa điều kiện cũng như sử dụng các chế độ xem mở rộng (Kanban, Calendar, Timeline, Eisenhower Matrix) và tiện ích hỗ trợ (Tags, Custom Filters, Habit Tracker, Pomodoro, Statistics).

*(Ghi chú phạm vi: Phiên bản hiện tại tập trung hoàn toàn vào tầng Front-End; dữ liệu được lưu trữ tạm thời trong bộ nhớ trình duyệt thông qua `MemoryRepository` dưới dạng cấu trúc JSON/in-memory, chưa kết nối Backend và Database).*

### 3.1.2. Mục tiêu xây dựng
- Xây dựng giao diện quản lý công việc trực quan, phản hồi nhanh (Optimistic UI) và dễ sử dụng.
- Hỗ trợ phân loại công việc theo từng nhóm (**Group**) và gắn nhãn (**Tags**).
- Giúp người dùng theo dõi trạng thái, độ ưu tiên, hạn hoàn thành và tiến độ công việc qua nhiều góc nhìn.
- Hỗ trợ tìm kiếm và lọc công việc nhanh chóng theo nhiều tiêu chí.
- Tăng khả năng quản lý thời gian và tổ chức công việc cá nhân (thông qua Habit Tracker, Pomodoro và Statistics).

---

### 3.1.3. Phân tích chức năng và quy trình nghiệp vụ

#### 3.1.3.1. Sơ đồ Use Case tổng quan hệ thống
Để khái quát hóa các nhóm chức năng chính mà người dùng tương tác trên giao diện Front-End của **Task_Todo**, sơ đồ Use Case tổng quan được xây dựng như sau:

> **[Chèn ảnh: `Use Case Diagram - Tổng quan hệ thống` từ StarUML]**  
> *Hình 3.1: Sơ đồ Use Case tổng quan hệ thống Task_Todo (Front-End)*

---

#### 3.1.3.2. Quản lý nhóm công việc (Group)
Ứng dụng cung cấp các nhóm công việc mặc định (như **To do**, **In progress**, **Complete**, …) và cho phép người dùng:
- Xem danh sách các nhóm công việc trên bảng chính và thanh điều hướng bên (**Sidebar**).
- Thêm nhóm công việc mới, chỉnh sửa tên nhóm và xóa nhóm công việc (có hỗ trợ hộp thoại xác nhận nếu bật `confirmBeforeDelete`).
- Khôi phục danh sách nhóm về trạng thái mặc định.
- Kiểm tra dữ liệu đầu vào (bắt buộc nhập, tối đa 20 ký tự) và kiểm tra trùng tên nhóm bằng `createGroupSchema` (Zod).

> **[Chèn ảnh: `Use Case Thành phần - Quản lý Group` từ StarUML]**  
> *Hình 3.2: Sơ đồ Use Case thành phần – Quản lý Group*

> **[Chèn ảnh: `Activity Diagram - Thêm Group mới (2 Swimlanes)` và `Activity Diagram - Xóa Group (2 Swimlanes)` từ StarUML]**  
> *Hình 3.3: Sơ đồ hoạt động – Quy trình Thêm và Xóa Group (2 luồng Người dùng – Hệ thống)*

---

#### 3.1.3.3. Quản lý nhiệm vụ (Task) và thay đổi trạng thái
Người dùng có thể thực hiện đầy đủ các thao tác với nhiệm vụ:
- Thêm nhiệm vụ mới (kèm tiêu đề, mô tả, nhóm, độ ưu tiên, ngày bắt đầu/hạn chót, Tags, Subtasks và các tùy chọn ghim/Inbox/Eisenhower).
- Chỉnh sửa nội dung nhiệm vụ và xóa nhiệm vụ (có kiểm tra đầu vào bằng `createTaskSchema` và kiểm tra trùng tên).
- Đánh dấu hoàn thành / khôi phục nhiệm vụ và ghim nhiệm vụ quan trọng.
- **Thay đổi trạng thái / di chuyển nhóm:** Chuyển nhiệm vụ giữa các nhóm thông qua danh sách chọn (`<select>`) hoặc kéo thả trực tiếp trên bảng **Kanban**. Khi thay đổi, giao diện cập nhật tức thì theo cơ chế **Optimistic UI** và hiển thị nhiệm vụ trong nhóm tương ứng.

> **[Chèn ảnh: `Use Case Thành phần - Quản lý Task` từ StarUML]**  
> *Hình 3.4: Sơ đồ Use Case thành phần – Quản lý Task*

> **[Chèn ảnh: `Activity Diagram - Thêm Task mới (2 Swimlanes)`, `Activity Diagram - Sửa & Xóa Task (2 Swimlanes)` và `Activity Diagram - Chuyển Group & Hoàn thành Task (2 Swimlanes)` từ StarUML]**  
> *Hình 3.5: Sơ đồ hoạt động – Quy trình Thêm, Sửa, Xóa và Chuyển trạng thái Task*

---

#### 3.1.3.4. Tìm kiếm, lọc dữ liệu và các chế độ xem mở rộng
- **Tìm kiếm nhanh:** Thanh tìm kiếm trên **Header** cho phép nhập từ khóa để tìm đồng thời các **Group** và **Task** phù hợp; ứng dụng sử dụng **React Router DOM** điều hướng đến `/search?q=...` mà không tải lại trang.
- **Lọc và chế độ xem:** Hỗ trợ **Smart Lists** (Inbox, Today, Tomorrow, Next 7 Days, All Tasks, Completed), bộ lọc tùy chỉnh (**Custom Filters**), quản lý **Tags**, cùng các chế độ xem **Kanban**, **Calendar**, **Timeline** và **Ma trận Eisenhower**.

> **[Chèn ảnh: `Use Case Thành phần - Tìm kiếm & Views` từ StarUML]**  
> *Hình 3.6: Sơ đồ Use Case thành phần – Tìm kiếm, Lọc và Chế độ xem*

> **[Chèn ảnh: `Activity Diagram - Tìm kiếm & Lọc dữ liệu (2 Swimlanes)` từ StarUML]**  
> *Hình 3.7: Sơ đồ hoạt động – Quy trình Tìm kiếm & Lọc dữ liệu*

---

#### 3.1.3.5. Tiện ích năng suất, cấu hình và giao diện người dùng
Giao diện được thiết kế đơn giản, hiện đại, hỗ trợ responsive trên cả máy tính và thiết bị di động, chia thành các Component tái sử dụng được. Ngoài ra, hệ thống tích hợp **Habit Tracker** (theo dõi thói quen & chuỗi Streak), **Pomodoro** (đồng hồ tập trung gắn với Task), **Statistics** (biểu đồ thống kê bằng Recharts) và **Settings** (chế độ Sáng/Tối, màu nhấn, ngôn ngữ Anh/Việt, phím tắt).

> **[Chèn ảnh: `Activity Diagram - Quản lý Tags & Custom Filters (2 Swimlanes)`, `Activity Diagram - Habit Tracker & Pomodoro (2 Swimlanes)` và `Activity Diagram - Cấu hình Settings (2 Swimlanes)` từ StarUML]**  
> *Hình 3.8: Sơ đồ hoạt động – Các luồng tiện ích (Tags/Filters, Habits/Pomodoro và Settings)*

---

### 3.1.4. Cấu trúc hệ thống và thiết kế tương tác

#### 3.1.4.1. Tổ chức mã nguồn và sơ đồ thành phần (Component Diagram)
Dự án được tổ chức theo hướng mô-đun hóa, tách biệt rõ giữa giao diện, logic xử lý, kiểm tra dữ liệu và tầng lưu trữ tạm:
- `src/pages/`: Chứa các trang chức năng (`todo`, `home`, `search`, `smart-list`, `filters`, `tags`, `kanban`, `calendar`, `timeline`, `habits`, `pomodoro`, `matrix`, `statistics`, `settings`).
- `src/components/`: Chứa các thành phần giao diện tái sử dụng (`layout`, `header`, `sidebar`, `modal`, `button`, `group`, `task`).
- `src/context/`: Chứa `TodoContext.jsx` đóng vai trò quản lý trạng thái tập trung và khởi tạo dữ liệu qua `BootstrapGate`.
- `src/hooks/`: Chứa các Custom Hook xử lý nghiệp vụ và hạ tầng state (`useOptimisticState`, `useMutationTracker`, `useKeyboardShortcuts`, `useTagsLogic`, `useFiltersLogic`, `useHabitsLogic`, `usePomodoroLogic`, `useSettingsLogic`).
- `src/schema/`: Chứa các quy tắc kiểm tra dữ liệu đầu vào bằng **Zod** (`group-schema.js`, `task-schema.js`, `tag-schema.js`, `filter-schema.js`).
- `src/repositories/`: Chứa `MemoryRepository.js` đóng vai trò **DataStore** lưu trữ dữ liệu tạm thời trên bộ nhớ (JSON/RAM).
- `src/constants/`, `src/utils/`, `src/routes/`, `src/sweetalert/`: Chứa dữ liệu mặc định, hàm xử lý ngày/lọc, cấu hình định tuyến (`app-router.jsx`) và thông báo **SweetAlert2**.
- `src/App.jsx`: Thành phần gốc kết nối `BrowserRouter`, `TodoProvider` và `AppRoutes`.

> **[Chèn ảnh: `Component Diagram - Kiến trúc Frontend Task_Todo` từ StarUML]**  
> *Hình 3.9: Sơ đồ thành phần (Component Diagram) kiến trúc Front-End của hệ thống Task_Todo*

---

#### 3.1.4.2. Thiết kế tương tác (Sequence Diagram)
Mỗi luồng xử lý chính được thiết kế theo mô hình 4 thành phần chuẩn Front-End: **Người dùng** → **Boundary (UI / Modal / Form)** → **Controller (Hooks / Optimistic State)** → **DataStore (MemoryRepository / JSON)**:

> **[Chèn ảnh: `Sequence Diagram - CRUD Group (4 Lifelines)` từ StarUML]**  
> *Hình 3.10: Sơ đồ tuần tự – Luồng Thêm / Sửa / Xóa Group*

> **[Chèn ảnh: `Sequence Diagram - CRUD Task (4 Lifelines)` từ StarUML]**  
> *Hình 3.11: Sơ đồ tuần tự – Luồng Thêm / Sửa / Xóa và Chuyển Group cho Task*

> **[Chèn ảnh: `Sequence Diagram - Tìm kiếm & Lọc (4 Lifelines)`, `Sequence Diagram - Quản lý Tags & Habits (4 Lifelines)` và `Sequence Diagram - Pomodoro & Settings (4 Lifelines)` từ StarUML]**  
> *Hình 3.12: Sơ đồ tuần tự – Các luồng Tìm kiếm/Lọc, Tags/Habits và Pomodoro/Settings*

---

### 3.1.5. Kết quả đạt được
Sau quá trình xây dựng và hoàn thiện, ứng dụng **Task_Todo** đã đáp ứng đầy đủ các mục tiêu đề ra ở tầng Front-End:
- Hiển thị trực quan danh sách nhóm công việc và nhiệm vụ trên nhiều chế độ xem (Board, Smart List, Kanban, Calendar, Timeline, Eisenhower Matrix).
- Thực hiện đầy đủ các thao tác Thêm, Sửa, Xóa đối với **Group**, **Task**, **Tag** và **Custom Filter**.
- Hỗ trợ chuyển đổi trạng thái và di chuyển nhiệm vụ giữa các nhóm linh hoạt với cơ chế **Optimistic UI** và **Rollback** khi có lỗi.
- Tìm kiếm nhanh và lọc dữ liệu đa điều kiện theo thời gian thực.
- Kiểm tra chặt chẽ dữ liệu đầu vào bằng **Zod** kết hợp **React Hook Form** và hiển thị thông báo trực quan qua **SweetAlert2**.
- Hỗ trợ điều hướng mượt mà giữa các trang bằng **React Router DOM** mà không cần tải lại toàn bộ website, kèm các tiện ích Habit Tracker, Pomodoro, Statistics và Settings.

---

## 3.2. Ngoài ra làm thêm các dự án cùng công ty
Trong quá trình thực tập, ngoài dự án **Task_Todo**, em còn có cơ hội tìm hiểu và tham gia thực hiện các công việc hoặc dự án khác theo sự phân công của công ty.

Các nội dung này giúp em có thêm kinh nghiệm trong việc tiếp cận yêu cầu thực tế, tìm hiểu công nghệ mới và vận dụng kiến thức Front-End vào quá trình phát triển sản phẩm.
