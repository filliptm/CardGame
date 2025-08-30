import { TriggerType, EffectContext, KeywordAbility } from '@cardgame/shared';
import { AbilityPlugin } from '../plugins/index.js';

export const TauntAbility: AbilityPlugin = {
  id: 'keyword_taunt',
  name: 'Taunt',
  description: 'Enemies must attack this minion.',
  triggers: [TriggerType.PLAY],
  
  execute(context: EffectContext): void {
    if (context.source) {
      context.source.keywords.add(KeywordAbility.TAUNT);
    }
  },
  
  canExecute(context: EffectContext): boolean {
    return context.source !== undefined && context.source.attack !== undefined;
  }
};

export const ChargeAbility: AbilityPlugin = {
  id: 'keyword_charge',
  name: 'Charge',
  description: 'Can attack immediately.',
  triggers: [TriggerType.PLAY],
  
  execute(context: EffectContext): void {
    if (context.source) {
      context.source.keywords.add(KeywordAbility.CHARGE);
      context.source.canAttack = true;
    }
  },
  
  canExecute(context: EffectContext): boolean {
    return context.source !== undefined && context.source.attack !== undefined;
  }
};

export const DivineShieldAbility: AbilityPlugin = {
  id: 'keyword_divine_shield',
  name: 'Divine Shield',
  description: 'The first time this minion takes damage, ignore it.',
  triggers: [TriggerType.PLAY, TriggerType.DAMAGE_TAKEN],
  
  execute(context: EffectContext): void {
    if (context.trigger === TriggerType.PLAY && context.source) {
      context.source.keywords.add(KeywordAbility.DIVINE_SHIELD);
    } else if (context.trigger === TriggerType.DAMAGE_TAKEN && context.source) {
      // This would need integration with the damage system
      // For now, just remove the shield when damage is taken
      if (context.source.keywords.has(KeywordAbility.DIVINE_SHIELD)) {
        context.source.keywords.delete(KeywordAbility.DIVINE_SHIELD);
        // Cancel the damage (would need damage system integration)
      }
    }
  },
  
  canExecute(context: EffectContext): boolean {
    return context.source !== undefined;
  }
};