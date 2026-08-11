import { useState } from "react";

function CourseCard({ course, isEnrolled }) {
  const [enrolled, setEnrolled] = useState(isEnrolled);
  const [seats, setSeats] = useState(course.seatsAvailable);

  function handleEnroll() {
    if (enrolled || seats <= 0) return;
    setEnrolled(true);
    setSeats((prev) => prev - 1);
  }

  return (
    <div className="course-card">
      <div className="course-card-header">
        <span className="course-code">{course.code}</span>
        <span className={`seats-badge ${seats === 0 ? "full" : ""}`}>
          {seats === 0 ? "Full" : `${seats} seats left`}
        </span>
      </div>
      <h3>{course.name}</h3>
      <p className="course-desc">{course.description}</p>
      <div className="course-meta">
        <span>Instructor: {course.instructor}</span>
        <span>Schedule: {course.schedule}</span>
        <span>Credits: {course.credits}</span>
      </div>
      <button
        className={`btn ${enrolled ? "btn-disabled" : "btn-primary"}`}
        onClick={handleEnroll}
        disabled={enrolled || seats === 0}
      >
        {enrolled ? "Enrolled" : seats === 0 ? "Full" : "Enroll Now"}
      </button>
    </div>
  );
}

export default CourseCard;
