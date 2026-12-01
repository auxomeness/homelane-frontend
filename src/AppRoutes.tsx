import { createBrowserRouter } from "react-router";
import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";
import App from "./App";
import AdminListingReview from "./pages/admin/listing-review/AdminListingReview";
import AdminAddListing from "./pages/admin/listing-review/AdminAddListing";
import AdminAgentReview from "./pages/admin/agent-review/AdminAgentReview";
import AgentApp, { AgentIndexRedirect } from "./components/agent/AgentApp";
import AgentDashboard from "./pages/agent/dashboard/AgentDashboard";
import AgentListings from "./pages/agent/listings/AgentListings";
import AgentAddListing from "./pages/agent/add-listing/AgentAddListing";
import AgentListingDetails from "./pages/agent/listing-details/AgentListingDetails";
import AgentWorkspacePage from "./pages/agent/workspace/AgentWorkspacePage";
import DiscoveryApp, { DiscoveryIndexRedirect } from "./components/discovery/DiscoveryApp";
import Messages from "./components/discovery/pages/Messages";
import Notifications from "./components/discovery/pages/Notifications";
import Viewings from "./components/discovery/pages/Viewings";
import PropertyMapPage from "./shared/maps/PropertyMapPage";
import RoleGate from "./shared/maps/RoleGate";
import RoleMapPage from "./shared/maps/RoleMapPage";
import AgentApplicationPage from "./shared/agents/AgentApplicationPage";
import { AdminAgentDetails, AdminListingDetails } from "./components/admin/shared/DetailsView";
import AuthLogin from "./auth/AuthLogin";
import BuyerProfile from "./components/discovery/pages/Profile";
import DiscoveryHome from "./components/discovery/pages/Home";
import GuestSaved from "./components/discovery/pages/GuestSaved";
import PropertyDetails from "./components/discovery/pages/PropertyDetails";

const AppRoutes = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/auth/login",
    Component: AuthLogin,
  },
  {
    path: "/admin",
    Component: () => <RoleGate role="admin" />,
    // Component: AdminDashboard,
    children: [
      { index: true, Component: AdminDashboard },
      { path: "map", Component: () => <RoleMapPage role="admin" /> },
      { path: "listing-reviews", Component: AdminListingReview },
      { path: "add-listing", Component: AdminAddListing },
      { path: "listing-reviews/:listId", Component: AdminListingDetails },

      { path: "agent-reviews", Component: AdminAgentReview },
      { path: "agent-reviews/:agentId", Component: AdminAgentDetails },
    ],
  },
  {
    path: "/visitor",
    Component: () => <PropertyMapPage role="visitor" mode="list" />,
  },
  {
    path: "/visitor/map",
    Component: () => <PropertyMapPage role="visitor" mode="map" />,
  },
  { path: "/visitor/saved", Component: GuestSaved },
  { path: "/visitor/properties/:listingId", Component: PropertyDetails },
  {
    path: "/buyer",
    Component: () => <PropertyMapPage role="buyer" mode="list" />,
  },
  {
    path: "/buyer/map",
    Component: () => <PropertyMapPage role="buyer" mode="map" />,
  },
  {
    path: "/discovery",
    Component: DiscoveryApp,
    children: [
      { index: true, Component: DiscoveryIndexRedirect },
      { path: "map", Component: () => <PropertyMapPage role="buyer" mode="map" basePath="/discovery" listPath="/discovery/properties" embedded /> },
      { path: "messages", Component: Messages },
      { path: "notifications", Component: Notifications },
      { path: "profile", Component: BuyerProfile },
      { path: "viewings", Component: Viewings },
      { path: "home", Component: DiscoveryHome },
      { path: "properties", Component: () => <PropertyMapPage role="buyer" mode="list" basePath="/discovery" listPath="/discovery/properties" embedded /> },
      { path: "properties/:listingId", Component: PropertyDetails },
      { path: "*", Component: DiscoveryIndexRedirect },
    ],
  },
  {
    path: "/agent",
    Component: AgentApp,
    children: [
      { index: true, Component: AgentIndexRedirect },
      { path: "dashboard", Component: AgentDashboard },
      { path: "my-listings/:listingId", Component: AgentListingDetails },
      { path: "my-listings", Component: AgentListings },
      { path: "map", Component: () => <RoleMapPage role="agent" /> },
      { path: "add-listings", Component: AgentAddListing },
      { path: "viewings", Component: AgentWorkspacePage },
      { path: "activity", Component: AgentWorkspacePage },
      { path: "inquiries", Component: AgentWorkspacePage },
      { path: "messages", Component: AgentWorkspacePage },
      { path: "profile", Component: AgentWorkspacePage },
    ],
  },
  {
    path: "/apply/agent",
    Component: AgentApplicationPage,
  },
]);

export default AppRoutes;
