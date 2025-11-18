import { useEffect, useState } from "react";
import {
  useStudent,
  useUpdateStudent,
} from "../../../../entities/student/model/student.queries";
import type { Student } from "../../../../shared/api";

interface EditStudentFormProps {
  studentId: number;
  onSuccess?: () => void;
}

export const EditStudentForm = ({
  studentId,
  onSuccess,
}: EditStudentFormProps) => {
  const { data: student, isLoading } = useStudent(studentId);
  const updateStudent = useUpdateStudent();
  const [formData, setFormData] = useState<Student | null>(null);

  useEffect(() => {
    if (student) {
      setFormData(student);
    }
  }, [student]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    try {
      await updateStudent.mutateAsync({ id: studentId, student: formData });
      alert("학생 정보가 수정되었습니다!");
      onSuccess?.();
    } catch (error) {
      alert("학생 정보 수정에 실패했습니다.");
    }
  };

  if (isLoading) {
    return <div>로딩 중...</div>;
  }

  if (!formData) {
    return <div>학생 정보를 불러올 수 없습니다.</div>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ padding: "1rem", border: "1px solid #ddd", borderRadius: "8px" }}
    >
      <h2>학생 정보 수정</h2>
      <div style={{ marginBottom: "1rem" }}>
        <label>
          이름 *
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem" }}
          />
        </label>
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label>
          나이 *
          <input
            type="number"
            value={formData.age}
            onChange={(e) =>
              setFormData({ ...formData, age: Number(e.target.value) })
            }
            required
            min="1"
            style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem" }}
          />
        </label>
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label>
          이메일
          <input
            type="email"
            value={formData.email || ""}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem" }}
          />
        </label>
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label>
          학번
          <input
            type="text"
            value={formData.studentNumber || ""}
            onChange={(e) =>
              setFormData({ ...formData, studentNumber: e.target.value })
            }
            style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem" }}
          />
        </label>
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          type="submit"
          disabled={updateStudent.isPending}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: updateStudent.isPending ? "not-allowed" : "pointer",
          }}
        >
          {updateStudent.isPending ? "수정 중..." : "수정"}
        </button>
        <button
          type="button"
          onClick={onSuccess}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          취소
        </button>
      </div>
    </form>
  );
};
