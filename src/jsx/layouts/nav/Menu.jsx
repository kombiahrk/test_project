const tokenDetailsString = localStorage.getItem("userDetails");
const tokenDetails = tokenDetailsString ? JSON.parse(tokenDetailsString) : null;
const userType = tokenDetails?.userType || null;

const dashboardLink =
  userType === "admin"
    ? "/admin-dashboard"
    : userType === "staff"
    ? "/staff-dashboard"
    : "";

let fullMenuList = [
  {
    title: "Main Menu",
    classsChange: "menu-title",
    extraclass: "first",
  },
  {
    title: "Dashboard",
    to: dashboardLink,
    iconStyle: <i className="la la-home" />,
  },
  {
    title: "Slot Schedule",
    to: "slot-schedule",
    iconStyle: <i className="fa-solid fa-calendar-day" />,
  },
  {
    title: "Users",
    iconStyle: <i className="fas fa-users" />,
    content: [
      { title: "All User", to: "all-user" },
      { title: "Create User", to: "create-user" },
      { title: "Blocked User", to: "blocked-user" },
      { title: "Deleted User", to: "deleted-user" },
    ],
  },
  {
    title: "Books & Tests",
    iconStyle: <i className="fa fa-edit" />,
    content: [
      { title: "All Books", to: "all-books" },
      { title: "Create Book", to: "create-book" },
      { title: "All Tests", to: "get-all-test-data" },
      { title: "Create Test", to: "create-test" },
      { title: "All Rapid Tests", to: "/get-all-rapid-test-data" },
      { title: "Create Rapid Test", to: "create-rapid-test" },
    ],
  },
  {
    title: "Attendance",
    iconStyle: <i className="la la-check-circle" />,
    content: [
      { title: "Enter Attendance", to: "enter-attendance" },
      { title: "View Attendance", to: "view-attendance" },
      { title: "Edit Attendance", to: "edit-attendance" },
      { title: "Delete Attendance", to: "delete-attendance" },
    ],
  },
  {
    title: "Time Slot & docs",
    iconStyle: <i className="fa fa-clock" />,
    content: [
      { title: "All Time Slot", to: "all-time-slot" },
      { title: "Create Time Slot", to: "create-time-slot" },
      { title: "Documents", to: "upload-documents" },
      { title: "Permanent Requests", to: "permanent-slots-requests" },
    ],
  },
  {
    title: "Fee Info",
    iconStyle: <i className="fa-solid fa-indian-rupee-sign" />,
    content: [{ title: "Create Receipt", to: "create-receipt" }],
  },
  {
    title: "Location",
    iconStyle: <i className="fas fa-map-marker-alt" />,
    content: [
      { title: "All Location", to: "all-location" },
      { title: "Create Location", to: "create-location" },
    ],
  },
  {
    title: "Concepts",
    iconStyle: <i className="fas fa-lightbulb" />,
    content: [
      { title: "All Concepts", to: "all-concepts" },
      { title: "Create Concepts", to: "create-concepts" },
    ],
  },
  {
    title: "Front End",
    iconStyle: <i className="fa fa-list-alt" />,
    content: [
      { title: "Banners", to: "banners" },
      { title: "Courses", to: "courses" },
      { title: "Gallery", to: "gallery" },
      { title: "Testimonials", to: "testimonials" },
      { title: "Branch Address", to: "branches" },
      { title: "Contact Requests", to: "contact-requests" },
    ],
  },
];

if (userType === "staff") {
  fullMenuList = fullMenuList.filter(
    (item) =>
      item.title !== "Location" &&
      item.title !== "Concepts" &&
      item.title !== "Front End"
  );
}

export const MenuList = fullMenuList;
