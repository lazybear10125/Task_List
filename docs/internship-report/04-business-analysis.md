# 04. PHÂN TÍCH NGHIỆP VỤ CHI TIẾT THEO MODULE

Tài liệu này mô tả chi tiết nghiệp vụ của từng module trong ứng dụng `Todo_List` (`src/`) theo đúng 10 tiêu chí: Mục đích, Chức năng, Dữ liệu đầu vào, Dữ liệu đầu ra, Quy trình xử lý, Điều kiện hợp lệ, Trường hợp lỗi, Component liên quan, Hook/Repository liên quan và Trạng thái triển khai thực tế.

---

## 4.1. Module Quản lý Nhóm và Công việc cốt lõi (Groups & Tasks)

- **Mục đích:** Cho phép người dùng tổ chức công việc theo từng nhóm danh sách và thực hiện đầy đủ vòng đời CRUD, di chuyển, hoàn thành, ghim, đặt lịch và gắn thẻ.
- **Chức năng chính:** Thêm/sửa/xóa/khôi phục mặc định Nhóm; Thêm/sửa/xóa/hoàn thành/ghim/chuyển nhóm/cập nhật ngày/cập nhật góc ma trận/tick subtask Công việc.
- **Dữ liệu đầu vào:**
  - Nhóm: `title` (chuỗi).
  - Công việc: `title`, `description`, `status` (id nhóm), `priority`, `startDate`, `dueDate`, `tagIds`, `subtasks`, `pinned`, `completed`, `inInbox`, `isImportant`, `isUrgent`.
- **Dữ liệu đầu ra:** Mảng `groups` mới (mỗi nhóm chứa mảng `tasks`) đồng bộ vào `optimisticStore` của `useTodo`, kích hoạt cập nhật tất cả view phụ thuộc.
- **Quy trình xử lý tạo/sửa công việc:**
  1. Người dùng mở `Modal` chứa `TaskForm` qua `handleOpenAddTaskModal` hoặc `handleOpenEditTaskModal`.
  2. `react-hook-form` xác thực bằng `zodResolver(createTaskSchema(groups, taskToEdit?.id, t))`.
  3. Nếu hợp lệ, gọi `handleSaveTask` → phân nhánh `handleAddTask` hoặc `handleUpdateTask` trong `src/pages/todo/useTodoLogic.jsx`.
  4. Kiểm tra nghiệp vụ bổ sung (`groups.length === 0`, `isDuplicateTask`).
  5. Gọi `runOptimisticMutation`: khóa thao tác (`todo:addTask` / `todo:updateTask:{id}`), cập nhật ngay UI qua `applyTodoOptimisticOp`, gọi `repository.addTask` / `repository.updateTask`.
  6. Nếu thành công (`res?.task` hợp lệ): cập nhật `confirmedRef`, hiện `showSuccessAlert`, đóng modal. Nếu lỗi: rollback về `confirmedRef` và hiện `showErrorAlert`.
- **Quy trình di chuyển nhóm (`handleChangeStatus`) & hoàn thành (`handleToggleTaskComplete`):**
  - `moveTaskToGroup(taskId, newStatus)`: kiểm tra nhóm đích tồn tại và khác nhóm hiện tại; xóa task khỏi nhóm cũ, thêm vào cuối mảng `tasks` của nhóm đích với `status: targetGroup.id`.
  - `toggleTaskComplete(taskId)`: xác định trạng thái hiện tại bằng `isTaskCompleted(task, group.type)`, đảo ngược boolean `completed`, gán `completedAt = new Date().toISOString()` hoặc `null`.
- **Điều kiện hợp lệ (Validation):**
  - Tên nhóm: bắt buộc sau `trim()`, tối đa 20 ký tự, không trùng tên nhóm khác (không phân biệt hoa/thường qua `normalizeText`).
  - Tiêu đề task: bắt buộc sau `trim()`, tối đa 20 ký tự, không trùng tiêu đề bất kỳ task nào trên toàn bộ các nhóm.
  - Mô tả task: bắt buộc sau `trim()`, tối đa 50 ký tự.
  - Ngày: `startDate` và `dueDate` nếu nhập phải hợp lệ (`isValidDateString`), và nếu có cả hai thì `dueDate >= startDate`.
  - Subtask: tiêu đề từ 1 đến 60 ký tự.
