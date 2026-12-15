# BÁO CÁO PHÂN TÍCH FRONTEND DỰ ÁN TASK_LIST ĐỂ XÂY DỰNG UML

> **Phạm vi tài liệu:** Tài liệu này phân tích thuần túy mã nguồn **Frontend** hiện có của dự án `Task_List` (tên gói `task-todo`). Không suy diễn Backend, Database hoặc API chưa được triển khai. Mọi dữ liệu hiện tại được lưu trữ tạm thời trong bộ nhớ trình duyệt thông qua `MemoryRepository` (tự động khôi phục về dữ liệu mặc định khi tải lại trang).

---

## PHẦN I. TỔNG QUAN HỆ THỐNG

### 1. Mục đích dự án
`Task_Todo` (`Task_List`) là ứng dụng web đơn trang (SPA) quản lý công việc cá nhân và năng suất, cho phép người dùng tổ chức công việc theo **Group** (nhóm/cột trạng thái) và **Task** (công việc chi tiết kèm độ ưu tiên, ngày bắt đầu/hạn chót, nhãn Tag, danh sách việc con Subtask, ghim, đánh dấu hoàn thành). Ngoài màn hình bảng nhóm chính, ứng dụng còn cung cấp các góc nhìn mở rộng như Smart List, Tìm kiếm, Bộ lọc tùy chỉnh, Kanban (kéo thả), Calendar, Timeline, Eisenhower Matrix, Habit Tracker, Pomodoro, Statistics và Settings.

### 2. Công nghệ sử dụng (theo `package.json`)
- **Core UI & Build:** React `^19.3.1`, React DOM `^19.3.1`, Vite `^8.3.6` (`@vitejs/plugin-react`).
- **Routing:** `react-router-dom` `^7.18.7` (sử dụng `BrowserRouter`, `Routes`, `Route`, `lazy`, `Suspense`).
- **Form & Validation:** `react-hook-form` `^7.91.0`, `@hookform/resolvers` `^7.0.5`, `zod` `^4.6.7`.
- **Styling & Icons & Animation:** Tailwind CSS `^4.3.5` (`@tailwindcss/vite`), `lucide-react` `^1.92.0`, `motion` `^14.14.0` (`AnimatePresence`, `motion.div`, `motion.aside`).
- **Thông báo & Hộp thoại:** `sweetalert2` `^11.26.26`.
- **Biểu đồ:** `recharts` `^3.11.3` (dùng tại `StatisticsPage`).

### 3. Phạm vi Frontend
- Toàn bộ logic xử lý, kiểm tra dữ liệu (validation), quản lý state, điều hướng, hiển thị và lưu trữ dữ liệu tạm thời đều nằm ở tầng Frontend (`src/`).
- Lớp `src/repositories/memory/MemoryRepository.js` mô phỏng bất đồng bộ (dùng serial queue trong bộ nhớ RAM) cho 6 domain: `todo`, `tag`, `filter`, `habit`, `pomodoro`, `settings`. Không có lệnh gọi HTTP/REST/GraphQL tới máy chủ bên ngoài.

### 4. Đặc điểm kiến trúc
- **Single Context Provider + Domain Hooks:** `TodoProvider` (`src/context/TodoContext.jsx`) đóng vai trò trung tâm điều phối, kết hợp các custom hook chuyên biệt (`useTodo`, `useTagsLogic`, `useFiltersLogic`, `useHabitsLogic`, `usePomodoroLogic`, `useSettingsLogic`, `useKeyboardShortcuts`, `useMutationTracker`).
- **Optimistic UI Pattern:** Các thao tác ghi dữ liệu sử dụng `useOptimisticState` và `runOptimisticMutation` (`src/hooks/useOptimisticState.js`) để cập nhật giao diện ngay lập tức, đồng thời hỗ trợ rollback nếu `MemoryRepository` trả về lỗi hoặc kết quả không hợp lệ, kết hợp `useMutationTracker` để khóa thao tác trùng lặp (`lockKey`) và theo dõi trạng thái đang xử lý (`mutatingIds`).
- **Bootstrap Gate:** Khi khởi động, `TodoProvider` gọi `fetchWorkspaceSnapshot()` lấy dữ liệu ban đầu từ `MemoryRepository` và hiển thị `BootstrapGate` (`src/components/bootstrap-gate.jsx`) cho đến khi sẵn sàng.
- **Lazy Loading Routes:** Ngoại trừ `HomePage`, các trang phụ được nạp lười (`React.lazy` + `Suspense`) trong `src/routes/app-router.jsx`.

---

## PHẦN II. DANH SÁCH CHỨC NĂNG

### 1. Chức năng chính (Quản lý Group & Task)

