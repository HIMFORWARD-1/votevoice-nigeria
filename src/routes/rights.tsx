import { createFileRoute, Link } from "@tanstack/react-router";
import { FactCards } from "@/components/facts-view";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

export const Route = createFileRoute("/rights")({
  head: () => ({ meta: [{ title: "Know your rights | VoteVoice Nigeria" }] }),
  component: RightsPage,
});

function RightsPage() {
  const [prefs] = useA11y();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{t(prefs.lang, "tileRights")}</h1>
      <FactCards ids={["secret", "force", "assist", "women", "observers", "report"]} />
      <Link to="/inclusion" className="font-semibold text-green">
        {t(prefs.lang, "navSupport")}
      </Link>
    </div>
  );
}