- **Các trường hợp lỗi & ngoại lệ:**
  - Chưa có nhóm nào mà bấm thêm task → `showErrorAlert("No groups available")`.
  - Trùng tên nhóm/task → `showErrorAlert` / `showWarningAlert`.
  - Nhóm đích không tồn tại khi `repository.addTask` trả `task: null` → rollback và báo lỗi `alertInvalidGroupMsg`.
  - Lỗi bất đồng bộ từ Repository (giả lập qua `__MEMORY_REPO_SIMULATOR__`) → rollback optimistic op và hiện `formatUserError`.
  - Thao tác trùng lặp khi đang pending hoặc entity đang bị xóa → bị `useMutationTracker` bỏ qua (`skipped: true`).
- **Component liên quan:** `GroupList`, `GroupItem`, `GroupMenu`, `GroupForm`, `TaskList`, `TaskItem`, `TaskForm`, `SmartTaskRow`, `Modal`, `MainLayout`.
- **Hook / Repository liên quan:** `useTodo` (`src/pages/todo/useTodoLogic.jsx`), `MemoryRepository.todo`.
- **Trạng thái triển khai:** **Đã triển khai và hoạt động đầy đủ trong bộ nhớ RAM**. *(Lưu ý nhỏ: khi mới khởi tạo `defaultGroups`, 3 task ở nhóm `Complete` không có trường boolean `completed`, nên nếu di chuyển chúng sang nhóm khác mà chưa bấm hoàn thành thủ công, `isTaskCompleted` sẽ tự chuyển thành `false` vì `group.type !== "complete"`).*

---

## 4.2. Module Danh sách thông minh & Tìm kiếm (Smart Lists & Search)

- **Mục đích:** Gom nhóm và truy xuất nhanh công việc theo ngữ cảnh thời gian, trạng thái hoặc từ khóa tìm kiếm toàn cục.
- **Chức năng:** 6 Smart Lists (`/inbox`, `/today`, `/tomorrow`, `/next-7-days`, `/all-tasks`, `/completed`) + trang kết quả tìm kiếm (`/search?q=...`).
- **Dữ liệu đầu vào:** `groups`, `tags`, đường dẫn URL (`location.pathname` hoặc query `q`), lựa chọn từ `TaskToolbar` (`sortBy`, `priorityFilter`, `tagFilter`) hoặc bộ lọc trên `SearchPage` (`priorityFilter`, `completionFilter`, `tagFilter`).
- **Dữ liệu đầu ra:** Danh sách `matchingGroups` (ở SearchPage) và `visibleTasks` / `overdueTasks` đã được chuẩn hóa (`normalizeTaskView`), lọc (`filterTasks`) và sắp xếp (`sortTasks`).
- **Quy trình xử lý:**
  - `getSmartListTasks(groups, listType)` làm phẳng các nhóm thành mảng task chuẩn hóa và lọc theo điều kiện của từng Smart List (xem `src/utils/task-selectors.js` dòng 96–138).
  - Với `/today`, gọi thêm `getOverdueTasks(groups)` để tách riêng khung cảnh báo Quá hạn (`dueDate < todayKey` và chưa hoàn thành).
  - Trên `SearchPage`, `useHeaderLogic` đồng bộ ô tìm kiếm trên Header với URL `?q=...`. `searchGroupsAndTasks` tìm các nhóm có `title` chứa từ khóa và tìm các task khớp từ khóa trên 6 trường (`title`, `description`, `groupTitle`, `priority`, tên các `tag`, và chuỗi trạng thái `"completed done"` / `"incomplete active todo"`).
- **Điều kiện hợp lệ & Ngoại lệ:** Từ khóa tìm kiếm rỗng khi submit form Header sẽ điều hướng về `/home`; vào `/search` không có `?q=` hiển thị hướng dẫn nhập từ khóa; có từ khóa nhưng không khớp hiện trạng thái `SearchX` kèm nút quay lại/xóa từ khóa.
- **Component / Hook / Repository liên quan:** `SmartListPage`, `SearchPage`, `TaskToolbar`, `SmartTaskRow`, `Header`, `useHeaderLogic`, `task-selectors.js`.
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**. *(Ghi nhận nhỏ: chuỗi trạng thái tìm kiếm chỉ so khớp từ khóa tiếng Anh `"completed done"` / `"incomplete active todo"` ngay cả khi giao diện đang đặt tiếng Việt).*

