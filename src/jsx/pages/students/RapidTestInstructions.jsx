import { useParams } from "react-router-dom";
import { Clock, HelpCircle, Info } from "lucide-react";
import { Row, Card, Col, ListGroup, Badge } from "react-bootstrap";
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

export default function RapidTestInstructions() {
  const { id } = useParams();  
  const [testData, setTestData] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
    const handleClick = () => { 
    navigate(`/rapid-test/${id}`);
  };

  useEffect(() => {
    async function fetchTest() {
      try {
        const formData = new FormData();
        formData.append("test_id", id);
        const res = await fetch(API_URLS.RAPID_TEST_INSTRUCTIONS, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
          body: formData,
        });
        const json = await res.json();
        if (json.status && json.data?.test) {
          setTestData(json.data.test);
          console.log("Test details:", json.data.test);
        } else {
          setError("Test not found or invalid response");
        }
      } catch (err) {
        console.error("Error fetching test:", err);
        setError("Failed to fetch test details");
      }
    }

    fetchTest();
  }, [id]);

  if (error) {
    return <p style={{ textAlign: "center", color: "red", marginTop: "100px" }}>{error}</p>;
  }

  if (!testData) {
    return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "40px" }}>
      <div className="loader"></div>
    </div>
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <div className="max-w-5xl w-full bg-white rounded-2xl shadow-md p-8">
        {/* Page Title */}
        <h2 className="text-xl font-bold text-center mb-10" style={{ padding: "10px" }}>
          Rapid Test Instructions
        </h2>

        {/* Section: Test Details */}
        <h3 className="text-gray-600 font-semibold mb-4" style={{ padding: "10px" }}>
          Test Details:
        </h3>

        <div
          className="rapid-test0instructions-header "
        >
          {/* Card 1 - Test Name */}
          <div
            className="rapid-test0instructions-header-boxs"
          >
            <p style={{ fontSize: "22px", fontWeight: "600", color: "#455a64" , 
              display: "flex", alignItems: "center",justifyContent: "space-between"}}>
              {testData.name} <Info className="w-4 h-4 text-blue-500" />
            </p>
            <p style={{ color: "#99abb4", fontSize: "16px" }}>Rapid Test Name</p>
          </div>

          {/* Card 2 - Duration */}
          <div
             className="rapid-test0instructions-header-boxs"
          >
            <p style={{ fontSize: "22px", fontWeight: "600", color: "#455a64", display: "flex",alignItems: "center",justifyContent: "space-between" }}>
              {Number(testData.rapid_test_dur_per_ques) / 1000} secs{" "}
              <Clock className="w-4 h-4 text-orange-500" />
            </p>
            <p style={{ color: "#99abb4", fontSize: "16px" }}>Each Question Duration</p>
          </div>

          {/* Card 3 - Total Questions */}
          <div
             className="rapid-test0instructions-header-boxs"
          >
            <p style={{ fontSize: "22px", fontWeight: "600", color: "#455a64",display: "flex",alignItems: "center",justifyContent: "space-between"  }}>
              {testData.total_questions} <HelpCircle className="w-4 h-4 text-blue-500" />
            </p>
            <p style={{ color: "#99abb4", fontSize: "16px" }}>Questions</p>
          </div>
        </div>

         {/* Section: Instructions */}
           <Row className="mt-4">
          <Col md={12}>
            <div className="card">
              <div className="card-body lg">
                <h4 className="car" style={{ fontSize: "18px", fontWeight: "600" }}>Instructions</h4>
                <ul className="space-y-2 text-gray-700 text-sm leading-relaxed">
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400" ,marginLeft: "5px"}}>Make sure you have a good internet connection.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400" ,marginLeft: "5px"}}> Do not click reload or back button on the browser.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400" , marginLeft: "5px"}}>You can submit your answers at any time during the test.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400",marginLeft: "5px" }}>If you did not submit the test answers, then the test answers will be automatically submitted once the time is over.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400" ,marginLeft: "5px"}}>You cannot edit the answers once you have moved to another question.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400" ,marginLeft: "5px"}}>You can use right arrow key to move to the next question.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-500">★</span>
                            <span style={{ fontSize: "16px", fontWeight: "400" ,marginLeft: "5px"}}>You have to enter answer to move to next question.</span>
                        </li>
                        </ul>
              </div>
            </div>
          </Col>
        </Row>

        {/* Buttons */}
        <div className="rapid-instruction-buttons">
          <button className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition"
          onClick={() => navigate("/")}
          >
            Cancel
          </button>
          {(() => {
            const isDisabled = !testData.rapid_test_dur_per_ques || String(testData.rapid_test_dur_per_ques).trim() === "" || Number(testData.rapid_test_dur_per_ques) === 0;
            return (
              <button className="px-5 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition"
              style={{ 
                backgroundColor: isDisabled ? "#cccccc" : "#26dad2", 
                border: isDisabled ? "1px solid #cccccc" : "1px solid #26dad2", 
                borderRadius:"8px" 
              }}
              onClick={handleClick}
              disabled={isDisabled}>
                Begin Test
              </button>
            );
          })()}
        </div>
      </div> 
    </div>
  );
}
