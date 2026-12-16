// 여러 Edge Function이 같이 쓰는 코드. 밑줄(_)로 시작하는 폴더는 함수로 배포되지 않아요

// 관리자 키 (새 키 방식이 있으면 그걸, 없으면 예전 service_role 키)
export function getSecretKey(): string | undefined {
  const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (keys) {
    try {
      const key = JSON.parse(keys).default;
      if (key) return key;
    } catch {
      // 모양이 이상하면 아래 예전 키로
    }
  }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
}
