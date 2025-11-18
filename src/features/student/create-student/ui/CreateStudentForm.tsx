import { useState } from "react";
import { useCreateStudent } from "../../../../entities/student/model/student.queries";
import type { Student } from "../../../../shared/api";

export const CreateStudentForm = () => {
  const [formData, setFormData] = useState<Omit<Student, "id">>({
    name: "",
    age: 0,
    email: "",
    studentNumber: "",
  });

  const createStudent = useCreateStudent();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createStudent.mutateAsync(formData);
      setFormData({
        name: "",
        age: 0,
        email: "",
        studentNumber: "",
      });
      alert("학생이 생성되었습니다!");
    } catch (error) {
      alert("학생 생성에 실패했습니다.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        marginBottom: "2rem",
        padding: "1rem",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>학생 등록</h2>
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
            value={formData.email}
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
            value={formData.studentNumber}
            onChange={(e) =>
              setFormData({ ...formData, studentNumber: e.target.value })
            }
            style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem" }}
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={createStudent.isPending}
        style={{
          padding: "0.5rem 1rem",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: createStudent.isPending ? "not-allowed" : "pointer",
        }}
      >
        {createStudent.isPending ? "등록 중..." : "등록"}
      </button>
    </form>
  );
};
