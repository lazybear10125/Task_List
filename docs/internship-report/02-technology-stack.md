# 02. CÔNG NGHỆ VÀ THƯ VIỆN SỬ DỤNG

Tất cả tên thư viện, phiên bản và cấu hình dưới đây được trích xuất trực tiếp từ `package.json`, `vite.config.js`, `eslint.config.js` và `src/index.css`.

---

## 2.1. Danh sách thư viện chính (`dependencies`)

| Thư viện | Khai báo trong `package.json` | Vai trò thực tế trong dự án Todo_List | File minh chứng tiêu biểu |
| :--- | :--- | :--- | :--- |
| `react` | `^19.3.1` | Thư viện lõi xây dựng giao diện component, hooks (`useState`, `useMemo`, `useCallback`, `useEffect`, `useRef`, `useContext`) | `src/main.jsx`, `src/context/TodoContext.jsx` |
| `react-dom` | `^19.3.1` | Render ứng dụng React vào phần tử `#root` của DOM (`createRoot`) | `src/main.jsx` |
| `react-router-dom` | `^7.18.7` | Điều hướng SPA với `BrowserRouter`, `Routes`, `Route`, `Outlet`, `NavLink`, `Navigate`, `useLocation`, `useNavigate`, `useSearchParams` | `src/App.jsx`, `src/routes/app-router.jsx`, `src/pages/search/index.jsx` |
| `tailwindcss` | `^4.3.5` | Framework CSS tiện ích (v4, cấu hình `@import "tailwindcss";` không cần `tailwind.config.js`) phục vụ bố cục responsive, Dark Mode `[data-theme="dark"]` | `src/index.css`, toàn bộ `src/components/`, `src/pages/` |
| `@tailwindcss/vite` | `^4.3.5` | Plugin tích hợp Tailwind CSS v4 trực tiếp vào pipeline của Vite | `vite.config.js` |
| `react-hook-form` | `^7.91.0` | Quản lý trạng thái form (`useForm`, `useWatch`, `register`, `handleSubmit`) cho `GroupForm`, `TaskForm` và ô tìm kiếm `useHeaderLogic` | `src/components/group/group-form.jsx`, `src/components/group/task/task-form.jsx`, `src/components/header/useHeaderLogic.jsx` |
| `@hookform/resolvers` | `^7.0.5` | Cầu nối (`zodResolver`) gắn schema Zod vào `react-hook-form` | `src/components/group/group-form.jsx`, `src/components/group/task/task-form.jsx` |
| `zod` | `^4.6.7` | Khai báo và kiểm tra ràng buộc dữ liệu form/schema (`createGroupSchema`, `createTaskSchema`, `createTagSchema`, `createCustomFilterSchema`) | `src/schema/*.js` |
| `lucide-react` | `^1.92.0` | Bộ icon vector cho toàn bộ Sidebar, Header, Toolbar, SmartTaskRow, Calendar, Kanban, Matrix, Pomodoro, Habits, Statistics, Settings | `src/constants/navigation.js`, `src/pages/*` |
| `motion` | `^14.14.0` | Hoạt ảnh đóng/mở sidebar di động và menu trượt (`AnimatePresence`, `motion.div`, `motion.aside` từ `motion/react`) | `src/components/sidebar/sidebar.jsx`, `src/components/header/menu/menu-prop.jsx`, `src/hooks/useScrollHeader.js` |
| `recharts` | `^3.11.3` | Vẽ biểu đồ thống kê: `BarChart` xếp chồng theo nhóm, `PieChart` phân bố ưu tiên, `BarChart` xu hướng hoàn thành & số phút Pomodoro | `src/pages/statistics/index.jsx` |
| `sweetalert2` | `^11.26.26` | Hiển thị thông báo thành công, lỗi, cảnh báo, thông tin và hộp thoại xác nhận xóa (`Swal.fire`) | `src/sweetalert/sweetalert.js` |

---

## 2.2. Công cụ phát triển và build (`devDependencies`)

