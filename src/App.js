import React, { useState, useEffect, useCallback, useMemo } from "react";
import "./App.css";

function App() {
  // بيانات الأسئلة بالإنجليزية مع إجابات مرنة (مستخدم useMemo)
  const questions = useMemo(
    () => [
      {
        id: 1,
        text: "What does HTML stand for?",
        correctAnswers: ["hypertext markup language", "html"],
      },
      {
        id: 2,
        text: "What is the main purpose of CSS?",
        correctAnswers: ["styling", "style", "design", "layout", "appearance"],
      },
      {
        id: 3,
        text: "What is JavaScript primarily used for?",
        correctAnswers: [
          "interactivity",
          "dynamic",
          "functionality",
          "behavior",
          "interactive",
        ],
      },
      {
        id: 4,
        text: "What is React?",
        correctAnswers: [
          "library",
          "ui library",
          "javascript library",
          "frontend library",
        ],
      },
      {
        id: 5,
        text: "What is a DOM?",
        correctAnswers: ["document object model", "dom"],
      },
    ],
    []
  );

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState([]);

  // الانتقال للسؤال التالي باستخدام useCallback
  const handleNextQuestion = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeLeft(20);
      setUserAnswer("");
    } else {
      setQuizCompleted(true);
    }
  }, [currentQuestionIndex, questions.length]);

  // التحقق من الإجابة بطريقة مرنة
  const checkAnswer = useCallback(() => {
    const currentQuestion = questions[currentQuestionIndex];
    const userAnswerLower = userAnswer.trim().toLowerCase();

    if (!userAnswerLower) {
      return false;
    }

    return currentQuestion.correctAnswers.some(
      (correctAnswer) =>
        userAnswerLower.includes(correctAnswer) ||
        correctAnswer.includes(userAnswerLower)
    );
  }, [currentQuestionIndex, questions, userAnswer]);

  // مؤقت تنازلي
  useEffect(() => {
    if (timeLeft > 0 && !quizCompleted) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !quizCompleted) {
      // إذا انتهى الوقت ولم يجب، نعتبر الإجابة خاطئة
      if (userAnswer.trim() === "") {
        setAnsweredQuestions((prev) => [
          ...prev,
          {
            question: questions[currentQuestionIndex].text,
            answered: false,
            correct: false,
          },
        ]);
      }
      handleNextQuestion();
    }
  }, [
    timeLeft,
    quizCompleted,
    handleNextQuestion,
    userAnswer,
    currentQuestionIndex,
    questions,
  ]);

  // معالجة إرسال الإجابة
  const handleSubmit = (e) => {
    e.preventDefault();
    if (userAnswer.trim()) {
      const isCorrect = checkAnswer();

      // تحديث النتيجة إذا كانت الإجابة صحيحة
      if (isCorrect) {
        setScore(score + 1);
      }

      // حفظ حالة السؤال
      setAnsweredQuestions((prev) => [
        ...prev,
        {
          question: questions[currentQuestionIndex].text,
          answered: true,
          correct: isCorrect,
          userAnswer: userAnswer.trim(),
        },
      ]);

      // الانتقال للسؤال التالي مباشرة بدون عرض نتيجة
      handleNextQuestion();
    }
  };

  // إعادة بدء الاختبار
  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setTimeLeft(20);
    setScore(0);
    setUserAnswer("");
    setQuizCompleted(false);
    setAnsweredQuestions([]);
  };

  // الحصول على لون المؤقت بناءً على الوقت المتبقي
  const getTimerColor = () => {
    if (timeLeft <= 5) {
      return "#ff4444";
    } else if (timeLeft <= 10) {
      return "#ff8800";
    }
    return "#4CAF50";
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Programming Quiz App</h1>

        {!quizCompleted ? (
          <div className="quiz-container">
            <div className="question-header">
              <div className="question-counter">
                Question {currentQuestionIndex + 1}/{questions.length}
              </div>
              <div className="timer" style={{ color: getTimerColor() }}>
                {timeLeft}s
              </div>
            </div>

            <div className="question">
              <h2>{questions[currentQuestionIndex].text}</h2>
            </div>

            <form onSubmit={handleSubmit} className="answer-form">
              <div className="text-input-container">
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Type your answer..."
                  className="answer-input"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="submit-btn"
                disabled={!userAnswer.trim()}
              >
                Submit Answer
              </button>
            </form>
          </div>
        ) : (
          <div className="results">
            <h2>Quiz Completed! 🎊</h2>

            <div className="score-summary">
              <div className="score-item correct">
                <span className="score-label">Correct Answers:</span>
                <span className="score-value">{score}</span>
              </div>

              <div className="score-item total">
                <span className="score-label">Final Score:</span>
                <span className="score-value">
                  {score} / {questions.length}
                </span>
              </div>
            </div>

            <div className="answers-review">
              <h3>Detailed Results:</h3>
              {answeredQuestions.map((item, index) => (
                <div
                  key={index}
                  className={`answer-item ${
                    item.correct ? "correct" : "incorrect"
                  }`}
                >
                  <div className="question-text">
                    <strong>Q{index + 1}:</strong> {item.question}
                  </div>
                  <div className="answer-details">
                    {item.answered ? (
                      <>
                        <span className="user-answer">
                          Your answer: "{item.userAnswer}"
                        </span>
                        <span className="correct-answer">
                          Correct: {questions[index].correctAnswers[0]}
                        </span>
                      </>
                    ) : (
                      <span className="not-answered">Not answered</span>
                    )}
                  </div>
                  <span className="answer-status">
                    {item.correct ? "✅" : item.answered ? "❌" : "⏰"}
                  </span>
                </div>
              ))}
            </div>

            <button onClick={restartQuiz} className="restart-btn">
              Restart Quiz
            </button>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
