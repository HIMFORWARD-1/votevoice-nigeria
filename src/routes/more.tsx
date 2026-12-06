import { createFileRoute, Link } from "@tanstack/react-router";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

const LINKS = [
  { to: "/judges", label: "For judges" },
  { to: "/ask", label: "Ask VoteVoice" },
  { to: "/rumour", label: "Check a rumour" },
  { to: "/poster", label: "Community poster" },
  { to: "/practice", label: "Practise voting" },
  { to: "/inclusion", label: "Voters who need extra support" },
  { to: "/story", label: "How voting works" },
  { to: "/units", label: "Practice polling-unit lookup" },
  { to: "/channels", label: "Ask by WhatsApp or SMS" },
  { to: "/review", label: "Review queue" },
  { to: "/insights", label: "Insights" },
  { to: "/incidents", label: "Report an incident" },
  { to: "/security", label: "Security and privacy" },
  { to: "/safety", label: "How our AI stays safe" },
  { to: "/privacy", label: "Privacy notice" },
  { to: "/credits", label: "Credits and licences" },
] as const;

export const Route = createFileRoute("/more")({
  head: () => ({ meta: [{ title: "More | VoteVoice Nigeria" }] }),
  component: MorePage,
});

function MorePage() {
  const [prefs] = useA11y();
  return (
    <div className="flex flex-col gap-3">
      <h1 className="font-serif text-3xl">{t(prefs.lang, "moreTitle")}</h1>
      <ul className="card-grid">
        {LINKS.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={`flex min-h-12 items-center rounded-card border px-4 font-semibold ${link.to === "/judges" ? "border-4 border-green bg-card text-lg font-black" : "border-line bg-card"}`}
            >
              {link.to === "/judges" ? `${link.label} · Demo guide` : link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