#### 1.1. Quản lý Group
| Chức năng | Trạng thái | Mô tả & Dẫn chứng mã nguồn |
|---|---|---|
| Hiển thị danh sách Group | Đã hoàn thiện | Hiển thị lưới các `GroupItem` tại `TodoPage` (`src/pages/todo/index.jsx`) thông qua `GroupList` (`src/components/group/group-list.jsx`) và danh sách rút gọn tại `Sidebar` (`src/components/sidebar/sidebar.jsx`). Khởi tạo mặc định 6 Group từ `src/constants/default-groups.js`. |
| Thêm Group | Đã hoàn thiện | Mở `Modal` chứa `GroupForm` từ nút `+` trên `GroupList`, nút `+` trên `Sidebar`, hoặc Quick Actions trên `Header`. Gọi `handleAddGroup` (`src/pages/todo/useTodoLogic.jsx#L650-L678`). |
| Chỉnh sửa Group | Đã hoàn thiện | Chọn "Edit group" từ `GroupMenu` (`src/components/group/group-menu.jsx`). Mở `GroupForm` ở chế độ sửa, gọi `handleUpdateGroup` (`src/pages/todo/useTodoLogic.jsx#L680-L716`). |
| Xóa Group | Đã hoàn thiện | Chọn "Delete group" từ `GroupMenu`. Gọi `handleDeleteGroup` (`src/pages/todo/useTodoLogic.jsx#L620-L648`), hỗ trợ hộp thoại xác nhận nếu `settings.confirmBeforeDelete = true`. |
| Khôi phục Group mặc định | Đã hoàn thiện | Có 2 nơi gọi: `resetAllGroups` trong `TodoContext` (gọi `handleResetGroups` qua `MemoryRepository`) được dùng ở `Header` và `Sidebar`; và `handleResetGroups` trong `useHeaderLogic.jsx#L104-L111` (hiện không được `Header` sử dụng). |
| Chọn & cuộn tới Group | Đã hoàn thiện | Nhấn vào một Group trên `Sidebar` gọi `selectGroup(groupId)` (`TodoContext.jsx#L216-L234`), điều hướng về `/home` và cuộn mượt tới `#group-{id}` tại `TodoPage` (`src/pages/todo/index.jsx#L20-L43`). |
| Kiểm tra đầu vào & trùng tên Group | Đã hoàn thiện | Kiểm tra qua `createGroupSchema` (`src/schema/group-schema.js`) và `isDuplicateGroup` (`useTodoLogic.jsx#L337-L345`) dùng `normalizeText` (trim + lowercase). |

#### 1.2. Quản lý Task
| Chức năng | Trạng thái | Mô tả & Dẫn chứng mã nguồn |
|---|---|---|
| Hiển thị danh sách Task | Đã hoàn thiện | Hiển thị dạng thẻ trong `TaskList` / `TaskItem` (`src/components/group/task/`) tại trang chủ, hoặc dạng hàng chi tiết `SmartTaskRow` (`src/components/task/smart-task-row.jsx`) tại Smart List, Search, Filters, Tags, Calendar. |
| Thêm Task | Đã hoàn thiện | Mở `Modal` chứa `TaskForm` từ `Header`, `GroupMenu`, `SmartListPage`, `KanbanPage`, `CalendarPage`, `TimelinePage`, `MatrixPage`, `TagsPage` hoặc phím tắt `N`. Gọi `handleAddTask` (`useTodoLogic.jsx#L417-L449`). |
| Chỉnh sửa Task | Đã hoàn thiện | Nhấn nút Edit trên `TaskItem` hoặc `SmartTaskRow` / `KanbanPage` / `MatrixPage`. Mở `TaskForm` với `taskToEdit`, gọi `handleUpdateTask` (`useTodoLogic.jsx#L451-L477`). |
| Xóa Task | Đã hoàn thiện | Nhấn nút Delete trên `TaskItem` hoặc `SmartTaskRow` / `KanbanPage`. Gọi `handleDeleteTask` (`useTodoLogic.jsx#L591-L618`), hỗ trợ xác nhận nếu bật `confirmBeforeDelete`. |
| Di chuyển Task giữa các Group | Đã hoàn thiện | Đổi `<select>` trên `TaskItem` / `SmartTaskRow` hoặc kéo thả (Drag & Drop) cột trên `KanbanPage` (`src/pages/kanban/index.jsx`). Gọi `handleChangeStatus(taskId, newStatus)` (`useTodoLogic.jsx#L479-L490`). |
| Đánh dấu hoàn thành / Khôi phục Task | Đã hoàn thiện | Nhấn nút hoàn thành/khôi phục trên `SmartTaskRow`, `KanbanPage`, `MatrixPage` hoặc checkbox trong `TaskForm`. Gọi `handleToggleTaskComplete` (`useTodoLogic.jsx#L492-L503`), cập nhật `completed` và `completedAt`. |
| Ghim / Bỏ ghim Task | Đã hoàn thiện | Nhấn icon Pin trên `SmartTaskRow` / `KanbanPage` hoặc checkbox trong `TaskForm`. Gọi `handleToggleTaskPin` (`useTodoLogic.jsx#L505-L516`). Task ghim được ưu tiên xếp đầu trong `sortTasks`. |
| Quản lý Subtask | Đã hoàn thiện | Thêm/xóa/tích hoàn thành subtask trong `TaskForm` (`src/components/group/task/task-form.jsx#L139-L181`), và tích nhanh ngoài danh sách qua `handleToggleSubtask` (`useTodoLogic.jsx#L518-L529`). |
| Cập nhật ngày & góc phần tư Eisenhower | Đã hoàn thiện | Kéo thả hoặc gán ngày trên `CalendarPage` / `TimelinePage` gọi `handleUpdateTaskDates` (`useTodoLogic.jsx#L531-L547`); đổi góc phần tư trên `MatrixPage` gọi `handleUpdateTaskQuadrant` (`useTodoLogic.jsx#L549-L565`). |
| Kiểm tra đầu vào & trùng tên Task | Đã hoàn thiện | Kiểm tra qua `createTaskSchema` (`src/schema/task-schema.js`) và `isDuplicateTask` (`useTodoLogic.jsx#L347-L357`). |

