import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Tickets from './pages/Tickets'
import Categories from './pages/Categories'
import Personal from './pages/Personal'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900">
        <Header />
        
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/personal" element={<Personal />} />
          </Routes>
        </main>


        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App