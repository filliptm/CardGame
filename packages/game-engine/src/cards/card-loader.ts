import { CardDefinition, CardType, Rarity } from '@cardgame/shared';
import { cardRegistry } from '../core/card-registry.js';

export interface CardLoader {
  loadCards(): void;
  loadSet(setName: string): CardDefinition[];
  getAvailableSets(): string[];
}

class DefaultCardLoader implements CardLoader {
  private sets = new Map<string, CardDefinition[]>();
  private loaded = false;

  constructor() {
    // Initialize with empty state - cards will be loaded dynamically
  }

  private getCoreSetData(): CardDefinition[] {
    // Hardcoded card definitions to avoid JSON import issues
    return [
      {
        id: "minion_recruit_001",
        name: "Recruit",
        cost: 1,
        type: CardType.MINION,
        rarity: Rarity.COMMON,
        set: "core",
        attack: 1,
        health: 2,
        text: "",
        flavourText: "Fresh out of training.",
        art: {
          image: "/assets/cards/recruit.png",
          artist: "Game Artist"
        },
        keywords: [],
        abilities: [],
        tags: ["vanilla", "starter"],
        balanceVersion: 1
      },
      {
        id: "minion_grunt_002",
        name: "Grunt",
        cost: 2,
        type: CardType.MINION,
        rarity: Rarity.COMMON,
        set: "core",
        attack: 2,
        health: 3,
        text: "",
        flavourText: "A basic soldier with standard training.",
        art: {
          image: "/assets/cards/grunt.png",
          artist: "Game Artist"
        },
        keywords: [],
        abilities: [],
        tags: ["vanilla", "starter"],
        balanceVersion: 1
      },
      {
        id: "minion_guardian_005",
        name: "Guardian",
        cost: 3,
        type: CardType.MINION,
        rarity: Rarity.COMMON,
        set: "core",
        attack: 2,
        health: 5,
        text: "Taunt",
        flavourText: "None shall pass!",
        art: {
          image: "/assets/cards/guardian.png",
          artist: "Game Artist"
        },
        keywords: ["TAUNT"],
        abilities: [],
        tags: ["defensive", "taunt"],
        balanceVersion: 1
      },
      {
        id: "minion_charger_006",
        name: "Charger",
        cost: 3,
        type: CardType.MINION,
        rarity: Rarity.COMMON,
        set: "core",
        attack: 3,
        health: 2,
        text: "Charge",
        flavourText: "Strike first, ask questions later.",
        art: {
          image: "/assets/cards/charger.png",
          artist: "Game Artist"
        },
        keywords: ["CHARGE"],
        abilities: [],
        tags: ["aggressive", "charge"],
        balanceVersion: 1
      },
      {
        id: "spell_bolt_011",
        name: "Bolt",
        cost: 1,
        type: CardType.SPELL,
        rarity: Rarity.COMMON,
        set: "core",
        text: "Deal 2 damage to any target.",
        flavourText: "A quick strike of energy.",
        art: {
          image: "/assets/cards/bolt.png",
          artist: "Game Artist"
        },
        keywords: [],
        abilities: [],
        tags: ["damage", "direct", "cheap"],
        balanceVersion: 1
      }
    ];
  }

  loadCards(): void {
    if (this.loaded) return;
    
    // Load core set
    const coreCards = this.getCoreSetData();
    this.sets.set('core', coreCards);
    
    // Load all sets into the card registry
    this.sets.forEach((cards, setName) => {
      cards.forEach(card => {
        try {
          cardRegistry.register(card);
        } catch (error) {
          console.error(`Failed to register card ${card.id}:`, error);
        }
      });
    });
    
    this.loaded = true;
  }

  loadSet(setName: string): CardDefinition[] {
    return this.sets.get(setName) || [];
  }

  getAvailableSets(): string[] {
    return Array.from(this.sets.keys());
  }

  addSet(setName: string, cards: CardDefinition[]): void {
    this.sets.set(setName, cards);
    
    // Automatically register new cards
    cards.forEach(card => {
      cardRegistry.register(card);
    });
  }
}

export const cardLoader: CardLoader = new DefaultCardLoader();