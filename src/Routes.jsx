import React from "react";
import { Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
// Add your imports here
import AdminLogin from "pages/admin-login";
import AdminRegister from "pages/admin-register";
import AdminDashboard from "pages/admin-dashboard";
import StudentDashboard from "pages/student-dashboard";
import StudentDetailView from "pages/student-detail-view";
import StudentRegistration from "pages/student-registration/StudentRegistration";
import ReportsAndAnalytics from "pages/reports-and-analytics";
import EditStudentProfile from "pages/edit-student-profile";
import Students from "pages/students";
import Reports from "pages/reports";
import OccupancyReport from "pages/reports/OccupancyReport";
import RoomAllocationReport from "pages/reports/RoomAllocationReport";
import MaintenanceReport from "pages/reports/MaintenanceReport";
import ProfileSettings from "pages/profile-settings";
// import Settings from "pages/settings";
import CompleteSettings from "pages/settings/complete";
import HelpSupport from "pages/help-support";
import ForgotPassword from "pages/forgot-password";
import ResetPassword from "pages/reset-password";
import RoomManagement from "pages/room-management";
import AddNewRoom from "pages/room-management/AddNewRoom";
import RoomDetail from "pages/room-detail";
import EditRoom from "pages/edit-room";
import CheckAvailability from "pages/check-availability";
import Activities from "pages/activities";
import NotFound from "pages/NotFound";

const Routes = () => {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your routes here */}
        <Route path="/" element={<AdminLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student-detail-view/:studentId" element={<StudentDetailView />} />
        <Route path="/add-new-student" element={<StudentRegistration />} />
        <Route path="/students" element={<Students />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/occupancy" element={<OccupancyReport />} />
        <Route path="/reports/room-allocation" element={<RoomAllocationReport />} />
        <Route path="/reports/maintenance" element={<MaintenanceReport />} />
        <Route path="/reports-and-analytics" element={<ReportsAndAnalytics />} />
        <Route path="/edit-student-profile/:studentId" element={<EditStudentProfile />} />
        <Route path="/room-management" element={<RoomManagement />} />
        <Route path="/add-new-room" element={<AddNewRoom />} />
        <Route path="/room-detail/:id" element={<RoomDetail />} />
        <Route path="/edit-room/:roomId" element={<EditRoom />} />
        <Route path="/profile-settings" element={<ProfileSettings />} />
        <Route path="/settings" element={<CompleteSettings />} />
        <Route path="/help-support" element={<HelpSupport />} />
        <Route path="/check-availability" element={<CheckAvailability />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
    </ErrorBoundary>
  );
};

export default Routes;