/**
 * OpenAPI 스펙 기반 요청 검증 유틸리티
 */

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Student 스키마 검증
 * OpenAPI 스펙에 따른 검증 규칙:
 * - required: name, age
 * - email: 이메일 형식 검증 (있는 경우)
 */
export function validateStudent(data: any): {
  valid: boolean;
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [];

  // Required 필드 검증
  if (!data.name || typeof data.name !== "string" || data.name.trim() === "") {
    errors.push({
      field: "name",
      message: "이름은 필수입니다",
    });
  }

  if (data.age === undefined || data.age === null) {
    errors.push({
      field: "age",
      message: "나이는 필수입니다",
    });
  } else if (typeof data.age !== "number" || data.age < 0) {
    errors.push({
      field: "age",
      message: "나이는 0 이상의 숫자여야 합니다",
    });
  }

  // 이메일 형식 검증 (있는 경우)
  if (data.email !== undefined && data.email !== null) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof data.email !== "string" || !emailRegex.test(data.email)) {
      errors.push({
        field: "email",
        message: "유효한 이메일 형식이 아닙니다",
      });
    }
  }

  // studentNumber 검증 (있는 경우)
  if (data.studentNumber !== undefined && data.studentNumber !== null) {
    if (typeof data.studentNumber !== "string") {
      errors.push({
        field: "studentNumber",
        message: "학번은 문자열이어야 합니다",
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * ID 파라미터 검증
 */
export function validateId(id: string | undefined): {
  valid: boolean;
  value?: number;
  error?: string;
} {
  if (!id) {
    return {
      valid: false,
      error: "ID가 필요합니다",
    };
  }

  const numId = Number(id);
  if (isNaN(numId) || numId <= 0 || !Number.isInteger(numId)) {
    return {
      valid: false,
      error: "유효한 ID가 아닙니다",
    };
  }

  return {
    valid: true,
    value: numId,
  };
}
