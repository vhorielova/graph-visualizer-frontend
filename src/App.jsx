import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar.jsx'
import HomePage from './pages/HomePage'
import AlgorithmsPage from './pages/AlgorithmsPage'
import AlgorithmRunPage from "./pages/AlgorithmRunPage.jsx";

export default function App() {
  return (
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/algorithms" element={<AlgorithmsPage />} />
          <Route path="/algorithms/:algorithmId" element={<AlgorithmRunPage />}></Route>
        </Routes>
      </BrowserRouter>
  )
}