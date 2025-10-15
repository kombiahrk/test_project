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
    to: "admin-dashboard",
    // classsChange: 'mm-collapse',
    iconStyle: <i className="la la-home" />,
   
  },
   //Slot Shedule
  {
    title: "Slot Schedule",
    to: "slot-shedule",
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
    title: "Tests & Books",

    classsChange: "mm-collapse",

    iconStyle: <i className="fa fa-edit" />,
    content: [
      {
        title: "All Tests",
        to: "get-all-test-data",
      },
      {
        title: "Create Test",
        to: "create-test",
      },
       {
        title: "All Rapid Test",
        to: "/get-all-rapid-test-data",
      },
      {
        title: "Create Rapid Test",
        to: "create-rapid-test",
      },
      {
        title: "All Books",
        to: "all-books",
      },
      {
        title: "Create Book",
        to: "create-book",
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
    title: "Time Slot",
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
      
    ],
  },


   {
    title: "Books Issue",
    to: "book-issue",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-book" />,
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
    title: "Banners",
    to: "banners",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },

  {
    title: "Courses",
    to: "courses",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },

  {
    title: "Gallery",
    to: "gallery",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },
  {
    title: "Testimonials",
    to: "testimonials",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },
  {
    title: "Branch Address",
    to: "branches",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },

  // {
  //   title: "Social Media Links",
  //   to: "social-media-links",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="fa fa-list-alt" />,
  // },
  {
    title: "Contact Requests",
    to: "contact-requests",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },
];