---

## 4.3. Module Quản lý Thẻ (Tags)

- **Mục đích:** Phân loại công việc linh hoạt theo nhiều nhãn màu xuyên suốt các nhóm.
- **Chức năng:** Tạo, sửa, xóa thẻ; chọn 1 trong 8 màu `TAG_COLORS` hoặc bảng màu tùy chọn (`<input type="color">`); lọc công việc theo thẻ; tạo nhanh thẻ ngay trong `TaskForm`.
- **Dữ liệu đầu vào:** `{ id?, name, color }`.
- **Dữ liệu đầu ra:** Danh sách `tags` cập nhật và đồng bộ gỡ `tagId` khỏi mọi `task.tagIds` khi xóa thẻ.
- **Quy trình xử lý (đặc biệt luồng Xóa Tag liên kết 2 domain):**
  1. Trong `useTagsLogic.handleDeleteTag(tagId)`: gọi trước `onTagDeleteOptimistic(tagId)` (`todo.beginOptimisticRemoveTagFromTasks`) để gỡ tạm `tagId` khỏi giao diện các task.
  2. Chạy `runOptimisticMutation` gọi `repository.deleteTag(tagId)`.
  3. Khi xóa tag ở repo thành công (`onSuccess`), gọi `onTagDeleted(tagId, taskOpId)` (`todo.handleRemoveTagFromTasks`) gọi tiếp `repository.removeTagFromTasks(tagId)` và resolve op của `todo`.
  4. Nếu có lỗi hoặc bị skip, gọi `onTagDeleteRollback(taskOpId)`.
- **Điều kiện hợp lệ:** Tên thẻ 1–20 ký tự, không trùng tên thẻ đã có (`isDuplicateTag`); màu hex dạng `/^#[0-9a-fA-F]{6}$/` (nếu sai tự fallback về `TAG_COLORS[0]`).
- **Trường hợp lỗi:** Để trống tên (`showInforAlert`), vượt quá 20 ký tự hoặc trùng tên (`showErrorAlert`). Khi tạo nhanh trong `TaskForm` ở chế độ `{ silent: true }`, lỗi hiển thị nội tuyến bằng `quickTagError`.
- **Component / Hook / Repository liên quan:** `TagsPage`, `TaskForm`, `useTagsLogic`, `useTodo`, `MemoryRepository.tag`, `MemoryRepository.todo`.
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**. *(Ghi nhận kỹ thuật: `createTagSchema` tồn tại trong `src/schema/tag-schema.js` nhưng `TagsPage` chưa dùng `react-hook-form`, mà validate trực tiếp trong `useTagsLogic.js`; ngoài ra nếu `repository.deleteTag` thành công nhưng `removeTagFromTasks` ném lỗi giả lập, hai store có thể lệch nhau tạm thời).*

---

## 4.4. Module Bộ lọc tùy chỉnh (Custom Filters)

- **Mục đích:** Cho phép kết hợp nhiều điều kiện phức tạp cùng lúc và lưu thành bộ lọc dùng lại nhanh.
- **Chức năng:** Cấu hình 7 điều kiện lọc (`keyword`, `completion`, `dueFilter`, `priorities[]`, `pinnedOnly`, `groupIds[]`, `tagIds[]`), xem kết quả khớp theo thời gian thực, lưu/cập nhật/áp dụng/xóa bộ lọc.
- **Dữ liệu đầu vào:** Tên bộ lọc `name` và object `conditions`.
- **Dữ liệu đầu ra:** Danh sách `customFilters` và danh sách `matchingTasks` sau `filterTasks` + `sortTasks`.
- **Điều kiện hợp lệ:** Tên bộ lọc bắt buộc sau `trim()`, tối đa 30 ký tự, không trùng tên bộ lọc khác (`isDuplicateFilter`).
- **Trường hợp lỗi:** Tên rỗng (`showInforAlert`), dài > 30 ký tự hoặc trùng tên (`showErrorAlert`).
- **Component / Hook / Repository liên quan:** `FiltersPage`, `SmartTaskRow`, `useFiltersLogic`, `MemoryRepository.filter`, `filterTasks` (`task-selectors.js`).
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**. *(Ghi nhận: tiêu chí sắp xếp `sortBy` trên `FiltersPage` là state cục bộ, không được lưu vào `CustomFilter.conditions`; `createCustomFilterSchema` trong `src/schema/filter-schema.js` cũng chưa được kết nối vào form mà validate qua `useFiltersLogic`).*

