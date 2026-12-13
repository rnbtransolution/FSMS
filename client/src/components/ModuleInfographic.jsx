import React from 'react';
import {
  AllergenServiceInfographic,
  AttireAnatomyInfographic,
  ContaminationScenarioInfographic,
  CuttingBoardsInfographic,
  HandwashingInfographic,
  HazardsMatrixInfographic,
  HygieneScenarioDrill,
  IllnessTriageInfographic,
} from './ModuleInfographicsPart1.jsx';
import {
  ChemicalPpmInfographic,
  ChillerStackingInfographic,
  IpmBarriersInfographic,
  SanitationScenarioInfographic,
  SinkThreeCompartmentInfographic,
  TempScenarioInfographic,
  ThermometerInfographic,
  ThawingCoolingInfographic,
} from './ModuleInfographicsPart2.jsx';
import {
  DateLabelInfographic,
  InHouseLabelInfographic,
  OpenedPackInfographic,
  ShelfLifeDrill,
} from './ModuleInfographicsPart3.jsx';

const VISUAL_MAP = {
  'handwashing-7-steps': HandwashingInfographic,
  'attire-anatomy': AttireAnatomyInfographic,
  'illness-triage': IllnessTriageInfographic,
  'hygiene-scenario': HygieneScenarioDrill,
  'hazards-4-matrix': HazardsMatrixInfographic,
  'cutting-boards-6-color': CuttingBoardsInfographic,
  'allergen-service-diagram': AllergenServiceInfographic,
  'contamination-scenario': ContaminationScenarioInfographic,
  'temp-thermometer': ThermometerInfographic,
  'chiller-stacking': ChillerStackingInfographic,
  'thawing-cooling-timeline': ThawingCoolingInfographic,
  'temp-scenario': TempScenarioInfographic,
  'sink-3-compartment': SinkThreeCompartmentInfographic,
  'chemical-ppm-blueprint': ChemicalPpmInfographic,
  'ipm-3-barriers': IpmBarriersInfographic,
  'sanitation-scenario': SanitationScenarioInfographic,
  'date-label-reader': DateLabelInfographic,
  'opened-pack-clock': OpenedPackInfographic,
  'in-house-date-label': InHouseLabelInfographic,
  'shelf-life-drill': ShelfLifeDrill,
};

export default function ModuleInfographic({ visualId }) {
  const Component = VISUAL_MAP[visualId];
  if (!Component) return null;
  return <Component />;
}
