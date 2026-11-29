import { CTASection } from "../components/CTASection";
import { MoodFinder } from "../components/MoodFinder";
import { usePageMeta } from "../utils/usePageMeta";

export function Moods() {
  usePageMeta("Shop by Mood | Fragrances by D'Ruaa", "Choose a mood and discover the D'Ruaa fragrances that match it.");
  return (
    <main id="main-content" tabIndex={-1}>
      <MoodFinder />
      <CTASection />
    </main>
  );
}