### 2. Chức năng phụ & Tiện ích
- **Tìm kiếm (`Header` + `SearchPage`):** Tìm kiếm Group theo `title` và Task theo `title`, `description`, `groupTitle`, `priority`, `tag`, `statusWords`, kèm bộ lọc phụ (`priorityFilter`, `completionFilter`, `tagFilter`).
- **Smart Lists (`SmartListPage`):** 6 danh sách thông minh (`/inbox`, `/today`, `/tomorrow`, `/next-7-days`, `/all-tasks`, `/completed`) kèm `TaskToolbar` để lọc và sắp xếp.
- **Tags (`TagsPage`) & Filters (`FiltersPage`):** CRUD Tag (tên + màu), tạo nhanh Tag trong `TaskForm`, lọc đa điều kiện và lưu Custom Filter.
- **Views mở rộng:** `KanbanPage` (kéo thả đổi Group), `CalendarPage` (Month/Week/Day + kéo thả đổi ngày), `TimelinePage` (hiển thị thanh thời gian từ `startDate` đến `dueDate`).
- **Năng suất & Thống kê:** `HabitsPage` (check-in thói quen, streak), `PomodoroPage` (đồng hồ đếm ngược 25/5/15 gắn Task), `MatrixPage` (4 góc phần tư Eisenhower), `StatisticsPage` (biểu đồ Recharts).
- **Cá nhân hóa & Giao diện (`SettingsPage`, `Modal`, `Button`, `Sidebar`, `BootstrapGate`):**
  - **Modal:** `src/components/modal.jsx` hỗ trợ đóng bằng nút `✕`, click nền ngoài, hoặc phím `Escape`, khóa cuộn `body`.
  - **Notification / Alert:** Wrapper `src/sweetalert/sweetalert.js` (`showSuccessAlert`, `showErrorAlert`, `showWarningAlert`, `showInforAlert`, `showConfirmAlert`).
  - **Responsive & Animation:** Layout responsive với Tailwind (`lg:hidden`, lưới `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`), animation trượt mobile sidebar bằng `motion/react`.
  - **Loading & Error State:** `BootstrapGate` khi khởi tạo ứng dụng, `RouteLoader` (`Suspense`) khi chuyển route lazy, thuộc tính `data-mutating` / `aria-busy` và disable nút khi đang mutation.
  - **Phím tắt (`useKeyboardShortcuts`):** `N` (thêm Task), `/` (focus ô tìm kiếm), `G + H/I/T/C/K/S` (điều hướng nhanh), `Esc` (đóng modal/sidebar).

### 3. Thành phần chưa triển khai hoặc không còn sử dụng
- **Chức năng Backend / Lưu trữ bền vững (Persistent Storage / LocalStorage / API):** **Chưa triển khai.** Toàn bộ dữ liệu chỉ nằm trong `MemoryRepository` (RAM), mất khi tải lại trang.
- **Đăng nhập / Phân quyền người dùng:** **Chưa triển khai.** Nút Profile trên `Header` và `Sidebar` chỉ điều hướng tới `/settings`.
- **Component/Hook tồn tại nhưng chưa được gắn vào luồng chính:**
  - `useScrollHeader` (`src/hooks/useScrollHeader.js`): không được import ở `Header` hay `MainLayout`.
  - `MenuProp` (`src/components/header/menu/menu-prop.jsx`): không được import ở `Header` (đã thay bằng `Sidebar` và Quick Actions menu).

---

## PHẦN III. PHÂN TÍCH NGHIỆP VỤ

### 1. Thêm Group (`handleAddGroup`)
- **Mục đích:** Tạo một Group mới để chứa các Task.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Ứng dụng đã bootstrap xong (`isWorkspaceReady === true`).
- **Dữ liệu đầu vào:** `groupTitle` (chuỗi từ input `#group-title` trong `GroupForm`).
- **Các bước xử lý:**
  1. Người dùng mở `GroupModal` (từ `GroupList`, `Sidebar`, hoặc `Header`), nhập `groupTitle` và submit form.
  2. `GroupForm` chạy validation bằng `createGroupSchema(groups, null, t)`.
  3. Nếu hợp lệ, `GroupForm` gọi `onSaveGroup({ title: groupTitle })` -> `useTodo.handleSaveGroup` -> `handleAddGroup(title)`.
  4. `handleAddGroup` kiểm tra rỗng và `isDuplicateGroup(trimmedTitle)`.
  5. `runOptimisticMutation` kiểm tra khóa `todo:addGroup`, thêm Group tạm (`__optimistic_group_N`) vào UI, gọi `repository.addGroup(trimmedTitle)`.
  6. Khi thành công: cập nhật state chính thức từ `res.groups`, hiện `showSuccessAlert(t("alertGroupCreated"))`, reset form và đóng modal.
- **Validation:** Bắt buộc nhập sau khi `trim()`, tối đa 20 ký tự (`valGroupMax`), không trùng tên với Group hiện có qua `normalizeText(title)`.
- **Kết quả đầu ra:** Group mới xuất hiện trên `GroupList` và `Sidebar`, danh sách `tasks: []`.
- **Trường hợp lỗi:**
  - Tên rỗng: hiện `showInforAlert(t("valGroupRequired"), t("valGroupRequiredMsg"))`.
  - Quá 20 ký tự: hiện lỗi inline dưới input và `showErrorAlert(t("valGroupInvalid"), message)`.
  - Trùng tên: hiện `showErrorAlert(t("valGroupDuplicate"), t("valGroupDuplicateMsg"))`.
  - Lỗi repository: rollback optimistic state và hiện `showErrorAlert` qua `formatUserError`.
