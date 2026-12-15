---
name: plantuml-uml-diagrams
description: >-
  Use this skill when the user asks to analyze a ReactJS frontend codebase and
  create UML 2.x diagrams in PlantUML (Use Case, Activity, Sequence, Component,
  and Class/Data Model) with clean layout, logical grouping, and professional styling.
---

# PlantUML UML 2.x Diagramming for ReactJS Frontend

## 1. Pre-Diagram Code Verification (Mandatory)
1. Read the actual frontend source code before modeling (`package.json`, `src/App.jsx`, `src/routes/`, `src/context/`, `src/pages/`, `src/components/`, `src/hooks/`, `src/schema/`, `src/utils/`, `src/repositories/`).
2. Strictly scope to **Frontend ReactJS only**:
   - Do **NOT** invent or include Backend servers, REST/GraphQL APIs, or external Databases unless they actually exist in the frontend code.
   - If persistence is in-memory or local (e.g., `MemoryRepository`), model it explicitly as an in-memory/frontend store.
3. Verify every Actor, Use Case, Component, Hook, Validation rule, and State transition against exact file paths and symbols.

## 2. Required UML 2.x Diagram Set
1. **Use Case Diagram** (`use-case.puml`):
   - Define Actor(s), System Boundary (`rectangle`), and grouped Use Cases (`package`).
   - Use `<<include>>` for mandatory sub-flows (e.g., input validation) and `<<extend>>` for optional/conditional flows (e.g., confirmation dialog).
2. **Activity Diagram** (`activity-*.puml`):
   - Use swimlanes (`|...|`), start/stop nodes, decision branches (`if/elseif/else/endif`), success path, and validation/error rollback paths.
3. **Sequence Diagram** (`sequence-*.puml`):
   - Show interactions across `User -> Page -> Modal/Form -> Validation Schema -> Hook/Context -> Optimistic State -> In-Memory Repository -> Alert`.
   - Use `autonumber`, `alt/else`, and `opt` blocks accurately.
4. **Component Diagram** (`component.puml`):
   - Group components into clear architectural layers (`Entry & Routing`, `Layout`, `Pages`, `Domain Components`, `Hooks & State`, `Schema/Utils/Store`) with dependency arrows (`-->`).
5. **Class / Data Model Diagram** (`class-model.puml`, when appropriate):
   - Do **not** force React functional components into UML classes.
   - Model domain data entities/schemas (e.g., `Group`, `Task`, `Subtask`, `Tag`, `CustomFilter`, `Habit`, `Settings`) with composition (`*--`) and aggregation (`o--`).

## 3. PlantUML Layout & Styling Standards
Apply consistent UML 2.x styling to avoid overlapping lines and improve readability:
- Use `skinparam shadowing false`, `skinparam linetype ortho` (where appropriate for component/class diagrams), and `skinparam packageStyle rectangle`.
- Keep diagrams focused: split large flows into separate `.puml` files rather than cramming everything into one diagram.
- Use consistent professional color palettes per layer/domain (e.g., `#EFF6FF`/`#2563EB` for primary UI/Group, `#ECFDF5`/`#059669` for Task/Pages, `#FEF3C7`/`#D97706` for Context/Search, `#F3E8FF`/`#7C3AED` for Hooks/State, `#FEE2E2`/`#DC2626` for Store/Errors).
- Keep Actor, Use Case, Component, and Entity names consistent across all diagrams and cross-check against source code before finalizing.

## 4. StarUML Diagramming & Anti-Overlap Rules
When drawing diagrams directly in StarUML via MCP:
1. **Use Case Separation:**
   - **Overview UC Diagram:** Only include high-level functional Use Cases (no CRUD details, no `<<include>>`/`<<extend>>`).
   - **Component UC Diagrams:** Group detailed CRUD operations, validation (`<<include>>`), and optional confirmations/extensions (`<<extend>>`) per module.
2. **Activity Diagram (2 Swimlanes Mandatory):**
   - Always create 2 vertical `UMLActivityPartition` swimlanes: `Người dùng` (left, `x: 40..340`) and `Hệ thống (Frontend)` (right, `x: 340..1240`).
   - Do **not** run `diagram_layout` on 2-swimlane Activity diagrams (it ignores partition boundaries); use explicit non-overlapping coordinates instead.
3. **Prevent Overlapping Boxes & Connectors:**
   - StarUML auto-expands `UMLAction` widths up to `~315px` for Vietnamese text. Allocate at least `320px` per branch column with `>= 70px` horizontal gap between columns (e.g., Left branch `x=350`, Middle branch `x=730`, Right branch `x=1010`).
   - Place `UMLActivityFinalNode` (`End`) below all terminal actions (`y >= maxBottom + 100`) so no flow line crosses another box.
