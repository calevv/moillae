import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import {
  findPrivacyVersion,
  formatPolicyDate,
  getAppliedPeriod,
  getCurrentPrivacy,
  getPastPrivacy,
  getUpcomingPrivacy,
  todayInKorea,
} from "@/data/privacy";
import type {
  PrivacyBlock,
  PrivacyList,
  PrivacyListItem,
  PrivacyTable,
} from "@/types/privacy";

function PrivacyPage() {
  const { version: slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  // 오늘 날짜는 화면을 처음 열 때 한 번만 정해요 (다시 그려질 때마다 바뀌지 않게)
  const [today] = useState(todayInKorea);

  // 다른 버전으로 바꾸면 맨 위로 올리고 제목에 초점을 옮겨요
  // (같은 화면이라 스크롤이 그대로 남아서, 아래 목록을 누르면 바뀐 걸 알아채기 어려워요)
  const titleRef = useRef<HTMLHeadingElement>(null);
  const prevSlug = useRef(slug);
  useEffect(() => {
    if (prevSlug.current === slug) return; // 처음 열 때는 그대로
    prevSlug.current = slug;
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [slug]);

  // 시행일 기준으로 현재 / 시행 예정 / 이전 버전을 나눠요
  const current = getCurrentPrivacy(today);
  const upcoming = getUpcomingPrivacy(today);
  const olderVersions = getPastPrivacy(today);

  // /privacy/v1-0 처럼 지금 버전을 주소로 열면 /privacy로 보내요
  if (slug === current.slug) return <Navigate to="/privacy" replace />;

  const policy = slug ? findPrivacyVersion(slug) : current;
  if (!policy) return <Navigate to="/privacy" replace />;

  const isCurrent = policy === current;
  const isUpcoming = upcoming.includes(policy);
  // 아래 목록: 시행된 버전(현재 + 이전) 중 지금 보고 있는 버전을 뺀 나머지
  const otherVersions = [current, ...olderVersions].filter((v) => v !== policy);

  // 앱 안에서 들어왔으면 이전 화면으로, 주소로 바로 열었거나 새 창이면 첫 화면으로
  function goBack() {
    if (location.key !== "default") navigate(-1);
    else navigate("/");
  }

  // 목차: 주소(뒤로 가기 기록)는 그대로 두고 해당 조항으로 이동 + 초점 옮기기
  function moveToSection(e: MouseEvent<HTMLAnchorElement>, id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[760px] flex-col bg-white px-5 pt-3 pb-16 break-keep text-plum md:px-8 md:pt-6">
      <button
        type="button"
        onClick={goBack}
        aria-label="뒤로 가기"
        className="-ml-2.5 flex size-11 items-center justify-center"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      {/* 제목 */}
      <header className="mt-[22px] flex flex-col gap-2">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-[30px] leading-tight font-extrabold tracking-tight focus:outline-none md:text-[34px]"
        >
          개인정보 처리방침
        </h1>
        <p className="text-[15px] font-medium text-subtext">
          시행일 {formatPolicyDate(policy.effectiveDate)} · 버전{" "}
          {policy.version}
        </p>
      </header>

      {/* 현재 처리방침을 보고 있는데 시행 예정인 개정이 있을 때 (13조: 시행 전 미리 게시) */}
      {isCurrent &&
        upcoming.map((v) => (
          <div
            key={v.slug}
            className="mt-5 rounded-2xl border-[1.5px] border-plum px-4 py-3.5 text-[15px] leading-relaxed"
          >
            <p className="font-bold">처리방침이 바뀔 예정이에요</p>
            <p className="mt-0.5">
              {formatPolicyDate(v.effectiveDate)}부터 버전 {v.version}{" "}
              처리방침이 적용돼요. 그전까지는 지금 보고 있는 처리방침이
              적용돼요.
            </p>
            <Link
              to={`/privacy/${v.slug}`}
              className="mt-1 inline-flex min-h-11 items-center font-bold underline underline-offset-[3px]"
            >
              바뀌는 처리방침 미리 보기
            </Link>
          </div>
        ))}

      {/* 시행 예정 버전을 보고 있을 때 */}
      {isUpcoming && (
        <div className="mt-5 rounded-2xl border-[1.5px] border-plum px-4 py-3.5 text-[15px] leading-relaxed">
          <p className="font-bold">시행 예정인 처리방침이에요</p>
          <p className="mt-0.5">
            {formatPolicyDate(policy.effectiveDate)}부터 적용돼요. 그전까지는
            현재 처리방침(버전 {current.version})이 적용돼요.
          </p>
          <Link
            to="/privacy"
            className="mt-1 inline-flex min-h-11 items-center font-bold underline underline-offset-[3px]"
          >
            현재 처리방침 보기
          </Link>
        </div>
      )}

      {/* 이전 버전을 보고 있을 때 */}
      {!isCurrent && !isUpcoming && (
        <div className="mt-5 rounded-2xl border-[1.5px] border-plum px-4 py-3.5 text-[15px] leading-relaxed">
          <p className="font-bold">이전 버전이에요</p>
          <p className="mt-0.5">
            {getAppliedPeriod(policy, today)} 동안 적용된 처리방침이에요.
          </p>
          <Link
            to="/privacy"
            className="mt-1 inline-flex min-h-11 items-center font-bold underline underline-offset-[3px]"
          >
            현재 처리방침 보기
          </Link>
        </div>
      )}

      <p className="mt-6 text-[15px] leading-relaxed">{policy.intro}</p>

      {/* 목차 */}
      <nav
        aria-labelledby="privacy-toc-title"
        className="mt-6 rounded-2xl border border-line px-5 py-4"
      >
        <h2 id="privacy-toc-title" className="text-[15px] font-bold">
          목차
        </h2>
        <ol className="mt-1 flex flex-col">
          {policy.sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={(e) => moveToSection(e, section.id)}
                className="flex min-h-11 items-center py-1 text-[15px] leading-snug underline-offset-[3px] hover:underline"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* 본문 */}
      <div className="mt-4 flex flex-col">
        {policy.sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className="border-b border-line py-7"
          >
            <h2
              id={section.id}
              tabIndex={-1}
              className="scroll-mt-6 text-lg leading-snug font-bold tracking-tight focus:outline-none md:text-xl"
            >
              {section.title}
            </h2>
            <div className="mt-3 flex flex-col gap-3 text-[15px] leading-relaxed">
              {section.blocks.map((block, i) => (
                <PolicyBlock key={i} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* 다른 버전: 현재 처리방침을 볼 때는 이전 버전만, 다른 버전을 볼 때는 현재 버전도 함께 */}
      <section aria-labelledby="privacy-history-title" className="pt-7">
        <h2
          id="privacy-history-title"
          className="text-lg font-bold tracking-tight md:text-xl"
        >
          {isCurrent ? "이전 처리방침" : "다른 버전"}
        </h2>
        {otherVersions.length === 0 ? (
          <p className="mt-2 text-[15px] text-subtext">
            이전 버전이 없습니다. 현재 {current.version} 버전이 최초 버전입니다.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col">
            {otherVersions.map((v) => (
              <li key={v.slug} className="border-b border-line">
                <Link
                  to={v === current ? "/privacy" : `/privacy/${v.slug}`}
                  className="flex min-h-14 items-center justify-between gap-3 py-2 text-[15px]"
                >
                  <span>
                    버전 {v.version}
                    {v === current && (
                      <span className="ml-2 rounded-full bg-plum px-2 py-0.5 text-xs font-bold text-white">
                        현재
                      </span>
                    )}
                    <span className="ml-2 text-subtext">
                      {getAppliedPeriod(v, today)}
                    </span>
                  </span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-subtext"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function PolicyBlock({ block }: { block: PrivacyBlock }) {
  if (block.type === "paragraph") {
    return (
      <p>
        {block.label && (
          <>
            <strong className="font-bold">{block.label}</strong>:{" "}
          </>
        )}
        {block.text}
      </p>
    );
  }

  if (block.type === "list") return <PolicyList list={block} />;

  return <PolicyTable table={block} />;
}

// 표: 칸이 많은 표(wide)는 표 대신 줄마다 카드로 아래로 쌓아요 (첫 칸이 카드 제목)
// 휴대폰은 한 줄에 하나씩, PC는 카드 안을 두 칸으로 나눠요
function PolicyTable({ table }: { table: PrivacyTable }) {
  if (table.wide) {
    return (
      <ul aria-label={table.caption} className="flex flex-col gap-3">
        {table.rows.map((row, r) => (
          <li
            key={r}
            className="rounded-xl border border-line px-4 py-3.5 md:px-5 md:py-4"
          >
            <h3 className="text-[15px] font-bold">{row[0]}</h3>
            <dl className="mt-2.5 flex flex-col gap-2.5 text-sm leading-normal md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-3">
              {row.slice(1).map((cell, c) => (
                <div key={c} className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-[13px] font-medium text-subtext">
                    {table.head[c + 1]}
                  </dt>
                  <dd className="break-words">{cell}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full border-collapse text-left text-sm leading-normal">
        <caption className="sr-only">{table.caption}</caption>
        <thead>
          <tr>
            {table.head.map((h) => (
              <th
                key={h}
                scope="col"
                className="border-b border-line px-3 py-2.5 font-bold whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className="border-t border-line first:border-t-0">
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`px-3 py-2.5 align-top break-words ${
                    c === 0 ? "font-medium" : ""
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PolicyList({ list }: { list: PrivacyList }) {
  const items = list.items.map((item, i) => (
    <PolicyListRow key={i} item={item} />
  ));
  return list.ordered ? (
    <ol className="flex list-decimal flex-col gap-1.5 pl-5">{items}</ol>
  ) : (
    <ul className="flex list-disc flex-col gap-1.5 pl-5">{items}</ul>
  );
}

function PolicyListRow({ item }: { item: PrivacyListItem }) {
  return (
    <li className="pl-0.5">
      {item.label && <strong className="font-bold">{item.label}</strong>}
      {item.label && item.text && ": "}
      {item.text}
      {item.sublist && (
        <div className="mt-1.5">
          <PolicyList list={item.sublist} />
        </div>
      )}
    </li>
  );
}

export default PrivacyPage;
