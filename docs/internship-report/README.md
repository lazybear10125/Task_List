# BỘ TÀI LIỆU PHÂN TÍCH, THIẾT KẾ HỆ THỐNG VÀ HƯỚNG DẪN STARUML — DỰ ÁN TODO_LIST (TASK_TODO)

Tài liệu này được tổng hợp trực tiếp từ quá trình khảo sát toàn bộ mã nguồn thực tế tại thư mục `/home/bear/Projects/Todo_List/src` (cùng cấu hình `package.json`, `vite.config.js`, `index.html`, `eslint.config.js`), phục vụ cho báo cáo thực tập tốt nghiệp chuyên ngành Công nghệ thông tin, thuyết trình bảo vệ và dựng các biểu đồ UML bằng công cụ **StarUML**.

> **Nguyên tắc biên soạn:** Mọi mô tả chức năng, luồng dữ liệu, mô hình dữ liệu, xử lý trạng thái/lỗi và sơ đồ UML trong bộ tài liệu đều phản ánh **100% hiện trạng mã nguồn Frontend (`src/`)**. Các thành phần chưa tích hợp (như thư mục `backend/` nằm độc lập trên ổ đĩa nhưng không được gọi từ `src/`, hoặc `HttpApiRepository` mới chỉ được nhắc tới trong chú thích contract) được phân tách rạch ròi vào mục chưa triển khai / định hướng tương lai.

---

## Cấu trúc bộ tài liệu

### Phần I: Phân tích tổng quan, yêu cầu và kiến trúc hệ thống
| STT | Tệp tài liệu | Nội dung chính |
| :--- | :--- | :--- |
| 01 | [01-project-overview.md](./01-project-overview.md) | Tổng quan dự án, bối cảnh, mục tiêu, phạm vi và hiện trạng tích hợp |
| 02 | [02-technology-stack.md](./02-technology-stack.md) | Công nghệ, thư viện, phiên bản chính xác từ `package.json` và cấu hình Vite/ESLint/Tailwind |
| 03 | [03-requirements-analysis.md](./03-requirements-analysis.md) | Phân tích yêu cầu chức năng (18 routes, 8 nhóm chức năng) và phi chức năng |
| 04 | [04-business-analysis.md](./04-business-analysis.md) | Phân tích nghiệp vụ chi tiết từng module: đầu vào, đầu ra, quy trình, validation, ngoại lệ |
| 05 | [05-system-architecture.md](./05-system-architecture.md) | Kiến trúc Frontend phân tầng (UI → Hooks/Context → Repository Contract → MemoryRepository) |
| 06 | [06-source-code-structure.md](./06-source-code-structure.md) | Giải thích chi tiết cây thư mục, file nguồn, props, hooks, context, utilities |

### Phần II: Dữ liệu, chi tiết chức năng, xử lý lỗi và đánh giá
| STT | Tệp tài liệu | Nội dung chính |
| :--- | :--- | :--- |
| 07 | [07-data-model.md](./07-data-model.md) | Mô hình dữ liệu thực tế trong RAM (`Task`, `Group`, `Tag`, `CustomFilter`, `Habit`, `Pomodoro`, `Settings`) |
| 08 | [08-functionality-details.md](./08-functionality-details.md) | Bảng kiểm chứng từng chức năng (đã hoạt động, còn hạn chế, chưa triển khai) |
| 09 | [09-state-and-error-handling.md](./09-state-and-error-handling.md) | Bootstrap, Mutating lock, Optimistic UI, Rollback, Validation, Error Mapper & Simulator |
| 10 | [10-testing-and-evaluation.md](./10-testing-and-evaluation.md) | Kết quả kiểm tra thực tế (`eslint`, `vite build`), hiện trạng thiếu unit/E2E test và đánh giá |
| 11 | [11-limitations-and-future-development.md](./11-limitations-and-future-development.md) | Hạn chế về lưu trữ RAM, lỗi/điểm chưa đồng bộ trong mã nguồn và định hướng mở rộng |
| 12 | [12-staruml-guide.md](./12-staruml-guide.md) | Tổng hướng dẫn sử dụng StarUML, quy ước ký pháp, thứ tự ưu tiên vẽ và lỗi thường gặp |

### Phần III: Thiết kế biểu đồ UML chi tiết cho StarUML (`uml/`)
| Biểu đồ | Tệp tài liệu | Nội dung chính |
| :--- | :--- | :--- |
| Use Case Diagram | [uml/use-case.md](./uml/use-case.md) | Actor duy nhất (`User`), System Boundary, các nhóm Use Case và quan hệ `include`/`extend` |
| Activity Diagram | [uml/activity.md](./uml/activity.md) | 10 quy trình nghiệp vụ cốt lõi (Initial, Action, Decision, Merge, Final, nhánh lỗi) |
| Sequence Diagram | [uml/sequence.md](./uml/sequence.md) | 7 luồng tuần tự gọi hàm thực tế giữa User, Component, Hook, Repository, MemoryRepository |
| Class Diagram | [uml/class.md](./uml/class.md) | Mô hình hóa dữ liệu, Repository contracts/implementation, Context/Hooks/Utils theo chuẩn React |
| Component Diagram | [uml/component.md](./uml/component.md) | Kiến trúc thành phần 5 tầng Frontend và phụ thuộc giữa các module |
| Package Diagram | [uml/package.md](./uml/package.md) | Phân nhóm package bám sát cây thư mục `src/` |
| Deployment Diagram | [uml/deployment.md](./uml/deployment.md) | Môi trường triển khai thực tế: Trình duyệt (Client RAM) + Vite Dev/Static Hosting (không Backend/DB) |
| State Machine Diagram | [uml/state-machine.md](./uml/state-machine.md) | Vòng đời trạng thái của `Task`, `Pomodoro Session`, `Habit Day`, `Bootstrap/Mutation` |
| Logical Data Model | [uml/logical-data-model.md](./uml/logical-data-model.md) | Mô hình quan hệ dữ liệu logic trong bộ nhớ (làm rõ không phải ERD CSDL quan hệ) |

---

## Tóm tắt nhanh hiện trạng dự án

- **Tên package (`package.json`):** `task-todo` (`version: "0.0.0"`), tiêu đề ứng dụng mặc định trong giao diện: `Task_Todo` (thẻ `<title>` gốc trong `index.html` là `Task-List`).
- **Nền tảng & Công nghệ:** Web Application Frontend xây dựng bằng **React 19.3.1**, **Vite 8.3.6**, **Tailwind CSS 4.3.5**, **React Router DOM 7.18.7**, **React Hook Form 7.91.0** + **Zod 4.6.7**, **Recharts 3.11.3**, **Motion 14.14.0**, **Lucide React 1.92.0**, **SweetAlert2 11.26.26**.
- **Lưu trữ dữ liệu thực tế:** Toàn bộ dữ liệu (`groups`, `tags`, `customFilters`, `habits`, `pomodoro`, `settings`) được lưu **tạm thời trong RAM** thông qua `MemoryRepository` (`src/repositories/memory/MemoryRepository.js`). Dữ liệu sẽ quay về trạng thái mặc định khi tải lại trang (`F5`).
- **Tình trạng kiểm chứng kỹ thuật tại thời điểm khảo sát:**
  - `npm run lint` (`eslint .`): **Đạt (exit code 0)**.
  - `npm run build` (`vite build`): **Đạt (exit code 0, build thành công thư mục `dist/`)**.
  - Kiểm thử tự động Frontend (Unit/Integration/E2E): **Chưa có** trong mã nguồn `src/`.
