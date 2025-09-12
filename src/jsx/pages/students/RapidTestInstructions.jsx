import React from "react";
import { Clock, HelpCircle, Info } from "lucide-react";
import { Row, Card, Col, ListGroup, Badge } from "react-bootstrap";

export default function RapidTestInstructions() {
  return (
    <div className=" " style={{ maxWidth: "1200px" , margin: "0 auto", padding: "20px" }}>
      <div className="max-w-5xl w-full bg-white rounded-2xl shadow-md p-8">
        {/* Page Title */}
        <h2 className="text-xl font-bold text-center mb-10">
          Rapid Test Instructions
        </h2>

        {/* Section: Test Details */}
        <h3 className="text-gray-600 font-semibold mb-4">Test Details:</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {/* Card 1 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 text-center">
            <p className="text-lg font-bold flex items-center justify-center gap-2 mb-1">
              Rapid 6D x 1D <Info className="w-4 h-4 text-blue-500" />
            </p>
            <p className="text-sm text-gray-500">Rapid Test Name</p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 text-center">
            <p className="text-lg font-bold flex items-center justify-center gap-2 mb-1">
              0.5 secs <Clock className="w-4 h-4 text-orange-500" />
            </p>
            <p className="text-sm text-gray-500">Each Question Duration</p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 text-center">
            <p className="text-lg font-bold flex items-center justify-center gap-2 mb-1">
              50 <HelpCircle className="w-4 h-4 text-blue-500" />
            </p>
            <p className="text-sm text-gray-500">Questions</p>
          </div>
        </div>

        {/* Section: Instructions */}
           <Row className="mt-4">
          <Col md={12}>
            <div className="card">
              <div className="card-body lg">
                <h4 className="card-title" style={{ fontSize: "18px !important", fontWeight: "600" }}>Instructions</h4>
                <ul class="space-y-2 text-gray-700 text-sm leading-relaxed">
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span >Make sure you have a good internet connection.</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span>Do not click reload or back button on the browser.</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span>You can submit your answers at any time during the test.</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span>If you did not submit the test answers, then the test answers will be automatically submitted once the time is over.</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span>You cannot edit the answers once you have moved to another question.</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span>You can use right arrow key to move to the next question.</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="text-blue-500">★</span>
                            <span>You have to enter answer to move to next question.</span>
                        </li>
                        </ul>

              </div>
            </div>
          </Col>
        </Row>

        {/* Buttons */}
        <div className="" style={{ display: "flex", justifyContent: "end", gap: "20px", paddingBottom: "20px" }}>
          <button className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition">
            Cancel
          </button>
          <button className="px-5 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition"
          style={{ backgroundColor: "#26dad2", border:"1px solid #26dad2", borderRadius:"8px" }}>
            Begin Test
          </button>
        </div>
      </div>
    </div>
  );
}