| Công cụ | Phiên bản (`package.json`) | Chức năng trong dự án |
| :--- | :--- | :--- |
| `vite` | `^8.3.6` (bản cài đặt chạy build: `8.3.7`) | Dev server (`npm run dev`), bundler sản phẩm (`npm run build`), preview (`npm run preview`) |
| `@vitejs/plugin-react` | `^6.1.2` | Hỗ trợ JSX và React Fast Refresh trong Vite |
| `eslint` | `^10.14.0` | Kiểm tra chất lượng và quy tắc mã nguồn (`npm run lint`) |
| `@eslint/js` | `^10.0.1` | Tập quy tắc chuẩn JavaScript cho ESLint flat config |
| `eslint-plugin-react-hooks` | `^7.1.1` | Kiểm tra quy tắc React Hooks (`eslint-plugin-react-hooks` flat recommended) |
| `eslint-plugin-react-refresh` | `^0.5.7` | Hỗ trợ kiểm tra HMR với Vite (đã tắt `react-refresh/only-export-components` trong `eslint.config.js`) |
| `globals` | `^17.13.0` | Khai báo biến toàn cục môi trường trình duyệt (`globals.browser`) |
| `@types/react` / `@types/react-dom` | `^19.3.0` | Cung cấp type definitions hỗ trợ gợi ý code trong IDE (dự án viết bằng `.js`/`.jsx`, không dùng TypeScript) |

---

## 2.3. Cấu hình tối ưu hóa Build và Code Splitting

### 2.3.1. Route-based Lazy Loading (`src/routes/app-router.jsx`)
- Trang chủ `HomePage` (`../pages/home`) được import tĩnh để tải tức thì khi vào ứng dụng.
- **13 trang còn lại** (`CalendarPage`, `FiltersPage`, `HabitsPage`, `KanbanPage`, `MatrixPage`, `NotFoundPage`, `PomodoroPage`, `SearchPage`, `SettingsPage`, `SmartListPage`, `StatisticsPage`, `TagsPage`, `TimelinePage`) đều dùng `React.lazy()` bọc bởi `<Suspense fallback={<RouteLoader />}>`, giúp giảm kích thước bundle ban đầu.

### 2.3.2. Chia Chunk thủ công trong Vite (`vite.config.js`)
Trong `vite.config.js`, cấu hình `build.rolldownOptions.output.manualChunks` tách thư viện `node_modules` thành 5 vendor chunks riêng biệt:
1. `vendor-react`: `react`, `react-dom`, `react-router-dom`, `react-router`.
2. `vendor-motion`: `motion`, `framer-motion`.
3. `vendor-forms`: `react-hook-form`, `@hookform/resolvers`, `zod`.
4. `vendor-alerts`: `sweetalert2`.
5. `vendor-charts`: `recharts`, `d3-*`, `victory-vendor`.

Kết quả chạy thực tế `npm run build` cho thấy Vite 8.3.7 (dùng Rolldown) tạo đúng 5 vendor chunk nêu trên cùng các chunk riêng theo từng trang.

---

## 2.4. Web APIs trình duyệt được sử dụng trực tiếp

Ngoài các thư viện npm, mã nguồn `src/` còn sử dụng các Web API chuẩn của trình duyệt:
- **HTML5 Drag and Drop API** (`draggable`, `onDragStart`, `onDragOver`, `onDrop`, `e.dataTransfer.setData("text/task-id", ...)`): dùng trong `KanbanPage`, `CalendarPage` và `MatrixPage`.
- **Web Audio API** (`window.AudioContext` / `window.webkitAudioContext`): phát âm thanh chuông báo (`playCompletionChime` với oscillator sóng `sine` tần số 880 Hz → 587.33 Hz) khi kết thúc phiên Pomodoro (`src/hooks/usePomodoroLogic.js` dòng 84–106).
- **Browser Notification API** (`window.Notification`, `Notification.requestPermission()`): gửi thông báo desktop khi hoàn thành phiên Pomodoro nếu người dùng cấp quyền (`src/hooks/usePomodoroLogic.js` dòng 108–124, 462–491).
- **CSS Custom Properties & Media Queries** (`window.matchMedia("(prefers-color-scheme: dark)")`): tự động cập nhật giao diện theo hệ thống khi chọn `themeMode === "system"` và đổi biến `--app-accent` (`src/hooks/useSettingsLogic.js`, `src/index.css`).
- **DOM/Window Events**: lắng nghe phím tắt toàn cục (`window.addEventListener("keydown")`), click ngoài menu (`document.addEventListener("mousedown")`), `requestAnimationFrame` và `window.scrollTo` để cuộn mượt tới nhóm được chọn từ Sidebar.
