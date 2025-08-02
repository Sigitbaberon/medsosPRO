
import { SystemConfig } from '../../contexts/types';
import { DEFAULT_COIN_REWARDS, DEFAULT_PLATFORM_FEE } from '../../constants';

const CONFIG_STORAGE_KEY = 'raxnet-system-config';

// Function to get the current configuration, merging stored with defaults
export const getConfig = (): SystemConfig => {
    const defaults: SystemConfig = {
        coinRewards: DEFAULT_COIN_REWARDS,
        platformFee: DEFAULT_PLATFORM_FEE,
    };

    try {
        const storedConfig = localStorage.getItem(CONFIG_STORAGE_KEY);
        if (storedConfig) {
            // Merge stored config with defaults to ensure all keys are present
            const parsedConfig = JSON.parse(storedConfig);
            return {
                ...defaults,
                ...parsedConfig,
                coinRewards: {
                    ...defaults.coinRewards,
                    ...parsedConfig.coinRewards,
                }
            };
        }
    } catch (error) {
        console.error("Failed to parse system config from localStorage", error);
    }

    return defaults;
};

// Function to save the configuration
export const saveConfig = (newConfig: SystemConfig): void => {
    try {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(newConfig));
    } catch (error) {
        console.error("Failed to save system config to localStorage", error);
    }
};