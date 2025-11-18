import { useState } from "react";
import {
  useDeleteStudent,
  useStudents,
} from "../../../entities/student/model/student.queries";
import { EditStudentForm } from "../../../features/student/edit-student/ui/EditStudentForm";
import type { Student } from "../../../shared/api";

export const StudentList = () => {
  const { data: students = [], isLoading, error } = useStudents();
  const deleteStudent = useDeleteStudent();
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (confirm("정말 삭제하시겠습니까?")) {
      try {
        await deleteStudent.mutateAsync(id);
        alert("학생이 삭제되었습니다!");
      } catch (error) {
        alert("학생 삭제에 실패했습니다.");
      }
    }
  };

  if (isLoading) {
    return <div>로딩 중...</div>;
  }

  if (error) {
    return <div>에러가 발생했습니다: {error.message}</div>;
  }

  if (students.length === 0) {
    return <div>등록된 학생이 없습니다.</div>;
  }

  return (
    <div>
      <h2>학생 목록</h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: "2rem",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f8f9fa" }}>
            <th
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              ID
            </th>
            <th
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              이름
            </th>
            <th
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              나이
            </th>
            <th
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              이메일
            </th>
            <th
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              학번
            </th>
            <th
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              작업
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((student: Student) => (
            <tr key={student.id}>
              {editingId === student.id ? (
                <td
                  colSpan={6}
                  style={{ padding: "1rem", border: "1px solid #ddd" }}
                >
                  <EditStudentForm
                    studentId={student.id!}
                    onSuccess={() => setEditingId(null)}
                  />
                </td>
              ) : (
                <>
                  <td style={{ padding: "0.75rem", border: "1px solid #ddd" }}>
                    {student.id}
                  </td>
                  <td style={{ padding: "0.75rem", border: "1px solid #ddd" }}>
                    {student.name}
                  </td>
                  <td style={{ padding: "0.75rem", border: "1px solid #ddd" }}>
                    {student.age}
                  </td>
                  <td style={{ padding: "0.75rem", border: "1px solid #ddd" }}>
                    {student.email || "-"}
                  </td>
                  <td style={{ padding: "0.75rem", border: "1px solid #ddd" }}>
                    {student.studentNumber || "-"}
                  </td>
                  <td style={{ padding: "0.75rem", border: "1px solid #ddd" }}>
                    <button
                      onClick={() => setEditingId(student.id!)}
                      style={{
                        padding: "0.25rem 0.5rem",
                        marginRight: "0.5rem",
                        backgroundColor: "#ffc107",
                        color: "black",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDelete(student.id!)}
                      disabled={deleteStudent.isPending}
                      style={{
                        padding: "0.25rem 0.5rem",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: deleteStudent.isPending
                          ? "not-allowed"
                          : "pointer",
                      }}
                    >
                      삭제
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
