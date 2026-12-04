import { features } from "./content";
import { FeatureCard } from "./FeatureCard";

export function FeatureGrid() {
  return (
    <div className="relative z-[1] grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4 sm:auto-rows-[auto_auto_minmax(168px,auto)] sm:gap-6">
      {features.map((feature) => (
        <FeatureCard key={feature.title} feature={feature} />
      ))}
    </div>
  );
}