- **Thành phần liên quan:** `GroupForm` (`src/components/group/group-form.jsx`), `createGroupSchema` (`src/schema/group-schema.js`), `useTodo` (`src/pages/todo/useTodoLogic.jsx`), `useOptimisticState` (`src/hooks/useOptimisticState.js`), `MemoryRepository.todo.addGroup` (`src/repositories/memory/MemoryRepository.js`).

### 2. Sửa Group (`handleUpdateGroup`)
- **Mục đích:** Đổi tên một Group đã tồn tại.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Group tồn tại và không đang trong trạng thái xóa/cập nhật (`!isDeletingGroup && !isUpdatingGroup`).
- **Dữ liệu đầu vào:** `groupToEdit.id` và `groupTitle` mới.
- **Các bước xử lý:**
  1. Người dùng mở `GroupMenu` trên `GroupItem`, chọn "Edit group" -> `handleOpenEditGroupModal(group)`.
  2. `GroupForm` khởi tạo với `groupTitle = groupToEdit.title`, người dùng sửa và submit.
  3. Validation qua `createGroupSchema(groups, groupToEdit.id, t)`.
  4. Gọi `handleUpdateGroup({ id, title })` -> `runOptimisticMutation` với `lockKey: todo:updateGroup:{id}` -> `repository.updateGroup`.
  5. Thành công: xác nhận `res.groups`, hiện `showSuccessAlert(t("alertGroupUpdated"))`, đóng modal.
- **Validation:** Tương tự Thêm Group, nhưng loại trừ chính `groupToEdit.id` khi kiểm tra trùng tên.
- **Kết quả đầu ra:** `group.title` và `group.type` được cập nhật, giữ nguyên các Task bên trong.
- **Trường hợp lỗi:** Rỗng, > 20 ký tự, trùng tên Group khác, hoặc `res.group` không hợp lệ -> rollback và báo lỗi.
- **Thành phần liên quan:** `GroupMenu`, `GroupForm`, `createGroupSchema`, `useTodo.handleUpdateGroup`, `MemoryRepository.todo.updateGroup`.

### 3. Xóa Group (`handleDeleteGroup`)
- **Mục đích:** Xóa bỏ một Group (và các Task thuộc Group đó) khỏi danh sách.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** `groupId` hợp lệ và action `todo:deleteGroup:{groupId}` chưa chạy.
- **Dữ liệu đầu vào:** `groupId`.
- **Các bước xử lý:**
  1. Người dùng nhấn "Delete group" trong `GroupMenu`.
  2. Nếu `confirmBeforeDelete === true`, hiện `showConfirmAlert`; nếu hủy thì dừng.
  3. `runOptimisticMutation` (`isDelete: true`) loại bỏ Group khỏi UI, gọi `repository.deleteGroup(groupId)`.
  4. Thành công: cập nhật `groups` và hiện `showSuccessAlert(t("alertGroupDeleted"))`.
- **Validation:** Kiểm tra `groupId != null && groupId !== ""` và khóa mutation.
- **Kết quả đầu ra:** Group biến mất khỏi `GroupList` và `Sidebar`; nếu đang chọn Group đó trên Sidebar, `activeSelectedGroupId` tự động reset về `null`.
- **Trường hợp lỗi:** Lỗi repository -> rollback khôi phục Group và hiện `showErrorAlert`.
- **Thành phần liên quan:** `GroupMenu`, `useTodo.handleDeleteGroup`, `TodoContext` (`activeSelectedGroupId`), `MemoryRepository.todo.deleteGroup`.

### 4. Thêm Task (`handleAddTask`)
- **Mục đích:** Tạo công việc mới trong một Group.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Đã có ít nhất 1 Group (`groups.length > 0`).
- **Dữ liệu đầu vào:** `title`, `description`, `status` (ID Group), `priority`, `startDate`, `dueDate`, `tagIds`, `subtasks`, `pinned`, `inInbox`, `completed`, `isImportant`, `isUrgent`.
- **Các bước xử lý:**
  1. Người dùng mở `TaskModal` (`handleOpenAddTaskModal`), điền `TaskForm` và submit.
  2. `createTaskSchema` kiểm tra toàn bộ trường dữ liệu.
  3. `handleAddTask` kiểm tra `groups.length === 0` và `isDuplicateTask(newTask.title)`.
  4. `runOptimisticMutation` tạo task tạm (`__optimistic_task_N`), cập nhật UI và gọi `repository.addTask(newTask)`.
  5. Nếu `res?.task` hợp lệ: xác nhận `res.groups`, hiện `showSuccessAlert(t("alertTaskCreated"))`, đóng `TaskModal`.
- **Validation (`src/schema/task-schema.js`):**
  - `title`: bắt buộc, 1–20 ký tự, không trùng với Task khác (`normalizeText`).
  - `description`: bắt buộc, 1–50 ký tự.
  - `priority`: thuộc `["none", "low", "medium", "high"]`.
  - `startDate`, `dueDate`: định dạng ngày hợp lệ (`isValidDateString`), và nếu có cả hai thì `dueDate >= startDate` (`valDueAfterStart`).
  - `subtasks`: mỗi subtask `title` 1–60 ký tự.
