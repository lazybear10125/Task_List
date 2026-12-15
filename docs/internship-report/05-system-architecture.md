# 05. KIẾN TRÚC HỆ THỐNG FRONTEND

## 5.1. Tổng quan kiến trúc phân tầng

Ứng dụng **Todo_List (`Task_Todo`)** được thiết kế theo kiến trúc Frontend phân tầng rõ ràng, trong đó **UI không truy cập trực tiếp kho dữ liệu**, mà đi qua tầng **Context & Custom Hooks** (chứa logic nghiệp vụ, optimistic UI, mutation lock) rồi gọi tới tầng **Repository** thông qua **Contract** trừu tượng.

```text
+-------------------------------------------------------------------+
| 1. PRESENTATION LAYER (src/pages/*, src/components/*)             |
|    MainLayout, Sidebar, Header, Modal, Forms, 14 Page Views       |
+-------------------------------------------------------------------+
                                 |  useTodoContext() / Props
                                 v
+-------------------------------------------------------------------+
| 2. APPLICATION STATE & BUSINESS LOGIC LAYER                       |
|    - TodoContext.jsx (BootstrapGate, orchestration, shortcuts)    |
|    - Domain Hooks: useTodo, useTagsLogic, useFiltersLogic,        |
|      useHabitsLogic, usePomodoroLogic, useSettingsLogic           |
|    - Infra Hooks: useOptimisticState, useMutationTracker          |
|    - Validation & Helpers: src/schema/*, src/utils/*, sweetalert  |
+-------------------------------------------------------------------+
                                 |  Promise-based Contract Calls
                                 v
+-------------------------------------------------------------------+
| 3. REPOSITORY ABSTRACTION LAYER (src/repositories/)               |
|    - repositoryFactory.js (getRepositories, driver = "memory")    |
|    - contracts/*.js (6 contract lists: todo, tag, filter,         |
|      habit, pomodoro, settings)                                   |
+-------------------------------------------------------------------+
                                 |  Singleton Memory Implementation
                                 v
+-------------------------------------------------------------------+
| 4. IN-MEMORY DATA LAYER (src/repositories/memory/MemoryRepository)|
|    - 6 closure stores in RAM + createSerialQueue()                |
|    - wrapDomain() + optional __MEMORY_REPO_SIMULATOR__            |
|    - Seed data: defaultGroups (src/constants/default-groups.js)   |
+-------------------------------------------------------------------+
```

> **Lưu ý kiến trúc quan trọng:** Hiện tại `REPOSITORY_DRIVERS` trong `src/repositories/repositoryFactory.js` chỉ đăng ký duy nhất `{ memory: createMemoryRepository }`. Chưa có `HttpApiRepository`, chưa có lớp gọi mạng, chưa có `localStorage` hay `IndexedDB`.

---

## 5.2. Phân tích chi tiết từng tầng kiến trúc

### 5.2.1. Tầng Khởi động & Điều hướng (`main.jsx`, `App.jsx`, `app-router.jsx`)
- `src/main.jsx` gắn `<App />` vào DOM `#root` trong `<StrictMode>`.
- `src/App.jsx` bọc `<BrowserRouter>` → `<TodoProvider>` → `<AppRoutes />`.
- `src/routes/app-router.jsx` định nghĩa 1 route layout cha `<Route element={<MainLayout />}>` và các route con:
  - `/` tự động `<Navigate to="/home" replace />`.
  - `/home` render `<HomePage />` (bọc `<TodoPage />`).
  - `/inbox`, `/today`, `/tomorrow`, `/next-7-days`, `/all-tasks`, `/completed` cùng dùng chung `<SmartListPage />`.
  - `/search`, `/filters`, `/tags`, `/calendar`, `/kanban`, `/timeline`, `/pomodoro`, `/habits`, `/matrix`, `/statistics`, `/settings` và `*` (`NotFoundPage`) đều được lazy-load qua `React.lazy()` + `<Suspense fallback={<RouteLoader />}>`.

### 5.2.2. Tầng Context điều phối trung tâm (`src/context/TodoContext.jsx`)
`TodoProvider` là "xương sống" kết nối toàn bộ ứng dụng:
1. **Khởi tạo Repository singleton:** `const repositories = useMemo(() => getRepositories(), []);`.
2. **Khởi tạo bộ theo dõi mutation dùng chung:** `const mutationTracker = useMutationTracker();`.
3. **Khởi tạo 6 domain hooks:** `useSettingsLogic`, `useTodo`, `useTagsLogic`, `useFiltersLogic`, `usePomodoroLogic`, `useHabitsLogic` — truyền `repository` tương ứng và `mutationTracker` dùng chung.
4. **Bootstrap đồng thời (Parallel Bootstrap):**
   - Trong `useEffect`, gọi `Promise.all([...])` tải dữ liệu từ cả 6 domain repositories.
   - Sử dụng `bootstrapSeqRef` và `isMountedRef` để chống race condition nếu retry nhiều lần hoặc component unmount.
   - Khi chưa sẵn sàng hoặc có lỗi bootstrap, `TodoProvider` **chặn render `{children}`** và hiển thị `<BootstrapGate />` (loading spinner hoặc màn hình lỗi có nút `Retry`).
