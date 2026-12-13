import {
  SiMongodb,
  SiGoogle,
  SiMeta,
  SiHackerrank,
  SiCodesignal,
} from "react-icons/si";
import { FiBookOpen, FiAward, FiCode } from "react-icons/fi";
const paths = [
  "M6 6 1 12l5 6M18 6l5 6-5 6M15 3l-6 18",
  "M3 4h18v16H3zM3 9h18M7 6.5h.1M11 6.5h.1",
  "M6 2h12v20H6zM10 18h4",
  "M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0",
  "M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-1 9Z",
  "M21 5l-4 4-3-3 4-4a6 6 0 0 0-8 8L2 18l4 4 8-8a6 6 0 0 0 7-9Z",
  "M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6",
];
export function KeyIcon({ title, award }: { title: string; award: boolean }) {
  if (award) {
    if (/oracle/i.test(title))
      return (
        <svg viewBox="0 0 32 32">
          <rect
            x="2"
            y="8"
            width="28"
            height="16"
            rx="8"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
        </svg>
      );
    const Icon = /utar|dean/i.test(title)
      ? FiBookOpen
      : /google/i.test(title)
        ? SiGoogle
        : /mongo/i.test(title)
          ? SiMongodb
          : /codesignal/i.test(title)
            ? SiCodesignal
            : /hackerrank/i.test(title)
              ? SiHackerrank
              : /meta/i.test(title)
                ? SiMeta
                : FiAward;
    return <Icon />;
  }
  const i = [
    /language/i,
    /frontend/i,
    /mobile/i,
    /backend|database/i,
    /cloud|devops/i,
    /^engineering/i,
    /^ai/i,
  ].findIndex((re) => re.test(title));
  return i === -1 ? (
    <FiCode />
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={paths[i]}
        stroke="currentColor"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}