- **Kết quả đầu ra:** Task mới xuất hiện trong Group đích và các Smart List / View tương ứng.
- **Trường hợp lỗi:** Thiếu Group (`alertNoGroupsTitle`), trùng tên Task (`alertTaskExistsTitle`), lỗi validation hiển thị inline dưới từng trường, hoặc Group đích không hợp lệ (`alertInvalidGroupTitle`) -> rollback.
- **Thành phần liên quan:** `TaskForm` (`src/components/group/task/task-form.jsx`), `createTaskSchema`, `useTodo.handleAddTask`, `MemoryRepository.todo.addTask`.

### 5. Sửa Task (`handleUpdateTask`)
- **Mục đích:** Cập nhật thông tin hoặc chuyển Group của một Task hiện có.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Task tồn tại (`taskToEdit != null`).
- **Dữ liệu đầu vào:** Toàn bộ payload từ `TaskForm` kèm `id` của Task đang sửa.
- **Các bước xử lý:**
  1. Người dùng nhấn Edit -> `handleOpenEditTaskModal(task)`.
  2. `TaskForm` điền sẵn giá trị của `taskToEdit`, người dùng chỉnh sửa và submit.
  3. `createTaskSchema(groups, taskToEdit.id, t)` kiểm tra hợp lệ.
  4. `handleUpdateTask` kiểm tra trùng tên (`isDuplicateTask(updatedTask.title, updatedTask.id)`), chạy `runOptimisticMutation` với `lockKey: todo:updateTask:{id}` và gọi `repository.updateTask`.
  5. Thành công: cập nhật `res.groups`, hiện `showSuccessAlert(t("alertTaskUpdated"))`, đóng modal.
- **Kết quả đầu ra:** Task được cập nhật nội dung; nếu đổi `status`, Task tự động chuyển sang Group mới.
- **Trường hợp lỗi:** Trùng tên Task (`valTitleDuplicate`), validation inline lỗi, hoặc lỗi repository -> rollback.
- **Thành phần liên quan:** `TaskItem`, `SmartTaskRow`, `TaskForm`, `useTodo.handleUpdateTask`, `MemoryRepository.todo.updateTask`.

### 6. Xóa Task (`handleDeleteTask`)
- **Mục đích:** Xóa vĩnh viễn một Task khỏi Group.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Task không đang bị khóa bởi `todo:deleteTask:{taskId}`.
- **Dữ liệu đầu vào:** `taskId`.
- **Các bước xử lý:**
  1. Người dùng nhấn nút Delete trên `TaskItem`, `SmartTaskRow`, hoặc `KanbanPage`.
  2. Nếu `confirmBeforeDelete === true`, hiện `showConfirmAlert`; nếu hủy thì dừng.
  3. `runOptimisticMutation` (`isDelete: true`) xóa Task khỏi UI và gọi `repository.deleteTask(taskId)`.
  4. Thành công: xác nhận state và hiện `showSuccessAlert(t("alertTaskDeleted"))`.
- **Kết quả đầu ra:** Task bị loại bỏ khỏi toàn bộ hệ thống.
- **Trường hợp lỗi:** Lỗi repository -> rollback và hiện `showErrorAlert`.
- **Thành phần liên quan:** `TaskItem`, `SmartTaskRow`, `KanbanPage`, `useTodo.handleDeleteTask`, `MemoryRepository.todo.deleteTask`.

### 7. Thay đổi trạng thái Task (`handleToggleTaskComplete`)
- **Mục đích:** Chuyển đổi trạng thái hoàn thành (`completed: true/false`) của Task.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Không đang có mutation `todo:complete:{taskId}` hoặc `todo:deleteTask:{taskId}`.
- **Dữ liệu đầu vào:** `taskId`.
- **Các bước xử lý:**
  1. Người dùng nhấn nút tròn/checkbox hoàn thành hoặc nút Restore trên `SmartTaskRow`, `KanbanPage`, hoặc `MatrixPage`.
  2. `handleToggleTaskComplete` chạy `runOptimisticMutation` với `op: toggleTaskComplete`.
  3. `applyTodoOptimisticOp` xác định trạng thái hiện tại qua `isTaskCompleted(task, group.type)`, đảo ngược `completed` và gán `completedAt` (ISO string hoặc `null`).
  4. Gọi `repository.toggleTaskComplete(taskId)` để xác nhận.
- **Lưu ý:** Trên `TaskItem` ở trang `/home` (`TodoPage`), không có nút checkbox hoàn thành riêng mà chỉ có dropdown chuyển Group; người dùng có thể sửa trạng thái hoàn thành qua `TaskForm` hoặc tại các trang `SmartListPage`, `SearchPage`, `KanbanPage`, `CalendarPage`, `MatrixPage`, `FiltersPage`, `TagsPage`.
- **Thành phần liên quan:** `SmartTaskRow`, `KanbanPage`, `MatrixPage`, `useTodo.handleToggleTaskComplete`, `isTaskCompleted` (`src/utils/task-selectors.js`).

