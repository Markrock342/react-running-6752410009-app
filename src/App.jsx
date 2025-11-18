import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CreateMyRun from "./pages/CreateMyrun";
import UpdateMyRun from "./pages/UpdateMyrun";
import ShowAllMyRuns from "./pages/ShowAllMyrun";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/createMyrun" element={<CreateMyRun />} />
        <Route path="/UpdateMyrun" element={<UpdateMyRun />} />
        <Route path="/showAllMyRun" element={<ShowAllMyRuns />} />
      </Routes>
    </BrowserRouter>
  );
}
