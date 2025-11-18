import type { Database, SqlJsStatic } from "sql.js";
import initSqlJs from "sql.js";

let db: Database | null = null;
let SQL: SqlJsStatic | null = null;

const DB_NAME = "student-mock-db";
const DB_VERSION = 1;

/**
 * IndexedDB에서 데이터베이스 로드
 */
async function loadDatabaseFromIndexedDB(): Promise<Uint8Array | null> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("database")) {
        db.createObjectStore("database");
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(["database"], "readonly");
      const store = transaction.objectStore("database");
      const getRequest = store.get("data");

      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        resolve(getRequest.result || null);
      };
    };
  });
}

/**
 * IndexedDB에 데이터베이스 저장
 */
async function saveDatabaseToIndexedDB(data: Uint8Array): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("database")) {
        db.createObjectStore("database");
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(["database"], "readwrite");
      const store = transaction.objectStore("database");
      const putRequest = store.put(data, "data");

      putRequest.onerror = () => reject(putRequest.error);
      putRequest.onsuccess = () => {
        console.log("Database saved to IndexedDB");
        resolve();
      };
    };
  });
}

/**
 * 초기 데이터 삽입
 */
function insertInitialData(db: Database) {
  const initialData = [
    {
      name: "홍길동",
      age: 20,
      email: "hong@example.com",
      studentNumber: "2024001",
    },
    {
      name: "김철수",
      age: 21,
      email: "kim@example.com",
      studentNumber: "2024002",
    },
    {
      name: "이영희",
      age: 19,
      email: "lee@example.com",
      studentNumber: "2024003",
    },
    {
      name: "박민수",
      age: 22,
      email: "park@test.com",
      studentNumber: "2023001",
    },
    {
      name: "정수진",
      age: 20,
      email: "jung@university.ac.kr",
      studentNumber: "2024004",
    },
  ];

  const stmt = db.prepare(
    "INSERT INTO students (name, age, email, studentNumber) VALUES (?, ?, ?, ?)"
  );

  initialData.forEach((student) => {
    stmt.run([student.name, student.age, student.email, student.studentNumber]);
  });

  stmt.free();
}

// 데이터베이스 초기화 Promise (한 번만 실행)
let initPromise: Promise<Database> | null = null;

/**
 * 데이터베이스 초기화
 */
export async function initDatabase(): Promise<Database> {
  if (db) {
    return db;
  }

  // 이미 초기화 중이면 기다림
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      // sql.js 초기화
      if (!SQL) {
        console.log("Initializing sql.js...");
        SQL = await initSqlJs({
          locateFile: (file) => `https://sql.js.org/dist/${file}`,
        });
        console.log("sql.js initialized");
      }

      // IndexedDB에서 기존 DB 로드 시도
      try {
        const savedDb = await loadDatabaseFromIndexedDB();

        if (savedDb && savedDb.length > 0) {
          console.log("Loading database from IndexedDB");
          db = new SQL!.Database(savedDb);
          console.log("Database loaded from IndexedDB");
        } else {
          console.log("Creating new database");
          // 새 데이터베이스 생성
          db = new SQL!.Database();

          // 테이블 생성
          db.run(`
            CREATE TABLE IF NOT EXISTS students (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              age INTEGER NOT NULL,
              email TEXT,
              studentNumber TEXT,
              UNIQUE(email),
              UNIQUE(studentNumber)
            )
          `);

          // 초기 데이터 삽입
          insertInitialData(db);

          // IndexedDB에 저장
          const data = db.export();
          await saveDatabaseToIndexedDB(data);
          console.log("Initial database saved to IndexedDB");
        }
      } catch (error) {
        console.error("Error loading database from IndexedDB:", error);
        // 에러 발생 시 새로 생성
        db = new SQL!.Database();
        db.run(`
          CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            email TEXT,
            studentNumber TEXT,
            UNIQUE(email),
            UNIQUE(studentNumber)
          )
        `);
        insertInitialData(db);
        try {
          const data = db.export();
          await saveDatabaseToIndexedDB(data);
        } catch (saveError) {
          console.error("Error saving database to IndexedDB:", saveError);
          // IndexedDB 저장 실패해도 계속 진행
        }
      }

      return db;
    } catch (error) {
      console.error("Critical error initializing database:", error);
      initPromise = null; // 재시도 가능하도록
      throw error;
    }
  })();

  return initPromise;
}

/**
 * 데이터베이스 저장 (변경사항 반영)
 */
export async function saveDatabase(): Promise<void> {
  if (!db) {
    return;
  }

  const data = db.export();
  await saveDatabaseToIndexedDB(data);
}

/**
 * 데이터베이스 리셋
 */
export async function resetDatabase(): Promise<void> {
  if (db) {
    db.close();
    db = null;
  }

  // IndexedDB 삭제
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      // 새로 초기화
      initDatabase()
        .then(() => resolve())
        .catch(reject);
    };
  });
}

/**
 * 데이터베이스 인스턴스 가져오기
 */
export function getDatabase(): Database {
  if (!db) {
    throw new Error("Database not initialized. Call initDatabase() first.");
  }
  return db;
}
