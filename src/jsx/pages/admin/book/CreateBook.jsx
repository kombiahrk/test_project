import React, { useState, useEffect, useRef } from "react";

const CreateBook = () => {
  const [bookNo, setBookNo] = useState("");
  const [calibre, setCalibre] = useState("");
  const [lesson, setLesson] = useState("");
  const [bookName, setBookName] = useState("");
  const [showBeads, setShowBeads] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const bookNameInputRef = useRef(null); // Create a ref for the bookName input

  useEffect(() => {
    let newBookName = "";
    let cursorPosition = -1; // Initialize cursor position

    if (bookNo && calibre && lesson) {
      // New logic to include a placeholder for Book Name
      newBookName = `${bookNo} - ${calibre} - [Book Name] - ${lesson}`;
      // Calculate the position for '[Book Name]'
      const bookNamePlaceholderIndex = newBookName.indexOf("[Book Name]");
      if (bookNamePlaceholderIndex !== -1) {
        cursorPosition = bookNamePlaceholderIndex; // Set cursor to the start of '[Book Name]'
      }
    } else {
      newBookName = "";
    }

    setBookName(newBookName);

    // Set cursor position after the state has updated and the input is rendered
    if (bookNameInputRef.current && cursorPosition !== -1) {
      // Use setTimeout to ensure the DOM has updated with the new bookName value
      setTimeout(() => {
        bookNameInputRef.current.setSelectionRange(
          cursorPosition,
          cursorPosition + "[Book Name]".length
        );
        bookNameInputRef.current.focus(); // Focus the input as well
      }, 0);
    }
  }, [bookNo, calibre, lesson]);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log({
      bookNo,
      calibre,
      lesson,
      bookName,
      showBeads,
      selectedFile,
    });
    alert("Form submitted! Check console for data.");
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerLink}>Home</span>
        <span style={styles.headerSeparator}>&gt;</span>
        <span style={styles.headerLink}>Books</span>
        <span style={styles.headerSeparator}>&gt;</span>
        <span style={styles.headerCurrent}>Create Book</span>
      </div>
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Create Book</h2>
          <div style={styles.cardHeaderButtons}>
            <button style={{ ...styles.button, ...styles.booksButton }}>
              Books
            </button>
            <button style={{ ...styles.button, ...styles.submitButton }}>
              Submit
            </button>
          </div>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label htmlFor="bookNo" style={styles.label}>
                Book No <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="bookNo"
                placeholder="Book No"
                style={styles.input}
                value={bookNo}
                onChange={(e) => setBookNo(e.target.value)}
              />
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="calibre" style={styles.label}>
                Calibre <span style={styles.required}>*</span>
              </label>
              <select
                id="calibre"
                style={styles.select}
                value={calibre}
                onChange={(e) => setCalibre(e.target.value)}
              >
                <option value="">Select </option>
                <option value="Calibre1">Calibre 1</option>
                <option value="Calibre2">Calibre 2</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="lesson" style={styles.label}>
                Lesson <span style={styles.required}>*</span>
              </label>
              <select
                id="lesson"
                style={styles.select}
                value={lesson}
                onChange={(e) => setLesson(e.target.value)}
              >
                <option value="">Select </option>
                <option value="Lesson1">Lesson 1</option>
                <option value="Lesson2">Lesson 2</option>
                <option value="Introduction">Introduction</option>
              </select>
            </div>
          </div>

          <div style={styles.formGroupFullWidth}>
            <label htmlFor="bookName" style={styles.label}>
              Book Name <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              id="bookName"
              style={styles.input}
              value={bookName}
              onChange={(e) => setBookName(e.target.value)}
              placeholder="Book No - Calibre - [Book Name] - Lesson"
              ref={bookNameInputRef}
            />
          </div>

          <div style={styles.formGroupFullWidth}>
            <label style={styles.label}>
              Book Lessons <span style={styles.required}>*</span>
            </label>
            <div style={styles.fileInputWrapper}>
              <input
                type="file"
                id="bookLessons"
                style={styles.hiddenFileInput}
                onChange={handleFileChange}
              />
              <label htmlFor="bookLessons" style={styles.chooseFileButton}>
                Choose file
              </label>
              <span style={styles.fileName}>
                {selectedFile ? selectedFile.name : "No file chosen"}
              </span>
            </div>
          </div>

          <div style={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="showBeads"
              style={styles.checkbox}
              checked={showBeads}
              onChange={(e) => setShowBeads(e.target.checked)}
            />
            <label htmlFor="showBeads" style={styles.checkboxLabel}>
              Show Beads
            </label>
          </div>

          <div style={styles.formActions}>
            <button
              type="button"
              style={{ ...styles.button, ...styles.booksButton }}
            >
              Books
            </button>
            <button
              type="submit"
              style={{ ...styles.button, ...styles.submitButton }}
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f4f7f6",
    minHeight: "100vh",
    padding: "20px",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    fontSize: "14px",
    color: "#666",
    marginBottom: "20px",
    paddingRight: "20px",
  },
  headerLink: {
    color: "#007bff",
    textDecoration: "none",
  },
  headerSeparator: {
    margin: "0 5px",
  },
  headerCurrent: {
    color: "#333",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    maxWidth: "800px",
    margin: "20px auto",
    padding: "30px",
    boxSizing: "border-box",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "10px",
    borderBottom: "1px solid #eee",
    marginBottom: "20px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "20px",
    color: "#333",
    fontWeight: "normal",
  },
  cardHeaderButtons: {
    display: "flex",
    gap: "10px",
  },
  button: {
    padding: "10px 20px",
    borderRadius: "5px",
    border: "none",
    cursor: "pointer",
    // fontSize: "14px",
  },
  booksButton: {
    backgroundColor: "#f0f0f0",
    color: "#666",
  },
  submitButton: {
    backgroundColor: "#28a745",
    color: "#fff",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  formRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "20px",
  },
  formGroup: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  formGroupFullWidth: {
    marginBottom: "20px",
    display: "flex",
    flexDirection: "column",
  },
  label: {
    marginBottom: "8px",
    fontSize: "13px",
    color: "#333",
  },
  required: {
    color: "red",
    marginLeft: "2px",
  },
  input: {
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    fontSize: "12px",
    outline: "none",
    "&:focus": {
      borderColor: "#007bff",
      boxShadow: "0 0 0 0.2rem rgba(0, 123, 255, 0.25)",
    },
  },
  select: {
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "5px",

    backgroundColor: "#fff",
    outline: "none",

    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 10px center",
    backgroundSize: "12px",
    "&:focus": {
      borderColor: "#007bff",
      boxShadow: "0 0 0 0.2rem rgba(0, 123, 255, 0.25)",
    },
  },

  fileInputWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  hiddenFileInput: {
    display: "none",
  },
  chooseFileButton: {
    display: "inline-block",
    backgroundColor: "#e0e0e0",
    color: "#333",
    padding: "8px 13px",
    borderRadius: "5px",
    cursor: "pointer",
    border: "1px solid #ccc",
    fontSize: "12px",
  },
  fileName: {
    fontSize: "14px",
    color: "#666",
  },
  checkboxGroup: {
    display: "flex",
    alignItems: "center",
    // marginBottom: "20px",
    marginTop: "-10px", // Adjust to align with other elements
  },
  checkbox: {
    marginRight: "8px",
    width: "16px",
    height: "16px",
    cursor: "pointer",
  },
  checkboxLabel: {
    fontSize: "14px",
    color: "#333",
    cursor: "pointer",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "20px",
    borderTop: "1px solid #eee",
    marginTop: "20px", // Added margin for spacing
  },
};

export default CreateBook;
