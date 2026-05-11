import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

/*Components*/
import Home from "./components/Home";
import ProtectedRoute from "./components/ProtectedRoute ";

/*Security */
import Login from "./security/Login";
import Register from "./security/Register";
import ForgotPassword from "./security/ForgotPassword";
import ResetPassword from "./security/ResetPassword";
import VerifyMfa from "./security/VerifyMfa";
import Logout from "./security/Logout";
import OAuthSuccess from "./security/OAuthSuccess";
import VerifyUserSuccess from "./security/VerifyUserSuccess";

/*Errors */
import UnauthErrorPage from "./errors/unauth-access";
import NotFound from "./errors/NotFound";

/*AdminFacingPages */
import AdminDashboard from "./pages/admin-pages/admin-dashboard";
import AdminOverview from "./pages/admin-pages/AdminOverview";
import AdminTickets from "./pages/admin-pages/AdminTickets";
import AdminSettings from "./pages/admin-pages/AdminSettings";

/*StudentFacingPages */
import StudentDashboard from "./pages/student-pages/student-dashboard";
import StudentOverview from "./pages/student-pages/StudentOverview";

import StudentCreateTicket from "./pages/student-pages/StudentCreateTicket";
import StudentMyTickets from "./pages/student-pages/StudentMyTickets";
import StudentTicketDetails from "./pages/student-pages/StudentTicketDetails";
import StudentNotifications from "./pages/student-pages/StudentNotifications";
import StudentKnowledgeBase from "./pages/student-pages/StudentKnowledgeBase";
import StudentProfile from "./pages/student-pages/StudentProfile";
import StudentSettings from "./pages/student-pages/StudentSettings";

/*LecturerFacingPages */
import LecturerDashboard from "./pages/lecturer-pages/lecturer-dashboard";
import LecturerOverview from "./pages/lecturer-pages/LecturerOverview";
import LecturerTickets from "./pages/lecturer-pages/LecturerTickets";
import LecturerTimetable from "./pages/lecturer-pages/LecturerTimetable";
import LecturerSettings from "./pages/lecturer-pages/LecturerSettings";
import LecturerStudents from "./pages/lecturer-pages/LecturerStudents";
import LecturerAnnouncements from "./pages/lecturer-pages/LecturerAnnouncements";

/* Master Admin Pages */
import MasterDashboard from "./pages/master-admin-pages/master-dashboard";
import MasterOverview from "./pages/master-admin-pages/master-overview";
import Departments from "./pages/master-admin-pages/departments";
import AddDepartmentAdmin from "./pages/master-admin-pages/add-department-admin";
import ViewAdmins from "./pages/master-admin-pages/view-admins";
import Universities from "./pages/master-admin-pages/universities";
import Faculties from "./pages/master-admin-pages/faculties";
import Lecturers from "./pages/master-admin-pages/lecturers";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AccountSettings from "./pages/AccountSettings";
import AdminUsers from "./pages/admin-pages/AdminUsers";
import AdminKnowledgeBase from "./pages/admin-pages/AdminKnowledgeBase";

function App() {
  return (
    <Router>
      <div>
        {/* className="custom-grey min-vh-100" */}

        <ToastContainer position="top-right" autoClose={3000} />

        <Routes>
          {/*Components*/}
          {/* <Route path="/" element={<Navigate to="/lecturer/dashboard" replace />} /> */}
          <Route path="/" element={<Home />} />

          {/*Security*/}
          <Route path="/login" element={<Login />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-mfa" element={<VerifyMfa />} />
          <Route path="/oauth-success" element={<OAuthSuccess />} />
          <Route
            path="/user-verification-success"
            element={<VerifyUserSuccess />}
          />
          <Route path="/account" element={<AccountSettings />} />

          {/*Errors*/}
          <Route path="*" element={<NotFound />} />
          <Route path="/unauth-redirect-url" element={<UnauthErrorPage />} />

          {/*Admin*/}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          >
            {/* ✅ Nested Admin Routes */}
            <Route index element={<AdminOverview />} />
            <Route path="tickets" element={<AdminTickets />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="knowledge-base" element={<AdminKnowledgeBase />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/*LECTURER*/}
          <Route
            path="/lecturer/dashboard"
            element={
              <ProtectedRoute allowedRoles={["LECTURER"]}>
                <LecturerDashboard />
              </ProtectedRoute>
            }
          >
            {/* ✅ Nested Lecturer Routes */}
            <Route index element={<LecturerOverview />} />
            <Route path="tickets" element={<LecturerTickets />} />
            <Route path="timetable" element={<LecturerTimetable />} />
            <Route path="students" element={<LecturerStudents />} />
            <Route path="announcements" element={<LecturerAnnouncements />} />
            <Route path="settings" element={<LecturerSettings />} />
          </Route>

          {/* Example of all roles */}
          {/* <Route path="/lecturer" element={
                  <ProtectedRoute allowedRoles={["STUDENT", "ADMIN", "MASTER_ADMIN", "LECTURER"]}>
                      <TutorsBrowse />
                  </ProtectedRoute>
              } 
          /> */}

          {/* <Route path="/bookings/new" element={<BookingNew />} /> */}

          {/*Student*/}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          >
            {/* ✅ Nested Student Routes */}
            <Route index element={<StudentOverview />} />
            <Route path="create-ticket" element={<StudentCreateTicket />} />
            <Route path="my-tickets" element={<StudentMyTickets />} />
            <Route path="my-tickets/:id" element={<StudentTicketDetails />} />
            <Route path="notifications" element={<StudentNotifications />} />
            <Route path="knowledge-base" element={<StudentKnowledgeBase />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="settings" element={<StudentSettings />} />
          </Route>

          <Route
            path="/master-admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["MASTER_ADMIN"]}>
                <MasterDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<MasterOverview />} />
            <Route path="departments" element={<Departments />} />
            <Route path="add-admin" element={<AddDepartmentAdmin />} />
            <Route path="admins" element={<ViewAdmins />} />
            <Route path="universities" element={<Universities />} />
            <Route path="faculties" element={<Faculties />} />
            <Route path="lecturers" element={<Lecturers />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;
