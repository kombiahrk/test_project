import React, { useState, useEffect, useRef } from "react";

const CreateBook = () => {
  const [bookNo, setBookNo] = useState("");
  const [calibre, setCalibre] = useState("");
  const [lesson, setLesson] = useState("");
  const [bookName, setBookName] = useState("");
  const [showBeads, setShowBeads] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const bookNameInputRef = useRef(null);

  useEffect(() => {
    let newBookName = "";
    let cursorPosition = -1;

    if (bookNo && calibre && lesson) {
      newBookName = `${bookNo} - ${calibre} - [Book Name] - ${lesson}`;

      const bookNamePlaceholderIndex = newBookName.indexOf("[Book Name]");
      if (bookNamePlaceholderIndex !== -1) {
        cursorPosition = bookNamePlaceholderIndex;
      }
    } else {
      newBookName = "";
    }

    setBookName(newBookName);

    if (bookNameInputRef.current && cursorPosition !== -1) {
      setTimeout(() => {
        bookNameInputRef.current.setSelectionRange(
          cursorPosition,
          cursorPosition + "[Book Name]".length
        );
        bookNameInputRef.current.focus();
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
    <div className="ve-container">
      <div className="ve-header">
        <span className="ve-headerLink">Home</span>
        <span className="ve-headerSeparator">&gt;</span>
        <span className="ve-headerLink">Books</span>
        <span className="ve-headerSeparator">&gt;</span>
        <span className="ve-headerCurrent">Create Book</span>
      </div>
      <div className="ve-card">
        <div className="ve-cardHeader">
          <h2 className="ve-cardTitle">Create Book</h2>
          <div className="ve-cardHeaderButtons">
            <button className="ve-button ve-booksButton">Books</button>
            <button className="ve-button ve-submitButton">Submit</button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="ve-form">
          <div className="ve-formRow">
            <div className="ve-formGroup">
              <label htmlFor="bookNo" className="ve-label">
                Book No <span className="ve-required">*</span>
              </label>
              <input
                type="text"
                id="bookNo"
                placeholder="Book No"
                className="ve-input"
                value={bookNo}
                onChange={(e) => setBookNo(e.target.value)}
              />
            </div>
            <div className="ve-formGroup">
              <label htmlFor="calibre" className="ve-label">
                Calibre <span className="ve-required">*</span>
              </label>
              <select
                id="calibre"
                className="ve-select"
                value={calibre}
                onChange={(e) => setCalibre(e.target.value)}
              >
                <option value="">Select </option>
                <option value="Calibre1">Calibre 1</option>
                <option value="Calibre2">Calibre 2</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="ve-formGroup">
              <label htmlFor="lesson" className="ve-label">
                Lesson <span className="ve-required">*</span>
              </label>
              <select
                id="lesson"
                className="ve-select"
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

          <div className="ve-formGroupFullWidth">
            <label htmlFor="bookName" className="ve-label">
              Book Name <span className="ve-required">*</span>
            </label>
            <input
              type="text"
              id="bookName"
              className="ve-input"
              value={bookName}
              onChange={(e) => setBookName(e.target.value)}
              placeholder="Book No - Calibre - [Book Name] - Lesson"
              ref={bookNameInputRef}
            />
          </div>

          <div className="ve-formGroupFullWidth">
            <label className="ve-label">
              Book Lessons <span className="ve-required">*</span>
            </label>
            <div className="ve-fileInputWrapper">
              <input
                type="file"
                id="bookLessons"
                className="ve-hiddenFileInput"
                onChange={handleFileChange}
              />
              <label htmlFor="bookLessons" className="ve-chooseFileButton">
                Choose file
              </label>
              <span className="ve-fileName">
                {selectedFile ? selectedFile.name : "No file chosen"}
              </span>
            </div>
          </div>

          <div className="ve-checkboxGroup">
            <input
              type="checkbox"
              id="showBeads"
              className="ve-checkbox"
              checked={showBeads}
              onChange={(e) => setShowBeads(e.target.checked)}
            />
            <label htmlFor="showBeads" className="ve-checkboxLabel">
              Show Beads
            </label>
          </div>

          <div className="ve-formActions">
            <button type="button" className="ve-button ve-booksButton">
              Books
            </button>
            <button type="submit" className="ve-button ve-submitButton">
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBook;
