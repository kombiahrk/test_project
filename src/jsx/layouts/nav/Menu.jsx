const tokenDetailsString = localStorage.getItem("userDetails");
const tokenDetails = tokenDetailsString ? JSON.parse(tokenDetailsString) : null;
const userType = tokenDetails?.userType || null;

const dashboardLink =
  userType === "admin"
    ? "/admin-dashboard"
    : userType === "staff"
    ? "/staff-dashboard"
    : "";


export const MenuList = [
  //Dashboard
  {
    title: "Main Menu",
    classsChange: "menu-title",
    extraclass: "first",
  },
  //Dashboard
  {
    title: "Dashboard",
    to: dashboardLink,
    // classsChange: 'mm-collapse',
    iconStyle: <i className="la la-home" />,
  },
  //Slot Shedule
  {
    title: "Slot Schedule",
    to: "slot-schedule",
    classsChange: "mm-collapse",
    iconStyle: <i class="fa-solid fa-calendar-day" />,
  },

  //Users
  {
    title: "Users",

    classChange: "mm-collapse",

    iconStyle: <i class="fas fa-users" />,
    content: [
      {
        title: "All User",
        to: "all-user",
      },
      {
        title: "Create User",
        to: "create-user",
      },
      {
        title: "Blocked User",
        to: "blocked-user",
      },
      {
        title: "Deleted User",
        to: "deleted-user",
      },
    ],
  },

  //Test
  {
    title: "Books & Tests",

    classsChange: "mm-collapse",

    iconStyle: <i className="fa fa-edit" />,
    content: [
      {
        title: "All Books",
        to: "all-books",
      },
      {
        title: "Create Book",
        to: "create-book",
      },
      {
        title: "All Tests",
        to: "get-all-test-data",
      },
      {
        title: "Create Test",
        to: "create-test",
      },
      {
        title: "All Rapid Tests",
        to: "/get-all-rapid-test-data",
      },
      {
        title: "Create Rapid Test",
        to: "create-rapid-test",
      },
    ],
  },

  //Attendance
  {
    title: "Attendance",
    classsChange: "mm-collapse",
    iconStyle: <i className="la la-check-circle" />,
    content: [
      {
        title: "Enter Attendance",
        to: "enter-attendance",
      },
      {
        title: "View Attendance",
        to: "view-attendance",
      },
      {
        title: "Edit Attendance",
        to: "edit-attendance",
      },
      {
        title: "Delete Attendance",
        to: "delete-attendance",
      },
    ],
  },

  //Time Slot
  {
    title: "Time Slot & docs",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-clock" />, // Clock icon
    content: [
      {
        title: "All Time Slot",
        to: "all-time-slot",
      },
      {
        title: "Create Time Slot",
        to: "create-time-slot",
      },
      {
        title: "Documents",
        to: "upload-documents",
      },
      {
        title: "Permanent Requests",
        to: "permanent-slots-requests",
      },
    ],
  },

  //Fees info
  {
    title: "Fee Info",
    classsChange: "mm-collapse",
    iconStyle: <i class="fa-solid fa-indian-rupee-sign" />,
    content: [
      {
        title: "Create Receipt",
        to: "create-receipt",
      },
    ],
  },

  //Location
  {
    title: "Location",
    classsChange: "mm-collapse",
    iconStyle: <i class="fas fa-map-marker-alt" />,
    content: [
      {
        title: "All Location",
        to: "all-location",
      },
      {
        title: "Create Location",
        to: "create-location",
      },
    ],
  },

  //Concepts
  {
    title: "Concepts",
    classsChange: "mm-collapse",
    iconStyle: <i class="fas fa-map-marker-alt" />,
    content: [
      {
        title: "All Concepts",
        to: "all-concepts",
      },
      {
        title: "Create Concepts",
        to: "create-concepts",
      },
    ],
  },

  {
    title: "Front End",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
    content: [
      {
        title: "Banners",
        to: "banners",
      },

      {
        title: "Courses",
        to: "courses",
      },
      {
        title: "Gallery",
        to: "gallery",
      },
      {
        title: "Testimonials",
        to: "testimonials",
      },
      {
        title: "Branch Address",
        to: "branches",
      },

      {
        title: "Contact Requests",
        to: "contact-requests",
      },
    ],
  },

  // {
  //   title: "Social Media Links",
  //   to: "social-media-links",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="fa fa-list-alt" />,
  // },
];
