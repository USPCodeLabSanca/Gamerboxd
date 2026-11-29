import { Routes, Route } from "react-router-dom";
import { ParallaxProvider } from "react-scroll-parallax";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import Home from "./pages/home";
import Login from "./pages/login";
import Register from "./pages/register";
import Games from "./pages/games";
import GamePage from "./pages/gamePage";
import Feed from "./pages/feed";
import ReviewsPage from "./pages/reviews";
import Profile from "./pages/profile";
import Members from "./pages/members";
import MembersList from "./pages/membersList";
import Lists from "./pages/lists";
import ListDetail from "./pages/listDetail";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export default function App() {
  return (
    <ParallaxProvider>
      <div className="relative min-h-screen">
        <Navbar />
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route path="/games" element={<Games />} />
          <Route path="/games/:id" element={<GamePage />} />
          <Route path="/members" element={<Members />} />
          <Route path="/members/all" element={<MembersList />} />
          <Route path="/lists" element={<Lists />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/lists/:id" element={<ListDetail />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/feed" element={<Feed />} />
            <Route path="/profile/:user_id" element={<Profile />} />
          </Route>
        </Routes>
        <Footer />
      </div>
    </ParallaxProvider>
  );
}
