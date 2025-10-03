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
    // content: [
    //     {
    //         title: 'Dashboard 1',
    //         to: 'dashboard',
    //     },
    //     {
    //         title: 'Dashboard 2',
    //         to: 'index-2',
    //     },
    //     {
    //         title: 'Dashboard 3',
    //         to: 'index-3',
    //     },

    // ],
  },

  //Management
  // {
  //   title: "Assigned Books",
  //   to: "assigned-books",
  //   iconStyle: <i className="la la-calendar" />,
  // },

  //Professors
  // {
  //   title: "Professors",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-user" />,
  //   content: [
  //     {
  //       title: "All Professor",
  //       to: "all-professors",
  //     },
  //     {
  //       title: "Add Professor",
  //       to: "add-professor",
  //     },
  //     {
  //       title: "Edit Professor",
  //       to: "edit-professor",
  //     },
  //     {
  //       title: "Professor Profile",
  //       to: "professor-profile",
  //     },
  //   ],
  // },
  // //Student
  // {
  //   title: "Students",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-users" />,
  //   content: [
  //     {
  //       title: "All Students",
  //       to: "all-students",
  //     },
  //     {
  //       title: "Add Students",
  //       to: "add-student",
  //     },
  //     {
  //       title: "Edit Students",
  //       to: "edit-student",
  //     },
  //     {
  //       title: "About Students",
  //       to: "about-student",
  //     },
  //   ],
  // },

  //Test
  {
    title: "Test",

    classsChange: "mm-collapse",

    iconStyle: <i className="fa fa-edit" />,
    content: [
      {
        title: "All Test",
        to: "get-all-test-data",
      },
      {
        title: "Create Test",
        to: "create-test",
      },
      {
        title: "View Test",
        to: "view-test",
      },
      {
        title: "Update Test",
        to: "update-test",
      },

      {
        title: "Delete Test",
        to: "delete-test",
      },
    ],
  },

  

  // //Test Result
  // {
  //   title: "Test Results",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="fa fa-list-alt" />,
  // },

  {
    title: "Books Issue",
    to: "book-issue",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-book" />,
  },

   //rapid Test
  {
    title: "Rapid Tests",

    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-flask" />,
    content: [
      {
        title: "All Rapid Test",
        to: "/get-all-rapid-test-data",
      },
      {
        title: "Create Rapid Test",
        to: "create-rapid-test",
      },
      
    ],
  },

  //Test Result
  {
    title: "Rapid Test Results",
    to: "rapid-test-result",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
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

  //Books
  {
    title: "Books",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-book" />,
    content: [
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

  // //Courses
  // {
  //   title: "Courses",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-graduation-cap" />,
  //   content: [
  //     {
  //       title: "All Courses",
  //       to: "all-courses",
  //     },
  //     {
  //       title: "Add Courses",
  //       to: "add-courses",
  //     },
  //     {
  //       title: "Edit Courses",
  //       to: "edit-courses",
  //     },
  //     {
  //       title: "About Courses",
  //       to: "about-courses",
  //     },
  //   ],
  // },
  //Library
  // {
  //   title: "Library",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-book" />,
  //   content: [
  //     {
  //       title: "All Library",
  //       to: "all-library",
  //     },
  //     {
  //       title: "Add Library",
  //       to: "add-library",
  //     },
  //     {
  //       title: "Edit Library",
  //       to: "edit-library",
  //     },
  //   ],
  // },
  //Books
  // {
  //   title: "Books",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-book-reader" />,
  //   content: [
  //     {
  //       title: "Book Results",
  //       to: "book-results",
  //     },
  //   ],
  // },
  // Test

  //Departments
  // {
  //   title: "Departments",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-building" />,
  //   content: [
  //     {
  //       title: "All Departments",
  //       to: "all-departments",
  //     },
  //     {
  //       title: "Add Departments",
  //       to: "add-departments",
  //     },
  //     {
  //       title: "Edit Departments",
  //       to: "edit-departments",
  //     },
  //   ],
  // },
  //Staff
  // {
  //   title: "Staff",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-users" />,
  //   content: [
  //     {
  //       title: "All Staff",
  //       to: "all-staff",
  //     },
  //     {
  //       title: "Add Staff",
  //       to: "add-staff",
  //     },
  //     {
  //       title: "Edit Staff",
  //       to: "edit-staff",
  //     },
  //     {
  //       title: "Staff Profile",
  //       to: "staff-profile",
  //     },
  //   ],
  // },
  //Holiday
  // {
  //   title: "Holiday",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-gift" />,
  //   content: [
  //     {
  //       title: "All Holiday",
  //       to: "all-holiday",
  //     },
  //     {
  //       title: "Add Holiday",
  //       to: "add-holiday",
  //     },
  //     {
  //       title: "Edit Holiday",
  //       to: "edit-holiday",
  //     },
  //     {
  //       title: "Holiday Calendar",
  //       to: "holiday-calendar",
  //     },
  //   ],
  // },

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
      // {
      //   title: "View Receipt",
      //   to: "view-receipt",
      // },
    ],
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
  
  {
    title: "Social Media Links",
    to: "social-media-links",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },
  {
    title: "Contact Requests",
    to: "contact-requests",
    classsChange: "mm-collapse",
    iconStyle: <i className="fa fa-list-alt" />,
  },

  //Apps
  // {
  //   title: "Apps",
  //   classsChange: "menu-title",
  // },
  // {
  //   title: "Apps",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-users" />,
  //   content: [
  //     {
  //       title: "Profile",
  //       to: "app-profile",
  //     },
  //     {
  //       title: "Edit Profile",
  //       to: "edit-profile",
  //     },
  //     {
  //       title: "Post Details",
  //       to: "post-details",
  //     },
  //     {
  //       title: "Email",
  //       hasMenu: true,
  //       content: [
  //         {
  //           title: "Compose",
  //           to: "email-compose",
  //         },
  //         {
  //           title: "Index",
  //           to: "email-inbox",
  //         },
  //         {
  //           title: "Read",
  //           to: "email-read",
  //         },
  //       ],
  //     },
  //     {
  //       title: "Calendar",
  //       to: "app-calender",
  //     },
  //     {
  //       title: "Shop",
  //       //to: './',
  //       hasMenu: true,
  //       content: [
  //         {
  //           title: "Product Grid",
  //           to: "ecom-product-grid",
  //         },
  //         {
  //           title: "Product List",
  //           to: "ecom-product-list",
  //         },
  //         {
  //           title: "Product Details",
  //           to: "ecom-product-detail",
  //         },
  //         {
  //           title: "Order",
  //           to: "ecom-product-order",
  //         },
  //         {
  //           title: "Checkout",
  //           to: "ecom-checkout",
  //         },
  //         {
  //           title: "Invoice",
  //           to: "ecom-invoice",
  //         },
  //         {
  //           title: "Customers",
  //           to: "ecom-customers",
  //         },
  //       ],
  //     },
  //   ],
  // },

  //CMS
  // {
  //   title: "CMS",
  //   classsChange: "mm-collapse",
  //   // update:"New",
  //   iconStyle: <i className="flaticon-381-database-1" />,
  //   content: [
  //     {
  //       title: "Content",
  //       to: "/content",
  //     },
  //     {
  //       title: "Menu",
  //       to: "/menu",
  //     },
  //     {
  //       title: "Email Template",
  //       to: "/email-template",
  //     },
  //     {
  //       title: "Blog",
  //       to: "/blog",
  //     },
  //     {
  //       title: "Add Content",
  //       to: "/content-add",
  //     },
  //     {
  //       title: "Add Email",
  //       to: "/add-email",
  //     },
  //     {
  //       title: "Add Blog",
  //       to: "/add-blog",
  //     },
  //     {
  //       title: "Blog Category",
  //       to: "/blog-category",
  //     },
  //   ],
  // },
  //Charts
  // {
  //   title: "Charts",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-signal" />,
  //   content: [
  //     {
  //       title: "RechartJs",
  //       to: "chart-rechart",
  //     },
  //     {
  //       title: "Chartjs",
  //       to: "chart-chartjs",
  //     },
  //     {
  //       title: "Sparkline",
  //       to: "chart-sparkline",
  //     },
  //     {
  //       title: "Apexchart",
  //       to: "chart-apexchart",
  //     },
  //   ],
  // },
  // {
  //   title: "Components",
  //   classsChange: "menu-title",
  // },

  // //Boosttrap
  // {
  //   title: "Bootstrap",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-globe"></i>,
  //   content: [
  //     {
  //       title: "Accordion",
  //       to: "ui-accordion",
  //     },
  //     {
  //       title: "Alert",
  //       to: "ui-alert",
  //     },
  //     {
  //       title: "Badge",
  //       to: "ui-badge",
  //     },
  //     {
  //       title: "Button",
  //       to: "ui-button",
  //     },
  //     {
  //       title: "Modal",
  //       to: "ui-modal",
  //     },
  //     {
  //       title: "Button Group",
  //       to: "ui-button-group",
  //     },
  //     {
  //       title: "List Group",
  //       to: "ui-list-group",
  //     },
  //     {
  //       title: "Cards",
  //       to: "ui-card",
  //     },
  //     {
  //       title: "Carousel",
  //       to: "ui-carousel",
  //     },
  //     {
  //       title: "Dropdown",
  //       to: "ui-dropdown",
  //     },
  //     {
  //       title: "Popover",
  //       to: "ui-popover",
  //     },
  //     {
  //       title: "Progressbar",
  //       to: "ui-progressbar",
  //     },
  //     {
  //       title: "Tab",
  //       to: "ui-tab",
  //     },
  //     {
  //       title: "Typography",
  //       to: "ui-typography",
  //     },
  //     {
  //       title: "Pagination",
  //       to: "ui-pagination",
  //     },
  //     {
  //       title: "Grid",
  //       to: "ui-grid",
  //     },
  //   ],
  // },
  // //plugins
  // {
  //   title: "Plugins",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-plus-square-o"></i>,
  //   content: [
  //     {
  //       title: "Select 2",
  //       to: "uc-select2",
  //     },

  //     {
  //       title: "Sweet Alert",
  //       to: "uc-sweetalert",
  //     },
  //     {
  //       title: "Toastr",
  //       to: "uc-toastr",
  //     },
  //     {
  //       title: "Light Gallery",
  //       to: "uc-lightgallery",
  //     },
  //   ],
  // },
  // //Widget
  // {
  //   title: "Widget",
  //   iconStyle: <i className="la la-desktop" />,
  //   classsChange: "mm-collapse",
  //   content: [
  //     {
  //       title: "Widget Card",
  //       to: "widget-card",
  //     },
  //     {
  //       title: "Widget Chart",
  //       to: "widget-chart",
  //     },
  //     {
  //       title: "Widget List",
  //       to: "widget-list",
  //     },
  //   ],
  // },

  // {
  //   title: "Forms",
  //   classsChange: "menu-title",
  // },
  // //Forms
  // {
  //   title: "Forms",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-file-text" />,
  //   content: [
  //     {
  //       title: "Form Elements",
  //       to: "form-element",
  //     },
  //     {
  //       title: "Wizard",
  //       to: "form-wizard",
  //     },
  //     {
  //       title: "CkEditor",
  //       to: "form-ckeditor",
  //     },
  //     {
  //       title: "Pickers",
  //       to: "form-pickers",
  //     },
  //     {
  //       title: "Form Validate",
  //       to: "form-validation",
  //     },
  //   ],
  // },

  // //Table
  // {
  //   title: "Table",
  //   classsChange: "menu-title",
  // },
  // {
  //   title: "Table",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-table" />,
  //   content: [
  //     {
  //       title: "Table Filtering",
  //       to: "table-filtering",
  //     },
  //     {
  //       title: "Table Sorting",
  //       to: "table-sorting",
  //     },
  //     {
  //       title: "Bootstrap",
  //       to: "table-bootstrap-basic",
  //     },
  //   ],
  // },
  // //Pages
  // //Table
  // {
  //   title: "Extra",
  //   classsChange: "menu-title",
  // },
  // {
  //   title: "Pages",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="la la-th-list" />,
  //   content: [
  //     {
  //       title: "Error",
  //       hasMenu: true,
  //       content: [
  //         {
  //           title: "Error 400",
  //           to: "page-error-400",
  //         },
  //         {
  //           title: "Error 403",
  //           to: "page-error-403",
  //         },
  //         {
  //           title: "Error 404",
  //           to: "page-error-404",
  //         },
  //         {
  //           title: "Error 500",
  //           to: "page-error-500",
  //         },
  //         {
  //           title: "Error 503",
  //           to: "page-error-503",
  //         },
  //       ],
  //     },
  //     {
  //       title: "Lock Screen",
  //       to: "page-lock-screen",
  //     },
  //   ],
  // },
];
