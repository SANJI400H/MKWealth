import type { Metadata } from "next";
import GuideGate from "./GuideGate";
import { guideLeadFromCookies } from "@/lib/guide-session";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Private Investor Guide | Morgan Kaiser",
  description: "Morgan Kaiser's private investor guide. The series unlocks after your details are saved.",
  path: "/guide",
  noIndex: true,
});

type Props = { searchParams: Promise<{ error?: string; unlocked?: string }> };

export default async function GuidePage(props: Props) {
  const searchParams = await props.searchParams;
  const unlocked = (await guideLeadFromCookies()) !== null;

  return (
    <main>
      <GuideGate
        initialUnlocked={unlocked}
        error={searchParams.error}
        justUnlocked={searchParams.unlocked === "1"}
      />
    </main>
  );
}
