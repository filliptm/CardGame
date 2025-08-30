export interface BalanceConfig {
  version: string;
  constants: {
    maxMana: number;
    startingMana: number;
    startingHealth: number;
    maxHandSize: number;
    maxBoardSize: number;
    startingHandSize: {
      first: number;
      second: number;
    };
  };
  formulas: {
    minionStats: string;
    spellDamage: string;
    cardDraw: string;
  };
  keywordCosts: {
    [key: string]: number;
  };
}

export const DEFAULT_BALANCE_CONFIG: BalanceConfig = {
  version: '1.0.0',
  constants: {
    maxMana: 10,
    startingMana: 1,
    startingHealth: 20,
    maxHandSize: 10,
    maxBoardSize: 7,
    startingHandSize: {
      first: 3,
      second: 4,
    },
  },
  formulas: {
    minionStats: 'cost * 2 + 1',
    spellDamage: 'cost * 1.5',
    cardDraw: '2 mana per card',
  },
  keywordCosts: {
    TAUNT: 1,
    CHARGE: 1,
    DIVINE_SHIELD: 1,
  },
};

export class BalanceValidator {
  private config: BalanceConfig;

  constructor(config: BalanceConfig = DEFAULT_BALANCE_CONFIG) {
    this.config = config;
  }

  validateMinionStats(cost: number, attack: number, health: number, keywords: string[] = []): boolean {
    const expectedStats = this.getExpectedMinionStats(cost, keywords);
    const actualStats = attack + health;
    
    // Allow some variance (±1 stat point)
    return Math.abs(actualStats - expectedStats) <= 1;
  }

  getExpectedMinionStats(cost: number, keywords: string[] = []): number {
    let baseStats = cost * 2 + 1;
    
    // Reduce stats for keywords
    keywords.forEach(keyword => {
      const keywordCost = this.config.keywordCosts[keyword] || 0;
      baseStats -= keywordCost;
    });
    
    return Math.max(1, baseStats); // Minimum 1 stat
  }

  validateSpellDamage(cost: number, damage: number): boolean {
    const expectedDamage = Math.floor(cost * 1.5);
    
    // Allow some variance
    return Math.abs(damage - expectedDamage) <= 1;
  }

  validateCardDrawCost(cost: number, cardsToDraw: number): boolean {
    const expectedCost = cardsToDraw * 2;
    
    // Allow some variance
    return Math.abs(cost - expectedCost) <= 1;
  }

  getBalanceReport(cardId: string, card: any): string[] {
    const issues: string[] = [];
    
    if (card.type === 'MINION' && card.attack !== undefined && card.health !== undefined) {
      if (!this.validateMinionStats(card.cost, card.attack, card.health, card.keywords || [])) {
        const expected = this.getExpectedMinionStats(card.cost, card.keywords || []);
        const actual = card.attack + card.health;
        issues.push(`Minion stats unbalanced: Expected ~${expected}, got ${actual}`);
      }
    }
    
    if (card.type === 'SPELL' && card.abilities) {
      card.abilities.forEach((ability: any) => {
        if (ability.effect === 'damage') {
          const damage = ability.parameters?.amount || 0;
          if (!this.validateSpellDamage(card.cost, damage)) {
            const expected = Math.floor(card.cost * 1.5);
            issues.push(`Spell damage unbalanced: Expected ~${expected}, got ${damage}`);
          }
        }
        
        if (ability.effect === 'draw') {
          const cardsToDraw = ability.parameters?.amount || 0;
          if (!this.validateCardDrawCost(card.cost, cardsToDraw)) {
            const expected = cardsToDraw * 2;
            issues.push(`Card draw cost unbalanced: Expected ~${expected} mana, got ${card.cost}`);
          }
        }
      });
    }
    
    return issues;
  }
}