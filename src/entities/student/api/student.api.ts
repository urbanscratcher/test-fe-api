import {
  createStudent,
  deleteStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  type Student,
} from "../../../shared/api";
import { apiClient } from "../../../shared/lib/api-client";

export const studentApi = {
  getAll: () =>
    getAllStudents({
      client: apiClient,
    }),

  getById: (id: number) =>
    getStudentById({
      client: apiClient,
      path: { id },
    }),

  create: (student: Omit<Student, "id">) =>
    createStudent({
      client: apiClient,
      body: student,
    }),

  update: (id: number, student: Student) =>
    updateStudent({
      client: apiClient,
      path: { id },
      body: student,
    }),

  delete: (id: number) =>
    deleteStudent({
      client: apiClient,
      path: { id },
    }),
};
