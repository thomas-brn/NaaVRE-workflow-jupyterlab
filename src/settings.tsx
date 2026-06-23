import { createContext } from 'react';

export interface ISettings {
  virtualLab?: string;
  workflowServiceUrl?: string;
  catalogueServiceUrl?: string;
  visualisationServiceUrl?: string;
  visualisationServiceToken?: string;
  paasUrl?: string;
}

export const SettingsContext = createContext<ISettings>({});
