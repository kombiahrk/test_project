import React, { useState, useEffect } from "react";
import { Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const DocumentUpload = () => {
  const [documentOne, setDocumentOne] = useState(null);
  const [documentTwo, setDocumentTwo] = useState(null);
  const [documentThree, setDocumentThree] = useState(null);
  const [existingDocs, setExistingDocs] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch existing documents on mount
  useEffect(() => {
    document.title = "Documents | Prodigy Academy";
    const fetchDocuments = async () => {
      try {
        const res = await axios.get(API_URLS.GET_DOCUMENTS, {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        });

        if (res.data.status) {
          setExistingDocs(res.data.data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchDocuments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!documentOne && !documentTwo && !documentThree) {
      Swal.fire("Error", "Please select at least one document", "error");
      return;
    }

    const formData = new FormData();

    if (documentOne) formData.append("document_one", documentOne);
    if (documentTwo) formData.append("document_two", documentTwo);
    if (documentThree) formData.append("document_three", documentThree);

    // Add ID (replace with dynamic value if needed)
    formData.append("id", 1);

    try {
      setLoading(true);
      const res = await axios.post(API_URLS.ADD_DOCUMENTS, formData, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.status) {
        Swal.fire("Success", res.data.message, "success");
        setDocumentOne(null);
        setDocumentTwo(null);
        setDocumentThree(null);

        // Refresh existing documents
        setExistingDocs(res.data.data);
      } else {
        Swal.fire("Error", res.data.message || "Upload failed", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderFileInput = (label, fileState, setFileState, existingFile) => (
    <Form.Group className="mb-3">
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type="file"
        onChange={(e) => setFileState(e.target.files[0])}
      />
      {fileState && <small>Selected: {fileState.name}</small>}
      {!fileState && existingFile && (
        <>
         
          <br />
          <a href={existingFile} target="_blank" rel="noopener noreferrer">
            View Document
          </a>
        </>
      )}
    </Form.Group>
  );

  return (
    <Row className="justify-content-center">
      <Col md={6}>
        <Card className="p-4">
          <h4 className="mb-3">Upload Documents</h4>
          <Form onSubmit={handleSubmit}>
            {renderFileInput(
              "Document One",
              documentOne,
              setDocumentOne,
              existingDocs.document_one
            )}
            {renderFileInput(
              "Document Two",
              documentTwo,
              setDocumentTwo,
              existingDocs.document_two
            )}
            {renderFileInput(
              "Document Three",
              documentThree,
              setDocumentThree,
              existingDocs.document_three
            )}

            <Button type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : "Upload"}
            </Button>
          </Form>
        </Card>
      </Col>
    </Row>
  );
};

export default DocumentUpload;