---

## 4.5. Module Lịch, Kanban, Dòng thời gian và Ma trận Eisenhower

| Module | Mục đích & Chức năng | Đầu vào / Thao tác | Quy tắc xử lý & Ngoại lệ | Thành phần liên quan |
| :--- | :--- | :--- | :--- | :--- |
| **Calendar (`/calendar`)** | Lập lịch theo `Month` (lưới 42 ô), `Week` (7 ngày), `Day`. Kéo-thả đổi ngày task, panel `Selected Day`, panel `Unscheduled Tasks`. | `anchorDateKey`, `selectedDateKey`, `viewMode`, `showCompleted`, sự kiện drag/drop `text/task-id`. | Nếu task có cả `startDate` & `dueDate`, kéo sang ngày mới sẽ dịch cả 2 mốc giữ nguyên khoảng cách `span`. Nếu chỉ có `startDate`, chỉ cập nhật `startDate`. `MemoryRepository.updateTaskDates` tự ép `dueDate = startDate` nếu `dueDate < startDate`. | `CalendarPage`, `date-utils.js`, `useTodo.handleUpdateTaskDates` |
| **Kanban (`/kanban`)** | Bảng cột theo danh sách `groups`. Kéo-thả task giữa các cột, lọc theo từ khóa/ưu tiên/thẻ/trạng thái, thao tác nhanh trên thẻ. | `keyword`, `priorityFilter`, `tagFilter`, `completionFilter`, `targetGroupId` khi thả. | Nếu chưa có nhóm nào thì hiện thông báo kèm nút `Create Group`. Thả vào chính nhóm cũ sẽ được `moveTaskToGroup` bỏ qua không thay đổi vị trí. | `KanbanPage`, `useTodo.handleChangeStatus` |
| **Timeline (`/timeline`)** | Xem tiến độ dạng thanh ngang theo thang `Day` (7 ngày), `Week` (14 ngày), `Month` (tháng). | `scale`, `anchorDateKey`, `groupFilter`, `priorityFilter`, `tagFilter`, `showCompleted`. | Task có khoảng ngày giao với cửa sổ hiển thị được vẽ bằng CSS Grid `gridColumn: startCol / span spanCols`. Task ngoài cửa sổ hiển thị nhãn `Earlier`/`Later` kèm nút `Jump to date`. Task chưa có ngày nằm ở khu vực `Unscheduled Tasks` có nút `Schedule Today`. | `TimelinePage`, `getTaskEffectiveRange`, `useTodo.handleUpdateTaskDates` |
| **Eisenhower Matrix (`/matrix`)** | Phân loại 4 góc phần tư (`Q1: Quan trọng & Khẩn cấp`, `Q2: Quan trọng & Không khẩn cấp`, `Q3: Không quan trọng & Khẩn cấp`, `Q4: Còn lại`). | Kéo-thả giữa 4 ô, hoặc chọn từ dropdown; lọc theo nhóm/thẻ/trạng thái (mặc định `active`). | Cập nhật 2 cờ `isImportant` và `isUrgent` qua `handleUpdateTaskQuadrant`. Bấm `+` ở từng ô sẽ mở `TaskForm` điền sẵn 2 cờ tương ứng. | `MatrixPage`, `useTodo.handleUpdateTaskQuadrant` |

- **Trạng thái triển khai:** Tất cả 4 chế độ xem đều **đã triển khai và hoạt động đồng bộ**. *(Ghi nhận: `showCompleted` cục bộ ở Calendar và Timeline chỉ lấy giá trị khởi tạo từ `settings.showCompletedTasks` lúc mount).*

---

## 4.6. Module Pomodoro (`/pomodoro`)

