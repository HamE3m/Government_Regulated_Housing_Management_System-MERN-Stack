import {Route, Routes} from "react-router";

import HomePage from "./pages/HomePage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import TenantDashboard from "./pages/TenantDashboard";
import LandlordDashboard from "./pages/LandlordDashboard";
import AuditorDashboard from "./pages/AuditorDashboard";



const App = () => {
  return (<div>
    <Routes>  
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/TenantDashboard/:id" element={<TenantDashboard />} />
      <Route path="/LandlordDashboard/:id" element={<LandlordDashboard />} />
      <Route path="/AuditorDashboard/:id" element={<AuditorDashboard />} />
    </Routes>
  </div>);
};

export default App;