5. **Điều phối liên-module (Cross-domain coordination):**
   - Truyền `settings.language` vào `getTranslator` tạo hàm `t` cho mọi hook và component.
   - Truyền `settings.defaultPriority`, `settings.confirmBeforeDelete` vào `useTodo`.
   - Nối callback xóa thẻ từ `useTagsLogic` (`onTagDeleteOptimistic`, `onTagDeleted`, `onTagDeleteRollback`) sang `useTodo` (`beginOptimisticRemoveTagFromTasks`, `handleRemoveTagFromTasks`, `cancelOptimisticRemoveTagFromTasks`).
   - Truyền `todo.groups` vào `usePomodoroLogic` để liên kết phiên Pomodoro với task.
   - Quản lý trạng thái điều hướng/UI dùng chung (`selectedGroupId`, `pendingScrollGroupId`, `isSidebarCollapsed`, `isMobileSidebarOpen`) và kích hoạt `useKeyboardShortcuts`.

### 5.2.3. Tầng Custom Hooks & Optimistic State
Kiến trúc state của dự án không dùng Redux/Zustand mà tự xây dựng cặp infra hooks rất chặt chẽ:
- **`useMutationTracker` (`src/hooks/useMutationTracker.js`):**
  - Theo dõi `countsRef` (Map đếm số mutation đang chạy trên mỗi `entityKey`, ví dụ `task:5`, `group:1`, `tag:2`), `actionLocksRef` (Set khóa hành động theo `lockKey`, ví dụ `todo:addTask`, `todo:deleteTask:5`) và `deletingEntitiesRef` (Set chặn mọi thao tác khác lên entity đang trong quá trình xóa).
  - Xuất ra `isMutating(key)` và `isActionPending(lockKey)` để UI disable nút bấm hoặc gắn `data-mutating="true"` / `aria-busy="true"`.
- **`useOptimisticState` & `runOptimisticMutation` (`src/hooks/useOptimisticState.js`):**
  - Duy trì 2 mốc: `confirmedRef` (dữ liệu đã xác nhận từ Repository) và `pendingOpsRef` (hàng đợi các thao tác optimistic đang chờ).
  - Hàm `recompute()` lấy `confirmedRef.current` áp dụng tuần tự qua `applyOp(state, op)` cho từng phần tử trong `pendingOpsRef.current` để tạo ra `state` mới.
  - Nếu `execute()` thành công: xóa op khỏi `pendingOpsRef`, cập nhật `confirmedRef` bằng dữ liệu xác nhận từ repo, gọi `recompute()`.
  - Nếu `execute()` thất bại hoặc `isResultValid(result)` trả `false`: xóa op khỏi `pendingOpsRef`, gọi `recompute()` để **rollback** chính xác về trạng thái đã xác nhận (kể cả khi có nhiều thao tác khác đang chạy song song trên các entity khác).

### 5.2.4. Tầng Repository (`src/repositories/`)
- **Contracts (`src/repositories/contracts/*.js`):** Khai báo danh sách method chuẩn (`TODO_REPOSITORY_METHODS`, `TAG_REPOSITORY_METHODS`, `FILTER_REPOSITORY_METHODS`, `HABIT_REPOSITORY_METHODS`, `POMODORO_REPOSITORY_METHODS`, `SETTINGS_REPOSITORY_METHODS`). Mọi phương thức đọc/ghi đều trả về `Promise`.
- **Factory (`src/repositories/repositoryFactory.js`):** Cung cấp `createRepositories(driver, options)`, `getRepositories()` (singleton) và `resetDefaultRepositoriesForTesting()`.
- **MemoryRepository (`src/repositories/memory/MemoryRepository.js`):**
  - Lưu trữ 6 biến closure trong RAM: `groupsStore`, `tagsStore`, `filtersStore`, `habitsStore`, `pomodoroStore`, `settingsStore`.
  - Mỗi domain có một `createSerialQueue()` riêng để tuần tự hóa (`tail = tail.then(fn)`) các thao tác bất đồng bộ, tránh ghi đè chéo dữ liệu trong cùng domain.
  - Luôn **deep-clone** dữ liệu trả ra (`cloneGroups`, `cloneFilter`, `cloneHabit`, `clonePomodoroState`) để ngăn UI vô tình mutate trực tiếp store nội bộ.
  - Bọc mọi hàm async qua `wrapDomain(domain, domainObj, getSimulator)`: cho phép chèn độ trễ (`delayMs`) hoặc ném lỗi giả lập (`directive.error`) thông qua `options.simulator` hoặc `globalThis.__MEMORY_REPO_SIMULATOR__`.

---

## 5.3. Luồng dữ liệu tổng quát (Unidirectional Data Flow)

1. **Người dùng tương tác UI** (VD: bấm hoàn thành task trên `KanbanPage` hoặc kéo task trong `CalendarPage`).
2. **Component** gọi handler từ `useTodoContext()` (VD: `handleToggleTaskComplete(taskId)`).
3. **Domain Hook** (`useTodo`) kiểm tra điều kiện nghiệp vụ/validation phía client, sau đó gọi `runOptimisticMutation`.
4. **Optimistic Engine** khóa `lockKey`/`entityKeys` trong `useMutationTracker` và đẩy `op` vào `useOptimisticState` → React render lại UI ngay lập tức.
5. **Repository** (`MemoryRepository.todo.toggleTaskComplete(taskId)`) đi qua `wrapDomain` (kiểm tra simulator), xếp hàng vào `todoQueue`, cập nhật `groupsStore` trong RAM và trả về bản sao `Promise<Group[]>`.
6. **Xác nhận / Hoàn tác:**
   - Thành công → `resolveOptimisticOp` cập nhật `confirmedRef`, giải phóng lock.
   - Thất bại → `rollbackOptimisticOp` loại bỏ `op`, UI tự động trở về trạng thái trước đó, `formatUserError` + `showErrorAlert` thông báo lỗi cho người dùng, giải phóng lock.