- **Mục đích:** Bộ đếm tập trung theo kỹ thuật Pomodoro, liên kết thời gian tập trung với công việc thực tế và lưu lịch sử phiên.
- **Chức năng:** Chuyển chế độ (`focus`, `shortBreak`, `longBreak`), Start/Pause/Resume/Reset, liên kết công việc chưa hoàn thành, chỉnh thời lượng, bật/tắt tự động chuyển phiên, âm thanh Web Audio, thông báo trình duyệt, thống kê và lịch sử phiên.
- **Dữ liệu đầu vào:** `durations` (`focus`: 1–180 phút, `shortBreak`: 1–60 phút, `longBreak`: 1–60 phút), `longBreakInterval` (2–8), `linkedTaskId`, `autoSwitch`, `soundEnabled`.
- **Dữ liệu đầu ra:** Bộ đếm `secondsLeft` đồng bộ toàn cục qua `TodoContext` (chuyển sang trang khác bộ đếm vẫn chạy vì hook gắn ở `TodoProvider`), mảng `sessions` và `pomodoroStats`.
- **Quy trình xử lý khi hết giờ:**
  1. `useEffect` chạy `setInterval` mỗi `250ms` tính `remaining = Math.ceil((targetEndTimeRef.current - Date.now()) / 1000)`.
  2. Khi `remaining <= 0`, gọi `completeActiveSession()`:
     - Nếu phiên vừa xong là `"focus"`: tăng `focusCycleCount`, nếu chia hết cho `longBreakInterval` thì chuyển sang `"longBreak"`, ngược lại sang `"shortBreak"`. Nếu vừa xong là nghỉ thì quay về `"focus"`.
     - Phát âm thanh nếu `soundEnabled === true`; gửi Notification nếu `notificationsEnabled === true`.
     - Nếu `autoSwitch === true` thì tự gán `targetEndTimeRef` mới và tiếp tục chạy; ngược lại dừng timer.
     - Tạo bản ghi `PomodoroSession` và gọi `repository.addSession` qua `runOptimisticMutation`.
- **Các trường hợp ngoại lệ:**
  - Trình duyệt không hỗ trợ `Notification` hoặc người dùng từ chối quyền → trả trạng thái `"unsupported"` hoặc `"denied"`, hiển thị cảnh báo chữ vàng trên UI.
  - `AudioContext` bị chặn autoplay → bắt `try/catch` bỏ qua an toàn.
  - Đóng tab/tải lại trang → dừng timer và mất lịch sử phiên (như ghi chú trực tiếp trên giao diện `pomoTabNotice`).
- **Component / Hook / Repository liên quan:** `PomodoroPage`, `usePomodoroLogic`, `MemoryRepository.pomodoro`.
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**. *(Lưu ý: `notificationsEnabled` là state cục bộ trong `usePomodoroLogic`, không nằm trong `pomodoroStore` của Repository).*

---

## 4.7. Module Theo dõi Thói quen (Habit Tracker — `/habits`)

- **Mục đích:** Xây dựng và duy trì thói quen tốt theo ngày hoặc các thứ tùy chọn, trực quan hóa chuỗi ngày (`streak`) và lịch sử tháng.
- **Chức năng:** Thêm/sửa/xóa thói quen; đánh dấu/bỏ đánh dấu hoàn thành cho hôm nay, 7 ngày tuần hiện tại hoặc bất kỳ ngày nào trong quá khứ trên lịch tháng; xem thống kê chuỗi hiện tại, chuỗi kỷ lục, tổng số ngày và tỷ lệ hoàn thành.
- **Dữ liệu đầu vào:** `name` (tối đa 40 ký tự), `goal` (cắt tối đa 40 ký tự ở repo), `description` (cắt tối đa 120 ký tự ở repo), `frequency` (`"daily"` | `"custom"`), `daysOfWeek` (mảng thứ `0..6`), `color`, `dateKey` khi tick.
- **Dữ liệu đầu ra:** Mảng `habits` kèm thống kê tính động qua `calculateHabitStats` (`src/utils/habit-utils.js`).
- **Quy trình tính Streak & Trạng thái ngày (`src/utils/habit-utils.js`):**
  - `getHabitDayStatus`: ngày tương lai (`> todayKey`) là `"future"` hoặc `"rest"`; đã tick là `"completed"`; trước `createdAt` hoặc ngày nghỉ lịch là `"rest"`; đúng hôm nay chưa tick là `"pending"`; quá khứ có lịch nhưng chưa tick là `"missed"`.
  - `calculateHabitStats`: duyệt từng ngày từ `min(createdAt, ngày hoàn thành sớm nhất)` đến `todayKey` (tối đa 1000 bước lặp bảo vệ vòng lặp): cộng `scheduledDays` và `runningStreak` nếu hoàn thành; bỏ lỡ một ngày có lịch trước hôm nay sẽ reset `runningStreak = 0`; tick vào ngày không có lịch vẫn cộng thưởng vào `runningStreak`.
