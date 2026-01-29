
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CreatePaste from "./CreatePaste";
import ViewPaste from "./ViewPaste";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreatePaste />} />
        <Route path="/p/:id" element={<ViewPaste />} />
      </Routes>
    </BrowserRouter>
  );
}
