import { createClient, createConfig } from "../api/client";

// API 클라이언트 설정
// 개발 환경에서는 MSW가 요청을 가로채므로 baseUrl은 의미가 없지만,
// 프로덕션에서는 실제 백엔드 URL을 사용합니다.
const getBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // 기본값: 백엔드 서버 URL
  return import.meta.env.DEV
    ? "http://localhost:5173"
    : "http://localhost:8080";
};

const apiClient = createClient(
  createConfig({
    baseUrl: getBaseUrl(),
  })
);

export { apiClient };
