import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Student } from "../../../shared/api";
import { studentApi } from "../api/student.api";

export const studentKeys = {
  all: ["students"] as const,
  lists: () => [...studentKeys.all, "list"] as const,
  list: (filters: string) => [...studentKeys.lists(), { filters }] as const,
  details: () => [...studentKeys.all, "detail"] as const,
  detail: (id: number) => [...studentKeys.details(), id] as const,
};

export const useStudents = () => {
  return useQuery({
    queryKey: studentKeys.lists(),
    queryFn: async () => {
      const response = await studentApi.getAll();
      if (response.data) {
        return Array.isArray(response.data) ? response.data : [response.data];
      }
      return [];
    },
  });
};

export const useStudent = (id: number) => {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn: async () => {
      const response = await studentApi.getById(id);
      if (response.data) {
        return response.data;
      }
      throw new Error("학생을 찾을 수 없습니다");
    },
    enabled: !!id,
  });
};

export const useCreateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (student: Omit<Student, "id">) => studentApi.create(student),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
    },
  });
};

export const useUpdateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, student }: { id: number; student: Student }) =>
      studentApi.update(id, student),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: studentKeys.detail(variables.id),
      });
    },
  });
};

export const useDeleteStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => studentApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
    },
  });
};
