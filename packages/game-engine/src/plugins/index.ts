import { TriggerType, EffectContext } from '@cardgame/shared';

export interface AbilityPlugin {
  id: string;
  name: string;
  description: string;
  
  // Trigger conditions
  triggers: TriggerType[];
  
  // Effect execution
  execute(context: EffectContext): void;
  
  // Validation
  canExecute?(context: EffectContext): boolean;
  
  // Cost modifiers
  getCostModifier?(context: EffectContext): number;
}

export interface PluginRegistry {
  register(plugin: AbilityPlugin): void;
  get(id: string): AbilityPlugin | undefined;
  getByTrigger(trigger: TriggerType): AbilityPlugin[];
  list(): AbilityPlugin[];
}

class DefaultPluginRegistry implements PluginRegistry {
  private plugins = new Map<string, AbilityPlugin>();

  register(plugin: AbilityPlugin): void {
    this.plugins.set(plugin.id, plugin);
  }

  get(id: string): AbilityPlugin | undefined {
    return this.plugins.get(id);
  }

  getByTrigger(trigger: TriggerType): AbilityPlugin[] {
    return Array.from(this.plugins.values())
      .filter(plugin => plugin.triggers.includes(trigger));
  }

  list(): AbilityPlugin[] {
    return Array.from(this.plugins.values());
  }
}

export const pluginRegistry: PluginRegistry = new DefaultPluginRegistry();