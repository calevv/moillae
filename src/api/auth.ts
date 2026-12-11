import type { EmailOtpType, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types/auth";
import type { TableRow } from "@/types/dbHelpers";

// 프로필에서 쓰는 칸만. select하는 곳들이 같은 칸을 쓰게 한 곳에 모아 둬요
const PROFILE_COLUMNS = "id, display_name, avatar_url";
type ProfileRow = Pick<
  TableRow<"profiles">,
  "id" | "display_name" | "avatar_url"
>;

const toProfile = (row: ProfileRow): Profile => ({
  id: row.id,
  displayName: row.display_name,
  avatarUrl: row.avatar_url,
});

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? toProfile(data) : null;
}

type UserMeta = {
  display_name?: string; // 모일래 이메일 가입 폼에서 넣는 이름
  full_name?: string; // 구글이 주는 이름
  avatar_url?: string; // 구글 프로필 사진 주소
};

const MAX_NAME = 20;

// 모일래 프로필이 있으면 "가입을 마친 사람"이에요.
// 프로필 만들기: 로그인 이벤트가 겹쳐 동시에 불려도 한 번만 만들어지게, 이미 있으면 그냥 넘어가요
async function insertProfile(user: User, displayName: string) {
  const meta = user.user_metadata as UserMeta;
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      display_name: displayName.slice(0, MAX_NAME),
      avatar_url: meta.avatar_url ?? null,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) throw error;

  const created = await fetchProfile(user.id);
  if (!created) throw new Error("profile_not_created");
  return created;
}

// 로그인한 사람의 모일래 프로필 가져오기
// - 있으면: 그대로
// - 없고, 모일래 이메일 가입 폼으로 가입한 사람이면(display_name이 있음): 폼에서 이름과 만 14세를 이미 받았으니 바로 만들어요
// - 없고, 그 밖의 경우(구글로 처음 온 사람, 같은 로그인을 쓰는 다른 앱 가입자): null → 가입 마무리 화면에서 이름과 만 14세를 확인해요
// 주의: 같은 로그인을 쓰는 두 번째 앱이 display_name을 쓰게 되면 이 구분을 모일래 전용 값으로 바꿔야 해요
export async function loadProfileForUser(user: User): Promise<Profile | null> {
  const existing = await fetchProfile(user.id);
  if (existing) return existing;

  const meta = user.user_metadata as UserMeta;
  if (meta.display_name) return insertProfile(user, meta.display_name);

  return null;
}

// 가입 마무리 화면에 미리 채워 둘 이름 (구글 이름 → 이메일 앞부분)
export function suggestedNameFor(user: User): string {
  const meta = user.user_metadata as UserMeta;
  const fallback = user.email?.split("@")[0] ?? "";
  return (meta.full_name ?? fallback).slice(0, MAX_NAME);
}

// 가입 마무리 화면에서 확인을 마치면 프로필을 만들어요 (= 가입 완료)
export async function createMyProfile(displayName: string): Promise<Profile> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("not_authenticated");
  return insertProfile(data.user, displayName);
}

export async function signInWithEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

// 에러를 화면에서 구분해야 할 때 쓰는 코드 (예: "email_not_confirmed")
export function authErrorCode(error: unknown): string | undefined {
  return (error as { code?: string } | null)?.code;
}

// 가입 메일의 링크는 /auth/confirm으로 오고, 확인이 끝나면 next로 이동해요
// next는 메일 템플릿의 {{ .RedirectTo }}로 들어가요 (Redirect URLs 허용 목록 안의 주소만)
function emailRedirectTo(next: string) {
  return `${window.location.origin}${next}`;
}

