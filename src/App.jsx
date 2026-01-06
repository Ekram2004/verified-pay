import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding"; 
import Dashboard from "./pages/Dashboard";   
// import Profile from "./pages/Profile";       
// import Navbar from "./components/layout/Navbar"; 
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white">
          {/* <Navbar /> */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {/* <Route path="/v/:slug" element={<Profile />} /> */}
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;