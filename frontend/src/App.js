import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Restaurants from './Component/Restaurants';
import Sidebar from './Dashbord/Sidebar';
import { Header } from './Dashbord/Header';
// import { Orders } from './Component/Orders';
import { Dashboard } from './Component/Dashoard';
import Orders from './Component/Orders';

function App() {
  return (
    <Router>
      <div className="flex">
        <Sidebar />
        <div className="ml-64 flex-1">
          <Header title="Restaurant Dashboard" />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