// 가입. 메일 인증이 켜져 있으면 세션 없이 끝나서 needsEmailConfirm이 true예요
export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
  next = "/home",
): Promise<{ needsEmailConfirm: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: name },
      emailRedirectTo: emailRedirectTo(next),
    },
  });
  if (error) throw error;

  // 메일 인증이 켜져 있을 때 이미 가입된 이메일이면, Supabase는 에러 대신 로그인 수단(identities)이 빈 사용자를 돌려줘요
  // 메일 인증이 꺼져 있던 때와 같은 문구를 보여 주려고 같은 에러 코드로 바꿔요
  if (data.user && data.user.identities?.length === 0) {
    throw Object.assign(new Error("user_already_exists"), {
      code: "user_already_exists",
    });
  }

  return { needsEmailConfirm: data.session === null };
}

// 가입 확인 메일 다시 보내기
export async function resendSignUpEmail(email: string, next = "/home") {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: emailRedirectTo(next) },
  });
  if (error) throw error;
}

export async function signOutFromSupabase() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Supabase 에러 코드를 화면 문구로
export function authErrorMessage(error: unknown): string {
  const code = authErrorCode(error);
  switch (code) {
    case "invalid_credentials":
      return "이메일 또는 비밀번호가 틀렸어요. 간편 로그인으로 가입했다면 가입할 때 쓴 방법으로 로그인해 주세요.";
    case "user_already_exists":
    case "email_exists":
      return "이미 가입된 이메일이에요. 간편 로그인으로 가입했다면 가입할 때 쓴 방법으로 로그인해 주세요.";
    case "weak_password":
      return "비밀번호가 너무 짧거나 쉬워요.";
    case "email_address_invalid":
      return "이메일 형식을 확인해 주세요.";
    case "same_password":
      return "지금 쓰는 비밀번호와 다른 비밀번호를 입력해 주세요.";
    case "otp_expired":
      return "링크가 만료됐거나 이미 사용됐어요."; // 다음에 할 일은 /auth/confirm 화면이 메일 종류별로 안내해요
    case "email_not_confirmed":
      return "아직 메일 인증이 끝나지 않았어요. 가입할 때 받은 메일의 링크를 눌러 주세요.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "요청이 너무 잦아요. 1분쯤 뒤에 다시 시도해 주세요.";
    default:
      console.error(error); // 처음 보는 에러는 콘솔에서 code 확인
      return "잠시 후 다시 시도해 주세요.";
  }
}

// 내 이름 바꾸기 (RLS: 본인 프로필만 수정 가능)
export async function updateDisplayName(
  userId: string,
  name: string,
): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: name })
    .eq("id", userId)
    .select(PROFILE_COLUMNS)
    .single();
  if (error) throw error;
  return toProfile(data);
}

// 탈퇴 직후처럼 서버에 알릴 필요가 없을 때: 이 기기의 로그인 정보만 지워요
export async function clearLocalSession() {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
}

// 구글 로그인 시작. 구글 → Supabase를 거쳐 next 주소로 돌아와요 (이 함수 실행 후 페이지가 이동해요)
export async function signInWithGoogle(next: string) {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}${next}`,
      queryParams: { prompt: "select_account" }, // 매번 구글 계정 고르는 화면을 보여 줘요
    },
  });
  if (error) throw error;
}

// 비밀번호 재설정 메일 보내기
// 가입하지 않은 이메일이어도 Supabase는 에러를 내지 않아요 (가입 여부를 알려 주지 않게)
export async function sendPasswordResetEmail(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

// 메일 링크 확인 (/auth/confirm). 성공하면 로그인 상태가 돼요
// token_hash 방식이라 메일을 요청한 브라우저가 아니어도 확인돼요
export async function verifyEmailLink(tokenHash: string, type: EmailOtpType) {
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });
  if (error) throw error;
}

// 새 비밀번호 저장 → 다른 기기 로그아웃 (이 기기는 로그인 유지)
export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;

  // 비밀번호는 이미 바뀌었으니, 다른 기기 로그아웃이 실패해도 저장은 성공으로 봐요
  const { error: signOutError } = await supabase.auth.signOut({
    scope: "others",
  });
  if (signOutError) console.error("다른 기기 로그아웃 실패", signOutError);
}