- **Điều kiện hợp lệ & Ngoại lệ:** Tên không rỗng, `<= 40` ký tự, không trùng tên; nếu `frequency === "custom"` phải chọn ít nhất 1 ngày trong tuần; không cho phép tick ngày tương lai (`dateKey > todayKey` bị chặn ở cả UI, hook và repo).
- **Component / Hook / Repository liên quan:** `HabitsPage`, `useHabitsLogic`, `habit-utils.js`, `MemoryRepository.habit`.
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**.

---

## 4.8. Module Thống kê (`/statistics`)

- **Mục đích:** Cung cấp bức tranh tổng hợp số liệu từ 3 nguồn dữ liệu thực tế: Tasks, Pomodoro Sessions và Habits.
- **Chức năng:** Lọc khoảng thời gian (`7d`, `30d`, `month`, `all`), hiển thị 6 thẻ KPI và 4 biểu đồ Recharts + khu vực tiến độ thói quen.
- **Quy trình tính toán số liệu (`src/pages/statistics/index.jsx`):**
  - `taskSummary`, `groupDistribution`, `priorityDistribution`: tính trên toàn bộ `allTasks` hiện có (không lọc theo `dateRange`).
  - `completionTrend`: lọc các task `isCompleted && completedAt` nằm trong `dateRange`, gom nhóm theo `day` / `week` / `month`.
  - `pomodoroMetrics`: lọc các phiên `mode === "focus"` nằm trong `dateRange`, cộng tổng phút và gom theo ngày.
  - `habitMetrics`: gọi `calculateHabitStats` cho từng habit, đồng thời đếm `completionsInRange` trong `dateRange`.
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**. *(Ghi nhận thực tế: lúc mới mở app, `completionTrend` chưa có dữ liệu do 3 task mẫu ở nhóm `Complete` không có `completedAt`; cần hoàn thành ít nhất 1 task để biểu đồ xu hướng xuất hiện).*

---

## 4.9. Module Cài đặt & Phím tắt (`/settings`)

- **Mục đích:** Tùy biến hành vi, ngôn ngữ, giao diện, cấu hình Pomodoro và tra cứu phím tắt toàn hệ thống.
- **Chức năng:** Cập nhật từng phần qua `updateSettings(partial)`, cập nhật cấu hình Pomodoro, bật/tắt phím tắt, đặt lại mặc định (`handleResetAll`).
- **Quy trình áp dụng giao diện & đa ngôn ngữ (`useSettingsLogic.js`):**
  - `useEffect` theo dõi `resolvedTheme`, `activeAccent`, `settings.language`, `settings.appName` để:
    1. Cập nhật nhãn nút `SweetAlert2` (`setSwalButtonLabels`).
    2. Đặt attribute `data-theme="dark" | "light"` trên `<html>`.
    3. Đặt biến CSS `--app-accent`, `--app-accent-hover`, `--app-accent-soft`.
    4. Cập nhật `document.documentElement.lang` và `document.title`.
- **Phím tắt hỗ trợ (`useKeyboardShortcuts.js`):**
  - Không kích hoạt khi đang focus vào `<input>`, `<textarea>`, `<select>`, `[contenteditable="true"]` hoặc khi bấm kèm `Ctrl`/`Meta`/`Alt` (trừ phím `Esc` luôn hoạt động để đóng modal/menu/xóa chuỗi phím).
  - Phím đơn: `N` (mở modal tạo task), `/` (focus ô tìm kiếm Header), `Esc` (đóng modal/menu).
  - Tổ hợp phím 2 bước (`chord` trong 1000ms): `G` rồi `H` (`/home`), `I` (`/inbox`), `T` (`/today`), `C` (`/calendar`), `K` (`/kanban`), `S` (`/settings`).
- **Trạng thái triển khai:** **Đã triển khai đầy đủ**.