### 8. Chuyển Task giữa các Group (`handleChangeStatus`)
- **Mục đích:** Di chuyển một Task từ Group hiện tại sang Group khác.
- **Actor:** Người dùng.
- **Điều kiện thực hiện:** Group đích tồn tại và khác Group hiện tại.
- **Dữ liệu đầu vào:** `taskId`, `newStatus` (ID Group đích).
- **Các bước xử lý:**
  1. Người dùng chọn Group mới trong `<select>` trên `TaskItem` / `SmartTaskRow`, hoặc kéo thả thẻ Task sang cột Group khác trên `KanbanPage`.
  2. `handleChangeStatus(taskId, newStatus)` gọi `runOptimisticMutation` (`op: moveTaskToGroup`).
  3. `applyTodoOptimisticOp` gỡ Task khỏi Group cũ và thêm vào cuối mảng `tasks` của Group đích với `status: targetGroup.id`.
  4. Gọi `repository.moveTaskToGroup(taskId, newStatus)` để xác nhận.
- **Kết quả đầu ra:** Task nằm trong Group mới.
- **Trường hợp lỗi:** Group đích không tồn tại hoặc lỗi repository -> rollback về Group cũ.
- **Thành phần liên quan:** `TaskItem`, `SmartTaskRow`, `KanbanPage`, `useTodo.handleChangeStatus`, `MemoryRepository.todo.moveTaskToGroup`.

### 9. Tìm kiếm và lọc dữ liệu
- **Mục đích:** Tìm nhanh Group/Task theo từ khóa hoặc lọc Task theo nhiều tiêu chí.
- **Actor:** Người dùng.
- **Các bước xử lý:**
  - **Tìm kiếm toàn cục (`Header` + `useHeaderLogic` + `SearchPage`):**
    1. Người dùng nhập từ khóa vào ô tìm kiếm trên `Header` (hoặc nhấn `/`) và submit.
    2. `useHeaderLogic.handleSearchGroup` trim từ khóa: nếu rỗng -> điều hướng về `/home`; nếu có từ khóa -> điều hướng tới `/search?q=<keyword>`.
    3. `SearchPage` đọc `q`, gọi `searchGroupsAndTasks(groups, keyword, tags)` (`src/utils/task-selectors.js#L294-L317`) để tách `matchingGroups` (khớp `group.title`) và `matchingTasks` (khớp `title`, `description`, `groupTitle`, `priority`, tên `tag`, từ khóa trạng thái `completed/done/incomplete/active/todo`).
    4. Người dùng có thể lọc tiếp `matchingTasks` theo `priorityFilter`, `completionFilter`, `tagFilter` ngay trên `SearchPage`.
  - **Lọc & Sắp xếp trên Smart List (`SmartListPage` + `TaskToolbar`):** Lọc theo độ ưu tiên, Tag và sắp xếp (`default` ghim trước, `priority_desc`, `due_date_asc`, `title_asc`, `group`, `completed_desc`).
  - **Bộ lọc đa điều kiện (`FiltersPage` + `useFiltersLogic`):** Kết hợp từ khóa, nhiều độ ưu tiên, nhiều Group, nhiều Tag, trạng thái hoàn thành, hạn chót (`overdue`, `today`, `tomorrow`, `next7days`, `no_date`), chỉ Task ghim (`pinnedOnly`), và cho phép lưu/sửa/xóa Custom Filter.

---

## PHẦN IV. PHÂN TÍCH KIẾN TRÚC

### 1. Cấu trúc thư mục thực tế (`src/`)
- `src/main.jsx`, `src/App.jsx`: Điểm khởi chạy và bọc `BrowserRouter` + `TodoProvider`.
- `src/routes/app-router.jsx`: Định nghĩa toàn bộ route và `React.lazy` cho các trang phụ.
- `src/context/TodoContext.jsx`: Context trung tâm quản lý bootstrap, state dùng chung, điều phối các domain hooks và phím tắt.
- `src/pages/`: Chứa 14 trang (`todo`, `home`, `search`, `smart-list`, `filters`, `tags`, `kanban`, `calendar`, `timeline`, `habits`, `pomodoro`, `matrix`, `statistics`, `settings`, `not-found`).
- `src/components/`: Các thành phần giao diện (`bootstrap-gate.jsx`, `modal.jsx`, `button/`, `layout/`, `header/`, `sidebar/`, `group/`, `group/task/`, `task/`).
- `src/hooks/`: Các custom hooks (`useOptimisticState.js`, `useMutationTracker.js`, `useKeyboardShortcuts.js`, `useTagsLogic.js`, `useFiltersLogic.js`, `useHabitsLogic.js`, `usePomodoroLogic.js`, `useSettingsLogic.js`, `useScrollHeader.js`).
- `src/schema/`: Định nghĩa Zod validation schemas (`group-schema.js`, `task-schema.js`, `tag-schema.js`, `filter-schema.js`, `normalize.js`).
- `src/repositories/`: Giao diện contract và `MemoryRepository.js` lưu trữ trong bộ nhớ RAM.
- `src/constants/`: Dữ liệu mặc định (`default-groups.js`), đa ngôn ngữ (`i18n.js`), cấu hình menu & route (`navigation.js`).
- `src/utils/`: Các hàm thuần túy (`task-selectors.js`, `date-utils.js`, `habit-utils.js`, `error-mapper.js`).
- `src/sweetalert/`: Wrapper cho `sweetalert2`.

### 2. Bảng tổng hợp thành phần kiến trúc

