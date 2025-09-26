import React, { useState } from "react";

const EditLocation = () => {
  const [locationType, setLocationType] = useState("Corporate"); // Changed initial state to Corporate as per image
  const [locationName, setLocationName] = useState("ADHI Global");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log("Submitted:", { locationType, locationName });
    alert("Form Submitted! Check console for values.");
  };

  const styles = {
    pageContainer: {
      backgroundColor: "#f9f9f9",
      minHeight: "100vh", // Ensure it takes full height
      padding: "20px", // Add some padding around the main content
      boxSizing: "border-box",
    },
    headerContainer: {
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "8px",
      marginBottom: "20px", // Space between header and body containers
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 2px 4px rgba(0,0,0,0.05)", // Optional: add a subtle shadow
    },
    bodyContainer: {
      padding: "20px",
      maxWidth: "850px", // You can adjust this value to your desired width
      margin: "0 auto", // Center the container
      border: "1px solid #ccc",
      borderRadius: "8px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      backgroundColor: "#fff",
    },
    headerTitle: {
      margin: 0,
      fontSize: "1.8rem", // Slightly larger for the main title
      color: "#333",
    },
    breadcrumb: {
      fontSize: "14px",
      color: "#666",
    },
    innerCardHeader: {
      marginBottom: "20px",
      fontSize: "1.2rem",
      color: "#333",
      fontWeight: "bold", // Make the inner title bold
    },
    formGroup: {
      marginBottom: "15px",
    },
    label: {
      display: "block",
      fontWeight: "bold",
      marginBottom: "5px",
      color: "#555",
    },
    input: {
      width: "100%",
      padding: "10px", // Slightly more padding
      fontSize: "15px",
      borderRadius: "4px",
      border: "1px solid #ddd",
      boxSizing: "border-box", // Include padding in width
    },
    select: {
      width: "100%",
      padding: "10px", // Slightly more padding
      fontSize: "15px",
      borderRadius: "4px",
      border: "1px solid #ddd",
      boxSizing: "border-box", // Include padding in width
      appearance: "none", // Remove default select arrow for custom styling if needed
      backgroundImage: `url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23000%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13%205.1L146.2%20202.7%2018.8%2074.5c-6.7-6.7-17.7-6.7-24.4%200-6.7%206.7-6.7%2017.7%200%2024.4l130.6%20130.6c6.7%206.7%2017.7%206.7%2024.4%200l130.6-130.6c6.7-6.7%206.7-17.7%200-24.4a17.6%2017.6%200%200%200-12.9-5.1z%22%2F%3E%3C%2Fsvg%3E')`,
      backgroundRepeat: "no-repeat",
      backgroundPosition: "right 10px top 50%",
      backgroundSize: "12px auto",
    },
    cardFooter: {
      marginTop: "30px", // More space before buttons
      textAlign: "right",
    },
    button: {
      padding: "10px 20px",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      fontSize: "15px",
      fontWeight: "bold",
      transition: "background-color 0.2s ease-in-out",
    },
    buttonSecondary: {
      backgroundColor: "#7E4BF4",
      color: "white",
      marginRight: "10px",
      "&:hover": {
        backgroundColor: "#6a3fd1",
      },
    },
    buttonPrimary: {
      backgroundColor: "#0D9E81",
      color: "white",
      "&:hover": {
        backgroundColor: "#0a7e6b",
      },
    },
  };

  return (
    <div style={styles.pageContainer}>
      {/* Header Container */}
      <div style={styles.headerContainer}>
        <h2 style={styles.headerTitle}>Edit Location</h2>
        <div style={styles.breadcrumb}>
          <span>Home</span> &gt; <span>Locations</span> &gt;{" "}
          <span>Edit Location</span>
        </div>
      </div>

      {/* Body Container for the Form */}
      <div style={styles.bodyContainer}>
        <div style={styles.innerCardHeader}>
          <h4>Edit Location</h4>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label htmlFor="locationType" style={styles.label}>
              Location Type <span style={{ color: "red" }}>*</span>
            </label>
            <select
              id="locationType"
              value={locationType}
              onChange={(e) => setLocationType(e.target.value)}
              style={styles.select}
            >
              <option value="Corporate">Corporate</option>
              <option value="Branch">Branch</option>
              <option value="Warehouse">Warehouse</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label htmlFor="locationName" style={styles.label}>
              Location Name <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              id="locationName"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.cardFooter}>
            <button
              type="button"
              style={{ ...styles.button, ...styles.buttonSecondary }}
              onClick={() => alert("Navigating to Locations")}
            >
              Locations
            </button>
            <button
              type="submit"
              style={{ ...styles.button, ...styles.buttonPrimary }}
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditLocation;
