import React, { useEffect, useState, useMemo, useRef } from "react";
import Swal from "sweetalert2";
import { useParams, useNavigate } from "react-router-dom";
import { API_URLS } from "../../constant/Constants";
import confetti from "canvas-confetti";
import "animate.css";

const RapidTest = () => {
  const { id } = useParams();
   const navigate = useNavigate();
  const [testData, setTestData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userAnswer, setUserAnswer] = useState("");
  const [questionGroups, setQuestionGroups] = useState(null);
  const [resultPopup, setResultPopup] = useState(null);

  
  // State for the timed sequence
  const [showIntro, setShowIntro] = useState(true);
  const [currentQuestionPartIndex, setCurrentQuestionPartIndex] = useState(0);
  const [showExpression, setShowExpression] = useState(false);
  const [expressionParts, setExpressionParts] = useState([]);
  const [awaitingAnswer, setAwaitingAnswer] = useState(false);

  // ✅ New state for storing answers and tracking timings
  const [answers, setAnswers] = useState({});
  const testStartTime = useRef(null);

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails", e);
        return null;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    if (!token || !id) return;

    const fetchTestData = async () => {
      try {
        const formData = new FormData();
        formData.append("test_id", id);

       const response = await fetch(API_URLS.RAPID_TEST_DATA, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          }
        );

        if (!response.ok) throw new Error("Failed to fetch test data");

        const data = await response.json();
        const test = data?.data?.test;
        const qs = data?.data?.questions;

        if (test && qs) {
          const merged = Object.values(qs).flatMap((grp) =>
            Object.entries(grp.questions).map(([key, value]) => ({
              id: key,
              expressionParts: value,
              groupKey: grp.key,
              groupTitle: grp.title,
            }))
          );
          setTestData(test);
          setQuestions(merged);
          setQuestionGroups(qs);
          testStartTime.current = new Date(); // ✅ Capture test start time
        }
      } catch (err) {
        console.error("Error fetching test data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTestData();
  }, [token, id]);

  useEffect(() => {
    if (!testData || questions.length === 0 || currentIndex >= questions.length || !awaitingAnswer) {
      return;
    }

    const durationMs = Number(testData.rapid_test_dur_per_ques) || 1000;
    const currentQuestion = questions[currentIndex];
    
    if (!currentQuestion?.expressionParts) {
      return;
    }
    
    if (currentQuestionPartIndex < expressionParts.length) {
      const partTimer = setTimeout(() => {
        setCurrentQuestionPartIndex(prevIndex => prevIndex + 1);
      }, durationMs);
      return () => clearTimeout(partTimer);
    } else {
      setAwaitingAnswer(false);
      setShowExpression(false);
    }
  }, [testData, questions, currentIndex, currentQuestionPartIndex, expressionParts, awaitingAnswer]);

  const startNewQuestionSequence = (index) => {
    if (index >= questions.length) {
      return;
    }
    const currentQuestion = questions[index];
    setExpressionParts(currentQuestion.expressionParts);
    setCurrentQuestionPartIndex(0);
    setShowExpression(true);
    setAwaitingAnswer(true);
  };

  const submitTestAnswers = async (finalAnswers = answers) => {
    const testEndTime = new Date();
    const formattedStartTime = testStartTime.current.toISOString().slice(0, 19).replace('T', ' ');
    const formattedEndTime = testEndTime.toISOString().slice(0, 19).replace('T', ' ');


    const preparedAnswers = {};
    const keys = [];
    const romans = [];
    const answerValues = [];

    Object.entries(questionGroups).forEach(([sectionKey, section]) => {
      if (section?.questions) {
        Object.entries(section.questions).forEach(([qKey]) => {
          const answerValue = finalAnswers[qKey] ?? "";
          // Build nested grouped format
          if (!preparedAnswers[sectionKey]) preparedAnswers[sectionKey] = {};
          preparedAnswers[sectionKey][qKey] = answerValue || null;

          // Still include flattened data for backward compatibility
          keys.push(sectionKey);
          romans.push(qKey);
          answerValues.push(answerValue);
        });
      }
    });
    
    const requestBody = {
      test_id: Number(id),
      keys,
      romans,
      answers: answerValues,
      prepared_answers: preparedAnswers, 
      test_start_date: formattedStartTime,
      test_end_date: formattedEndTime,
      total_questions: questions.length,
      rapid_test_dur_per_ques: Number(testData.rapid_test_dur_per_ques) || 1000,
    };
    
    try {
       const response = await fetch(API_URLS.RAPID_TEST_ANSWERS, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit test answers");
      } 

      const data = await response.json();
      console.log("Test answers submitted successfully:", data);
      const audio = new Audio(import.meta.env.BASE_URL + "sounds/success.mp3");
        audio.play();
         Swal.fire({
        icon: "success",
        title: "Success!",
        html: `
          <p><b>Test Name:</b> ${data.data.test_name}</p>
          <p><b>Score:</b> ${data.data.score}</p>
          <p><b>Time Taken:</b> ${Math.abs(data.data.test_time_taken)} secs</p>
        `,
        confirmButtonColor: "#3085d6",
        showClass: {
          popup: "animate__animated animate__fadeInDown animate__faster",
          backdrop: "animate__animated animate__fadeIn",
        },
        hideClass: {
          popup: "animate__animated animate__zoomOutUp animate__faster",
          backdrop: "animate__animated animate__fadeOut",
        },
        backdrop: `rgba(0,0,0,0.5)`,
        didOpen: () => {
          const end = Date.now() + 3 * 1000; 
        
          const interval = setInterval(function () {
          if (Date.now() > end) {
            return clearInterval(interval);
          }
        
          confetti({
            particleCount: 115,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 1 },
            emojis: ["🎈", "🎉"],
            scalar: 2,
          });
        
          confetti({
            particleCount: 115,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 1 }, 
            emojis: ["🎈", "🎊"],
            scalar: 2,
          });
        }, 250);
      },
      }).then(() => {
        navigate("/");
      });
    
    } catch (err) {
  console.error("Error submitting test answers:", err);
   Swal.fire({
            icon: "error",
            title: "Failed",
            text: err.message || "Test completed, but there was an error submitting your results. Please try again.",
            confirmButtonColor: "#d33",
          });
  }
  };

    const handleQuit = () => {
    Swal.fire({
      title: 'Are you sure you want to quit?',
      text: "Your progress will be saved, and the test will end.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Quit!',
      cancelButtonText: 'No, Continue'
    }).then((result) => {
      if (result.isConfirmed) {
        
        const currentQuestion = questions[currentIndex];
        const finalAnswers = {
          ...answers,
          ...(userAnswer && { [currentQuestion.id]: userAnswer })
        };
        
        submitTestAnswers(finalAnswers); 
      }
    });
  };

  const handleNextQuestion = () => {
    if (!userAnswer) {
      alert("Please enter an answer to continue.");
      return;
    }


    const currentQuestion = questions[currentIndex];
    setAnswers(prevAnswers => ({
      ...prevAnswers,
      [currentQuestion.id]: userAnswer
    }));

    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setUserAnswer("");
      startNewQuestionSequence(nextIndex);
    } else {
      
      submitTestAnswers();
    }
  };

  useEffect(() => {
    if (questions.length > 0 && showIntro) {
      const introTimer = setTimeout(() => {
        setShowIntro(false);
        startNewQuestionSequence(0);
      }, 2000);
      return () => clearTimeout(introTimer);
    }
  }, [questions, showIntro]);

  const getCurrentGroupName = () => {
    if (!questions[currentIndex]) return null;
    return questions[currentIndex].groupKey;
  };
  
  const getCurrentGroupTitle = () => {
    if (!questions[currentIndex]) return null;
    return questions[currentIndex].groupTitle;
  };

  if (loading) {
    return <p className="text-center p-8">Loading test details...</p>;
  }

  if (!testData) {
    return <p className="text-center p-8 text-red-500">Failed to load test</p>;
  }

  const isTestComplete = currentIndex >= questions.length && Object.keys(answers).length === questions.length;
  const currentGroupName = getCurrentGroupName();
  const currentGroupTitle = getCurrentGroupTitle();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="common-header">
        <div>
          <h4 className="text-lg font-bold">Book Name</h4>
          <h4 className="grey-color">{testData.name}</h4>
        </div>
        <div>
          <h4 className="text-lg font-bold">Total Questions</h4>
          <h4 className="grey-color">{questions.length}</h4>
        </div>
        <div>
          <h4 className="text-lg font-bold">Question Time</h4>
          <h4 className="grey-color">
            {(Number(testData.rapid_test_dur_per_ques) || 0) / 1000} secs
          </h4>
        </div>
      </div>
      
      {isTestComplete ? (
        <div className="p-6 bg-green-50 border rounded-lg text-center shadow">
          <p className="text-2xl font-bold text-green-700">Test Completed!</p>
          <p className="mt-2">Submitting your results...</p>
        </div>
      ) : (
        <>
          <div className="p-6 bg-gray-50 border text-center question-box relative flex flex-col min-h-[500px]">
            {currentGroupName && (
              <div className="box-header">
                 <h4 style={{color:"#4680ff"}}>{currentGroupTitle}</h4>
                <h3 style={{color: "#455a64", fontSize: "25px"}}>{currentGroupName} - {currentIndex + 1}</h3>
              </div>
            )}

            <div className="flex-grow flex flex-col items-center justify-center">
              {showIntro ? (
                <p className="text-6xl font-bold text-gray-800" style={{margin:"40px", fontSize: "90px"}}>Get Ready</p>
              ) : showExpression ? (
                <p className="text-6xl font-bold text-gray-800" style={{margin:"40px", fontSize: "90px"}}>
                  {expressionParts[currentQuestionPartIndex]}
                </p>
              ) : (
                
               <div style={{height:"230px"}}></div>
              )}
            </div>
            
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-4">
              <input
                type="text"
                className="w-full md:w-1/2 p-3 border border-gray-300 rounded-lg text-center text-xl answer-input"
                placeholder="Ans"
                  disabled={showExpression} 
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleNextQuestion();
                }}
              />
            </div>
          </div>
          
          <div className="button-row" >
             <h4 className="questioncount">
                {currentIndex + 1} / {questions.length}
              </h4>
              <div className="buttons-group">
               <button style={{background: "#007bff", border:"none", color: "white", fontSize: "20px",
                    width: "70px", height: "40px", borderRadius: "5px", cursor: "pointer"
                  }}
                    onClick={handleNextQuestion}
                  >
                    Next
              </button>
                <button style={{background: "red", border:"none", color: "white", fontSize: "20px",
                  width: "70px", height: "40px", borderRadius: "5px", cursor: "pointer"
                }}
                   onClick={handleQuit}
                >
                  Quit
                </button>
              </div>
           
          </div>
        </>
      )}
   


    </div>
  );
};

export default RapidTest;