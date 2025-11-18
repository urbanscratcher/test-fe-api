/**
 * OpenAPI 스펙 기반 Mock 데이터 생성기
 */

import type { Student } from "../../api";

/**
 * 현실적인 Mock 학생 데이터 생성
 */
export function generateMockStudent(overrides?: Partial<Student>): Student {
  const names = [
    "홍길동",
    "김철수",
    "이영희",
    "박민수",
    "정수진",
    "최영호",
    "한지은",
    "윤서연",
  ];
  const domains = ["example.com", "test.com", "university.ac.kr"];

  const randomName = names[Math.floor(Math.random() * names.length)];
  const randomDomain = domains[Math.floor(Math.random() * domains.length)];
  const randomAge = Math.floor(Math.random() * 10) + 18; // 18-27세
  const randomYear = 2020 + Math.floor(Math.random() * 5); // 2020-2024
  const randomNumber = String(Math.floor(Math.random() * 9000) + 1000); // 1000-9999

  return {
    id: Math.floor(Math.random() * 1000000),
    name: randomName,
    age: randomAge,
    email: `${randomName.toLowerCase().replace(/\s/g, "")}@${randomDomain}`,
    studentNumber: `${randomYear}${randomNumber}`,
    ...overrides,
  };
}

/**
 * 초기 Mock 데이터 생성
 */
export function generateInitialMockStudents(): Student[] {
  return [
    {
      id: 1,
      name: "홍길동",
      age: 20,
      email: "hong@example.com",
      studentNumber: "2024001",
    },
    {
      id: 2,
      name: "김철수",
      age: 21,
      email: "kim@example.com",
      studentNumber: "2024002",
    },
    {
      id: 3,
      name: "이영희",
      age: 19,
      email: "lee@example.com",
      studentNumber: "2024003",
    },
    {
      id: 4,
      name: "박민수",
      age: 22,
      email: "park@test.com",
      studentNumber: "2023001",
    },
    {
      id: 5,
      name: "정수진",
      age: 20,
      email: "jung@university.ac.kr",
      studentNumber: "2024004",
    },
  ];
}

/**
 * 에러 응답 생성기
 */
export function createErrorResponse(
  _status: number,
  message: string,
  errors?: Array<{ field: string; message: string }>
) {
  return {
    message,
    ...(errors && errors.length > 0 && { errors }),
    timestamp: new Date().toISOString(),
  };
}