| Thành phần | Vai trò | Chức năng | File |
|---|---|---|---|
| `App` | Root Component | Bọc `BrowserRouter`, `TodoProvider` và `AppRoutes` | `src/App.jsx` |
| `AppRoutes` | Router | Ánh xạ URL tới `MainLayout` và các Page (lazy loading) | `src/routes/app-router.jsx` |
| `TodoProvider` | Global State / Context | Bootstrap dữ liệu từ repository, cung cấp state & actions cho toàn app, xử lý `selectedGroupId`, sidebar và keyboard shortcuts | `src/context/TodoContext.jsx` |
| `BootstrapGate` | Gate UI | Hiển thị màn hình loading hoặc lỗi kèm nút Retry khi khởi tạo workspace | `src/components/bootstrap-gate.jsx` |
| `MainLayout` | Layout Shell | Kết hợp `Sidebar`, `Header`, `<Outlet />` và 2 `Modal` dùng chung (`GroupForm`, `TaskForm`) | `src/components/layout/main-layout.jsx` |
| `Header` | Navigation & Search Bar | Nút toggle sidebar, tiêu đề trang, ô tìm kiếm, nút Add Task, menu Quick Actions, shortcut Settings | `src/components/header/header.jsx` |
| `useHeaderLogic` | Custom Hook | Quản lý form tìm kiếm trên Header, đồng bộ tham số `?q=` và điều hướng `/search` | `src/components/header/useHeaderLogic.jsx` |
| `Sidebar` | Navigation Sidebar | Hiển thị mục điều hướng, bộ đếm (`getSidebarCounts`), danh sách Group, nút thêm/reset Group, responsive mobile drawer | `src/components/sidebar/sidebar.jsx` |
| `Modal` | UI Overlay | Hộp thoại dùng chung, hỗ trợ đóng bằng Esc / click backdrop | `src/components/modal.jsx` |
| `Button` | UI Primitive | Nút bấm chuẩn hóa theo `variant` (`add`, `edit`, `delete`, `search`, `save`, `cancel`, `menu`, `item_menu`, `reset`) | `src/components/button/button.jsx` |
| `TodoPage` / `HomePage` | Main Board Page | Hiển thị toàn bộ Group và Task, xử lý cuộn tới `pendingScrollGroupId` | `src/pages/todo/index.jsx`, `src/pages/home/index.jsx` |
| `useTodo` | Core Domain Hook | Quản lý CRUD Group & Task, modal state, kiểm tra trùng tên, toggle complete/pin/subtask, cập nhật dates/quadrant | `src/pages/todo/useTodoLogic.jsx` |
| `GroupList`, `GroupItem`, `GroupMenu` | Group UI Components | Render lưới Group, tiêu đề, menu thao tác Group (Add Task, Edit, Delete) | `src/components/group/*.jsx` |
| `TaskList`, `TaskItem`, `TaskForm` | Task UI Components | Render danh sách Task đơn giản trên Board và Form tạo/sửa Task đầy đủ (Tags, Subtasks, Dates, Priority, Options) | `src/components/group/task/*.jsx` |
| `GroupForm` | Group Form Component | Form tạo/sửa Group tích hợp `react-hook-form` và `createGroupSchema` | `src/components/group/group-form.jsx` |
| `SmartTaskRow`, `TaskToolbar` | Enhanced Task UI | Hàng Task giàu thông tin (checkbox hoàn thành, pin, tags, subtasks, ngày, đổi Group) và thanh lọc/sắp xếp | `src/components/task/*.jsx` |
| `SearchPage` | Search View | Hiển thị kết quả tìm kiếm Group & Task theo `?q=` kèm bộ lọc phụ | `src/pages/search/index.jsx` |
| `SmartListPage`, `FiltersPage`, `TagsPage` | Organization Pages | Danh sách thông minh, bộ lọc đa điều kiện lưu trữ được, quản lý Tag | `src/pages/{smart-list,filters,tags}/index.jsx` |
| `KanbanPage`, `CalendarPage`, `TimelinePage` | View Pages | Bảng Kanban kéo thả, Lịch Month/Week/Day, dòng thời gian | `src/pages/{kanban,calendar,timeline}/index.jsx` |
| `HabitsPage`, `PomodoroPage`, `MatrixPage`, `StatisticsPage`, `SettingsPage` | Productivity & Config | Theo dõi thói quen, đồng hồ Pomodoro, Ma trận Eisenhower, biểu đồ Recharts, cài đặt giao diện/ngôn ngữ/phím tắt | `src/pages/{habits,pomodoro,matrix,statistics,settings}/index.jsx` |
| `useOptimisticState`, `useMutationTracker` | State Infrastructure | Quản lý hàng đợi optimistic ops, rollback khi lỗi, khóa mutation chống double-submit | `src/hooks/useOptimisticState.js`, `src/hooks/useMutationTracker.js` |
| `task-selectors.js`, `date-utils.js`, `error-mapper.js` | Utilities | Hàm lọc/sắp xếp/tìm kiếm Task, xử lý ngày local `YYYY-MM-DD`, chuẩn hóa lỗi thành thông báo i18n | `src/utils/*.js` |
| `MemoryRepository` | In-Memory Data Layer | Lưu trữ tạm thời state trong RAM, mô phỏng bất đồng bộ qua serial queue | `src/repositories/memory/MemoryRepository.js` |

