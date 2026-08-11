import { useState, useMemo } from "react";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";

function Courses() {
  const { data: courses, loading, error, refetch } = useFetch("/data/courses.json");
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase());
      const matchesSemester =
        semesterFilter === "all" || c.semester === Number(semesterFilter);
      return matchesSearch && matchesSemester;
    });
  }, [courses, search, semesterFilter]);

  const semesters = useMemo(() => {
    if (!courses) return [];
    return [...new Set(courses.map((c) => c.semester))].sort();
  }, [courses]);

  return (
    <div className="courses-page">
      <div className="page-header">
        <h1>Course Catalog</h1>
        <button className="btn btn-outline" onClick={refetch}>Refresh</button>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search by course name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)}>
          <option value="all">All Semesters</option>
          {semesters.map((s) => (
            <option key={s} value={s}>Semester {s}</option>
          ))}
        </select>
      </div>

      {loading && <p>Loading courses...</p>}
      {error && <p className="alert alert-error">Failed to load courses: {error}</p>}

      {!loading && filteredCourses.length === 0 && (
        <p className="muted">No courses match your search.</p>
      )}

      <div className="course-grid">
        {filteredCourses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            isEnrolled={user.enrolledCourses?.includes(course.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default Courses;
