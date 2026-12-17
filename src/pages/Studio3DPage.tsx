import React from 'react';
import { ThreeArchitectureShowcase } from '../components/ThreeArchitectureShowcase';
import { SectorCategory } from '../data/company';
import { ArchitecturePresetId } from '../three/architecturalModels';

interface Studio3DPageProps {
  initialPreset?: ArchitecturePresetId;
  onOpenDocket: (prefill?: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
  }) => void;
}

export const Studio3DPage: React.FC<Studio3DPageProps> = ({
  initialPreset = 'apartments',
  onOpenDocket,
}) => {
  return (
    <section aria-label="Interactive 3D Architectural Masterplan Studio">
      <ThreeArchitectureShowcase
        initialPreset={initialPreset}
        onBookSiteVisit={(prefill) => onOpenDocket(prefill)}
      />
    </section>
  );
};
