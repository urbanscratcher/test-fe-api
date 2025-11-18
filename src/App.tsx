import "./App.css";
import { CreateStudentForm } from "./features/student/create-student/ui/CreateStudentForm";
import { StudentList } from "./widgets/student-list/ui/StudentList";

function App() {
  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
      <h1>학생 관리 시스템</h1>
      <CreateStudentForm />
      <StudentList />
    </div>
  );
}

export default App;
