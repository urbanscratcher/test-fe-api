import { http, HttpResponse } from "msw";
import type { SqlValue } from "sql.js";
import type { Student } from "../../api";
import { initDatabase, resetDatabase, saveDatabase } from "./database";
import { createErrorResponse, generateMockStudent } from "./mock-data";
import { validateId, validateStudent } from "./validators";

/**
 * SQL 결과를 Student 객체로 변환
 */
function rowToStudent(row: SqlValue[]): Student {
  return {
    id: (row[0] as number) || 0,
    name: (row[1] as string) || "",
    age: (row[2] as number) || 0,
    email: (row[3] as string) || undefined,
    studentNumber: (row[4] as string) || undefined,
  };
}

export const handlers = [
  // 모든 학생 조회
  http.get("/api/students", async () => {
    try {
      const db = await initDatabase().catch((error) => {
        console.error("Database initialization failed:", error);
        throw error;
      });

      const result = db.exec(
        "SELECT id, name, age, email, studentNumber FROM students ORDER BY id"
      );

      if (result.length === 0) {
        return HttpResponse.json([], { status: 200 });
      }

      const students = result[0].values.map(rowToStudent);
      return HttpResponse.json(students, { status: 200 });
    } catch (error) {
      console.error("Error fetching students:", error);
      // 에러가 발생해도 빈 배열 반환 (앱이 크래시되지 않도록)
      return HttpResponse.json(
        createErrorResponse(
          500,
          `데이터 조회 중 오류가 발생했습니다: ${
            error instanceof Error ? error.message : String(error)
          }`
        ),
        { status: 500 }
      );
    }
  }),

  // 학생 ID로 조회
  http.get("/api/students/:id", async ({ params }) => {
    const idValidation = validateId(params.id as string);

    if (!idValidation.valid) {
      return HttpResponse.json(
        createErrorResponse(400, idValidation.error || "잘못된 요청"),
        { status: 400 }
      );
    }

    try {
      const db = await initDatabase();
      const stmt = db.prepare(
        "SELECT id, name, age, email, studentNumber FROM students WHERE id = ?"
      );
      stmt.bind([idValidation.value!]);

      if (stmt.step()) {
        const row = stmt.get();
        const student = rowToStudent(row);
        stmt.free();
        return HttpResponse.json(student, { status: 200 });
      }

      stmt.free();
      return HttpResponse.json(
        createErrorResponse(404, "학생을 찾을 수 없습니다"),
        { status: 404 }
      );
    } catch (error) {
      console.error("Error fetching student:", error);
      return HttpResponse.json(
        createErrorResponse(500, "데이터 조회 중 오류가 발생했습니다"),
        { status: 500 }
      );
    }
  }),

  // 학생 생성
  http.post("/api/students", async ({ request }) => {
    try {
      const body = (await request.json()) as Partial<Student>;

      // 요청 본문 검증
      const validation = validateStudent(body);
      if (!validation.valid) {
        return HttpResponse.json(
          createErrorResponse(400, "잘못된 요청", validation.errors),
          { status: 400 }
        );
      }

      const db = await initDatabase();

      // 이메일 중복 체크
      if (body.email) {
        const emailCheck = db.prepare(
          "SELECT id FROM students WHERE email = ?"
        );
        emailCheck.bind([body.email]);
        if (emailCheck.step()) {
          emailCheck.free();
          return HttpResponse.json(
            createErrorResponse(
              400,
              `이미 존재하는 이메일입니다: ${body.email}`
            ),
            { status: 400 }
          );
        }
        emailCheck.free();
      }

      // 학번 중복 체크
      if (body.studentNumber) {
        const studentNumberCheck = db.prepare(
          "SELECT id FROM students WHERE studentNumber = ?"
        );
        studentNumberCheck.bind([body.studentNumber]);
        if (studentNumberCheck.step()) {
          studentNumberCheck.free();
          return HttpResponse.json(
            createErrorResponse(
              400,
              `이미 존재하는 학번입니다: ${body.studentNumber}`
            ),
            { status: 400 }
          );
        }
        studentNumberCheck.free();
      }

      // 새 학생 생성
      const stmt = db.prepare(
        "INSERT INTO students (name, age, email, studentNumber) VALUES (?, ?, ?, ?)"
      );
      stmt.run([
        body.name!,
        body.age!,
        body.email || null,
        body.studentNumber || null,
      ]);
      stmt.free();

      // 생성된 학생 조회
      const lastId = db.exec("SELECT last_insert_rowid()")[0]
        .values[0][0] as number;
      const selectStmt = db.prepare(
        "SELECT id, name, age, email, studentNumber FROM students WHERE id = ?"
      );
      selectStmt.bind([lastId]);
      selectStmt.step();
      const row = selectStmt.get();
      const newStudent = rowToStudent(row);
      selectStmt.free();

      // 데이터베이스 저장
      await saveDatabase();

      return HttpResponse.json(newStudent, { status: 201 });
    } catch (error: unknown) {
      // SQLite UNIQUE 제약 조건 위반 처리
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("UNIQUE constraint")) {
        if (errorMessage.includes("email")) {
          return HttpResponse.json(
            createErrorResponse(400, `이미 존재하는 이메일입니다`),
            { status: 400 }
          );
        }
        if (errorMessage.includes("studentNumber")) {
          return HttpResponse.json(
            createErrorResponse(400, `이미 존재하는 학번입니다`),
            { status: 400 }
          );
        }
      }

      console.error("Error creating student:", error);
      return HttpResponse.json(
        createErrorResponse(400, "요청 본문을 파싱할 수 없습니다"),
        { status: 400 }
      );
    }
  }),

  // 학생 수정
  http.put("/api/students/:id", async ({ params, request }) => {
    const idValidation = validateId(params.id as string);

    if (!idValidation.valid) {
      return HttpResponse.json(
        createErrorResponse(400, idValidation.error || "잘못된 요청"),
        { status: 400 }
      );
    }

    const id = idValidation.value!;

    try {
      const db = await initDatabase();

      // 기존 학생 조회
      const selectStmt = db.prepare(
        "SELECT id, name, age, email, studentNumber FROM students WHERE id = ?"
      );
      selectStmt.bind([id]);

      if (!selectStmt.step()) {
        selectStmt.free();
        return HttpResponse.json(
          createErrorResponse(404, "학생을 찾을 수 없습니다"),
          { status: 404 }
        );
      }

      const existingRow = selectStmt.get();
      const existingStudent = rowToStudent(existingRow);
      selectStmt.free();

      const body = (await request.json()) as Partial<Student>;

      // 요청 본문 검증 (부분 업데이트 허용)
      const updateData: Student = {
        ...existingStudent,
        ...body,
        id, // ID는 변경 불가
      };
      const validation = validateStudent(updateData);

      if (!validation.valid) {
        return HttpResponse.json(
          createErrorResponse(400, "잘못된 요청", validation.errors),
          { status: 400 }
        );
      }

      // 이메일 중복 체크 (다른 학생의 이메일인지)
      if (body.email && body.email !== existingStudent.email) {
        const emailCheck = db.prepare(
          "SELECT id FROM students WHERE email = ? AND id != ?"
        );
        emailCheck.bind([body.email, id]);
        if (emailCheck.step()) {
          emailCheck.free();
          return HttpResponse.json(
            createErrorResponse(
              400,
              `이미 존재하는 이메일입니다: ${body.email}`
            ),
            { status: 400 }
          );
        }
        emailCheck.free();
      }

      // 학번 중복 체크 (다른 학생의 학번인지)
      if (
        body.studentNumber &&
        body.studentNumber !== existingStudent.studentNumber
      ) {
        const studentNumberCheck = db.prepare(
          "SELECT id FROM students WHERE studentNumber = ? AND id != ?"
        );
        studentNumberCheck.bind([body.studentNumber, id]);
        if (studentNumberCheck.step()) {
          studentNumberCheck.free();
          return HttpResponse.json(
            createErrorResponse(
              400,
              `이미 존재하는 학번입니다: ${body.studentNumber}`
            ),
            { status: 400 }
          );
        }
        studentNumberCheck.free();
      }

      // 학생 정보 업데이트
      const updateStmt = db.prepare(
        "UPDATE students SET name = ?, age = ?, email = ?, studentNumber = ? WHERE id = ?"
      );
      updateStmt.run([
        updateData.name,
        updateData.age,
        updateData.email || null,
        updateData.studentNumber || null,
        id,
      ]);
      updateStmt.free();

      // 업데이트된 학생 조회
      const updatedSelectStmt = db.prepare(
        "SELECT id, name, age, email, studentNumber FROM students WHERE id = ?"
      );
      updatedSelectStmt.bind([id]);
      updatedSelectStmt.step();
      const updatedRow = updatedSelectStmt.get();
      const updatedStudent = rowToStudent(updatedRow);
      updatedSelectStmt.free();

      // 데이터베이스 저장
      await saveDatabase();

      return HttpResponse.json(updatedStudent, { status: 200 });
    } catch (error: unknown) {
      // SQLite UNIQUE 제약 조건 위반 처리
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("UNIQUE constraint")) {
        if (errorMessage.includes("email")) {
          return HttpResponse.json(
            createErrorResponse(400, `이미 존재하는 이메일입니다`),
            { status: 400 }
          );
        }
        if (errorMessage.includes("studentNumber")) {
          return HttpResponse.json(
            createErrorResponse(400, `이미 존재하는 학번입니다`),
            { status: 400 }
          );
        }
      }

      console.error("Error updating student:", error);
      return HttpResponse.json(
        createErrorResponse(400, "요청 본문을 파싱할 수 없습니다"),
        { status: 400 }
      );
    }
  }),

  // 학생 삭제
  http.delete("/api/students/:id", async ({ params }) => {
    const idValidation = validateId(params.id as string);

    if (!idValidation.valid) {
      return HttpResponse.json(
        createErrorResponse(400, idValidation.error || "잘못된 요청"),
        { status: 400 }
      );
    }

    const id = idValidation.value!;

    try {
      const db = await initDatabase();

      // 학생 존재 확인
      const checkStmt = db.prepare("SELECT id FROM students WHERE id = ?");
      checkStmt.bind([id]);

      if (!checkStmt.step()) {
        checkStmt.free();
        return HttpResponse.json(
          createErrorResponse(404, "학생을 찾을 수 없습니다"),
          { status: 404 }
        );
      }
      checkStmt.free();

      // 학생 삭제
      const deleteStmt = db.prepare("DELETE FROM students WHERE id = ?");
      deleteStmt.run([id]);
      deleteStmt.free();

      // 데이터베이스 저장
      await saveDatabase();

      return new HttpResponse(null, { status: 204 });
    } catch (error) {
      console.error("Error deleting student:", error);
      return HttpResponse.json(
        createErrorResponse(500, "데이터 삭제 중 오류가 발생했습니다"),
        { status: 500 }
      );
    }
  }),

  // 개발용: Mock 데이터 리셋
  http.post("/api/students/reset", async () => {
    try {
      await resetDatabase();
      const db = await initDatabase();
      const result = db.exec("SELECT COUNT(*) as count FROM students");
      const count = result[0]?.values[0]?.[0] || 0;

      return HttpResponse.json(
        { message: "Mock 데이터가 리셋되었습니다", count },
        { status: 200 }
      );
    } catch (error) {
      console.error("Error resetting database:", error);
      return HttpResponse.json(
        createErrorResponse(500, "데이터 리셋 중 오류가 발생했습니다"),
        { status: 500 }
      );
    }
  }),

  // 개발용: 랜덤 Mock 데이터 생성
  http.post("/api/students/generate", async ({ request }) => {
    try {
      const url = new URL(request.url);
      const count = Number(url.searchParams.get("count") || "1");
      const generateCount = Math.min(count, 10);

      const db = await initDatabase();
      const stmt = db.prepare(
        "INSERT INTO students (name, age, email, studentNumber) VALUES (?, ?, ?, ?)"
      );

      const generated: Student[] = [];

      for (let i = 0; i < generateCount; i++) {
        const mockStudent = generateMockStudent();
        stmt.run([
          mockStudent.name,
          mockStudent.age,
          mockStudent.email || null,
          mockStudent.studentNumber || null,
        ]);

        // 생성된 학생 조회
        const lastId = db.exec("SELECT last_insert_rowid()")[0]
          .values[0][0] as number;
        const selectStmt = db.prepare(
          "SELECT id, name, age, email, studentNumber FROM students WHERE id = ?"
        );
        selectStmt.bind([lastId]);
        selectStmt.step();
        const row = selectStmt.get();
        const student = rowToStudent(row);
        selectStmt.free();
        generated.push(student);
      }

      stmt.free();

      // 데이터베이스 저장
      await saveDatabase();

      return HttpResponse.json(
        {
          message: `${generated.length}개의 Mock 데이터가 생성되었습니다`,
          data: generated,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error("Error generating mock data:", error);
      return HttpResponse.json(
        createErrorResponse(500, "Mock 데이터 생성 중 오류가 발생했습니다"),
        { status: 500 }
      );
    }
  }),
];
