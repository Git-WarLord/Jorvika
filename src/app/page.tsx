import React from "react";
import { AmberCoreHero } from "@/components/amber-core/AmberCoreHero";
import { ServicesIndex } from "@/components/home/ServicesIndex";
import { SelectedWork } from "@/components/home/SelectedWork";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ConnectedSystem } from "@/components/home/ConnectedSystem";
import { ClosingCta } from "@/components/home/ClosingCta";

export default function HomePage() {
  return (
    <>
      <AmberCoreHero />
      <ServicesIndex />
      <SelectedWork />
      <ProcessSection />
      <ConnectedSystem />
      <ClosingCta />
    </>
  );
}
