//will wrap every chapter and fades scroll
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Intro from "./pages/intro";
import Story from "./pages/story";
import Records from "./pages/records";
import Reveal from "./pages/reveal";
import About from "./pages/about";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Intro />} />
        <Route path="/story" element={<Story />} />
        <Route path="/records" element={<Records />} />
        <Route path="/reveal" element={<Reveal />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}
