import { BrowserRouter } from "react-router-dom";

import { TodoProvider } from "./context/TodoContext";
import AppRoutes from "./routes/app-router";

const App = () => {
  return (
    <BrowserRouter>
      <TodoProvider>
        <AppRoutes />
      </TodoProvider>
    </BrowserRouter>
  );
};

export default App;
