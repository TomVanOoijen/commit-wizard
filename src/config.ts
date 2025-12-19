import { lilconfig } from 'lilconfig';
import { Config, DEFAULT_CONFIG } from './types.js';

export async function loadConfig(): Promise<Config> {
  const explorer = lilconfig('commit-wizard', {
    searchPlaces: [
      'package.json',
      '.commitwizardrc.json',
    ],
  });

  const result = await explorer.search();
  
  if (!result || result.isEmpty) {
    return DEFAULT_CONFIG;
  }

  return {
    ...DEFAULT_CONFIG,
    ...result.config,
  };
}
