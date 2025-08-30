import { CardDefinition, CardInstance, Zone, KeywordAbility, generateCardInstanceId } from '@cardgame/shared';

export interface CardRegistry {
  register(definition: CardDefinition): void;
  get(id: string): CardDefinition | undefined;
  getAll(): CardDefinition[];
  createInstance(definitionId: string, ownerId: string): CardInstance | undefined;
}

class DefaultCardRegistry implements CardRegistry {
  private definitions = new Map<string, CardDefinition>();

  register(definition: CardDefinition): void {
    this.definitions.set(definition.id, definition);
  }

  get(id: string): CardDefinition | undefined {
    return this.definitions.get(id);
  }

  getAll(): CardDefinition[] {
    return Array.from(this.definitions.values());
  }

  createInstance(definitionId: string, ownerId: string): CardInstance | undefined {
    const definition = this.definitions.get(definitionId);
    if (!definition) {
      console.error('Card definition not found:', definitionId);
      return undefined;
    }

    // Convert string keywords to enum values
    const keywords = new Set<KeywordAbility>();
    (definition.keywords || []).forEach(keyword => {
      if (keyword === 'TAUNT') keywords.add(KeywordAbility.TAUNT);
      if (keyword === 'CHARGE') keywords.add(KeywordAbility.CHARGE);
      if (keyword === 'DIVINE_SHIELD') keywords.add(KeywordAbility.DIVINE_SHIELD);
    });

    const instanceId = generateCardInstanceId();
    const instance = {
      id: instanceId,
      definitionId: definition.id,
      ownerId,
      cost: definition.cost,
      attack: definition.attack,
      health: definition.health,
      maxHealth: definition.health,
      keywords,
      canAttack: false,
      zone: Zone.DECK,
      modifiers: [],
    };

    return instance;
  }
}

export const cardRegistry: CardRegistry = new DefaultCardRegistry();