### 3. Luồng truyền Props & Cập nhật State
- **Cập nhật State:** Component gọi hàm handler từ `TodoContext` (ví dụ `handleAddTask`) -> Hook gọi `runOptimisticMutation` -> `enqueueOptimisticOp` cập nhật `groups` ngay lập tức -> `MemoryRepository` thực thi bất đồng bộ -> `resolveOptimisticOp` (ghi nhận kết quả) hoặc `rollbackOptimisticOp` (khôi phục nếu lỗi).
- **Truyền Props:** `MainLayout` lấy state modal & handlers từ `useTodoContext()` truyền xuống `Modal`, `GroupForm`, `TaskForm`. `TodoPage` lấy `groups` và handlers từ `useTodoContext()` truyền xuống `GroupList` -> `GroupItem` -> `GroupMenu` & `TaskList` -> `TaskItem`.

---

## PHẦN V. MÃ NGUỒN PLANTUML

Toàn bộ các sơ đồ PlantUML đã được tách thành các file `.puml` độc lập trong thư mục `docs/uml/`:

1. `docs/uml/use-case.puml` — Sơ đồ Use Case tổng thể hệ thống Frontend.
2. `docs/uml/activity-group.puml` — Sơ đồ hoạt động nghiệp vụ Quản lý Group (Thêm, Sửa, Xóa).
3. `docs/uml/activity-task.puml` — Sơ đồ hoạt động nghiệp vụ Quản lý Task & Thay đổi trạng thái Task.
4. `docs/uml/activity-search.puml` — Sơ đồ hoạt động Tìm kiếm & Lọc dữ liệu.
5. `docs/uml/sequence-group.puml` — Sơ đồ tuần tự CRUD Group.
6. `docs/uml/sequence-task.puml` — Sơ đồ tuần tự CRUD Task & Di chuyển Group.
7. `docs/uml/component.puml` — Sơ đồ thành phần kiến trúc Frontend.
8. `docs/uml/class-model.puml` — Sơ đồ mô hình cấu trúc thực thể dữ liệu Frontend (`Group`, `Task`, `Subtask`, `Tag`, `CustomFilter`, `Habit`, `Settings`).

---

## PHẦN VI. ĐỐI CHIẾU VÀ KIỂM TRA

### 1. Đối chiếu Use Case với Source Code
- Toàn bộ Use Case trong `use-case.puml` đều ánh xạ trực tiếp tới route trong `src/routes/app-router.jsx` và handler trong `src/context/TodoContext.jsx` / `src/pages/todo/useTodoLogic.jsx`.
- Quan hệ `<<extend>>` xác nhận xóa (`UC_ConfirmDelete`) khớp với điều kiện `if (confirmBeforeDelete)` tại `useTodoLogic.jsx#L596` và `#L626`.
- Không đưa các chức năng chưa triển khai (Backend sync, Auth/Login) vào Use Case.

### 2. Đối chiếu Activity Diagram với Logic thực tế
- `activity-group.puml`: Khớp 100% với 2 tầng kiểm tra: `createGroupSchema` trong `GroupForm` (trim, min 1, max 20, duplicate check) và `handleAddGroup` / `handleUpdateGroup` / `handleDeleteGroup` trong `useTodoLogic.jsx`.
- `activity-task.puml`: Khớp với `createTaskSchema` (`title` 1–20, `description` 1–50, `dueDate >= startDate`, duplicate check), kiểm tra `groups.length === 0`, và các nhánh `moveTaskToGroup`, `toggleTaskComplete`, `deleteTask`.
- `activity-search.puml`: Khớp với `useHeaderLogic.handleSearchGroup` (rỗng -> `/home`, có từ khóa -> `/search?q=...`) và `SearchPage` (`searchGroupsAndTasks` + `filterTasks` + `sortTasks`).

### 3. Đối chiếu Sequence Diagram với Component & Hook thực tế
- Tên các participant (`TodoPage`, `MainLayout`, `Modal`, `GroupForm`, `TaskForm`, `createGroupSchema`, `createTaskSchema`, `useTodo`, `useOptimisticState`, `useMutationTracker`, `MemoryRepository.todo`, `sweetalert2`) khớp chính xác với tên file và symbol trong mã nguồn.
- Không có thành phần Backend hay Database nào bị thêm vào sơ đồ.

### 4. Kiểm tra cú pháp PlantUML
- Tất cả 8 file `.puml` đều bắt đầu bằng `@startuml <name>` và kết thúc bằng `@enduml`, sử dụng cú pháp chuẩn cho Use Case, Activity (cú pháp mới `if/elseif/else/endif` với swimlane `|...|`), Sequence (`participant`, `alt/else/end`, `opt/end`, `autonumber`), Component (`package`, `[]`, `-->`), và Class (`class`, `*--`, `o--`).

### 5. Những điểm cần lưu ý / Ghi nhận từ mã nguồn
1. **Dữ liệu chỉ lưu trong RAM:** `MemoryRepository.js#L147` ghi chú rõ `"Internal in-memory state (resets on page reload)"`. Không có `localStorage` hay API persistence.
2. **Code dư thừa chưa gắn vào UI:** `useScrollHeader.js` và `MenuProp` (`src/components/header/menu/menu-prop.jsx`), cùng hàm `handleResetGroups` trong `useHeaderLogic.jsx` hiện không được `Header` sử dụng (thay vào đó `Header` dùng `resetAllGroups` từ `TodoContext`).
3. **Thông báo trùng tên Group ở `GroupForm`:** Trong `createGroupSchema` (`src/schema/group-schema.js#L34`), lỗi trùng tên đặt `{ message: "" }`, sau đó `GroupForm.handleInvalidSubmit` (`group-form.jsx#L75-L78`) bắt `groupError.type === "custom"` để hiện `showErrorAlert` thay vì lỗi inline.
