import { CardDefinition, Rarity } from '@cardgame/shared';
import { cardRegistry } from '../core/card-registry.js';

export interface DeckValidation {
  isValid: boolean;
  errors: string[];
}

export interface DeckBuilder {
  createBasicDeck(): string[];
  validateDeck(cardIds: string[]): DeckValidation;
  getRecommendedDeck(strategy?: DeckStrategy): string[];
}

export enum DeckStrategy {
  AGGRESSIVE = 'AGGRESSIVE',
  CONTROL = 'CONTROL',
  BALANCED = 'BALANCED',
}

class DefaultDeckBuilder implements DeckBuilder {
  private readonly DECK_SIZE = 30;
  private readonly MAX_COPIES = 2;
  private readonly MAX_LEGENDARY_COPIES = 1;

  createBasicDeck(): string[] {
    const deck: string[] = [];
    
    // Add 2 copies of each common card (except legendary rarity)
    const availableCards = cardRegistry.getAll()
      .filter(card => card.set === 'core' && card.rarity !== Rarity.LEGENDARY);
    
    // Sort by cost to ensure good mana curve
    const sortedCards = availableCards.sort((a, b) => a.cost - b.cost);
    
    // Add cards to meet deck size requirement
    let currentSize = 0;
    let cardIndex = 0;
    
    while (currentSize < this.DECK_SIZE && cardIndex < sortedCards.length) {
      const card = sortedCards[cardIndex];
      const copiesToAdd = Math.min(
        this.MAX_COPIES,
        this.DECK_SIZE - currentSize
      );
      
      for (let i = 0; i < copiesToAdd; i++) {
        deck.push(card.id);
        currentSize++;
      }
      
      cardIndex++;
    }
    
    // Fill remaining slots with low-cost cards if needed
    while (currentSize < this.DECK_SIZE) {
      const lowCostCards = availableCards.filter(card => card.cost <= 2);
      if (lowCostCards.length > 0) {
        deck.push(lowCostCards[0].id);
        currentSize++;
      } else {
        deck.push(availableCards[0].id);
        currentSize++;
      }
    }
    
    return deck;
  }

  validateDeck(cardIds: string[]): DeckValidation {
    const errors: string[] = [];
    
    // Check deck size
    if (cardIds.length !== this.DECK_SIZE) {
      errors.push(`Deck must contain exactly ${this.DECK_SIZE} cards. Current: ${cardIds.length}`);
    }
    
    // Check card copy limits
    const cardCounts = new Map<string, number>();
    cardIds.forEach(cardId => {
      cardCounts.set(cardId, (cardCounts.get(cardId) || 0) + 1);
    });
    
    cardCounts.forEach((count, cardId) => {
      const card = cardRegistry.get(cardId);
      if (!card) {
        errors.push(`Unknown card: ${cardId}`);
        return;
      }
      
      const maxCopies = card.rarity === Rarity.LEGENDARY 
        ? this.MAX_LEGENDARY_COPIES 
        : this.MAX_COPIES;
      
      if (count > maxCopies) {
        errors.push(`Too many copies of ${card.name}: ${count}/${maxCopies}`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  getRecommendedDeck(strategy: DeckStrategy = DeckStrategy.BALANCED): string[] {
    const availableCards = cardRegistry.getAll()
      .filter(card => card.set === 'core');
    
    switch (strategy) {
      case DeckStrategy.AGGRESSIVE:
        return this.buildAggressiveDeck(availableCards);
      case DeckStrategy.CONTROL:
        return this.buildControlDeck(availableCards);
      case DeckStrategy.BALANCED:
      default:
        return this.buildBalancedDeck(availableCards);
    }
  }

  private buildAggressiveDeck(cards: CardDefinition[]): string[] {
    const deck: string[] = [];
    
    // For aggressive, prioritize low-cost cards and damage spells
    const aggressiveCards = cards
      .sort((a, b) => {
        // Prioritize charge cards and low-cost cards
        const aScore = (a.keywords?.includes('CHARGE' as any) ? -10 : 0) + a.cost;
        const bScore = (b.keywords?.includes('CHARGE' as any) ? -10 : 0) + b.cost;
        return aScore - bScore;
      });
    
    return this.fillDeckWithCards(deck, aggressiveCards);
  }

  private buildControlDeck(cards: CardDefinition[]): string[] {
    const deck: string[] = [];
    
    // For control, prioritize defensive cards and high-cost cards
    const controlCards = cards
      .sort((a, b) => {
        // Prioritize taunt cards and higher cost cards
        const aScore = (a.keywords?.includes('TAUNT' as any) ? -10 : 0) + (10 - a.cost);
        const bScore = (b.keywords?.includes('TAUNT' as any) ? -10 : 0) + (10 - b.cost);
        return aScore - bScore;
      });
    
    return this.fillDeckWithCards(deck, controlCards);
  }

  private buildBalancedDeck(cards: CardDefinition[]): string[] {
    const deck: string[] = [];
    
    // Good mix of early, mid, and late game cards
    const sortedCards = cards.sort((a, b) => a.cost - b.cost);
    
    return this.fillDeckWithCards(deck, sortedCards);
  }

  private fillDeckWithCards(deck: string[], cards: CardDefinition[]): string[] {
    const cardCounts = new Map<string, number>();
    let currentSize = 0;
    let attempts = 0;
    
    while (currentSize < this.DECK_SIZE && attempts < cards.length * 3) {
      const cardIndex = attempts % cards.length;
      const card = cards[cardIndex];
      const currentCount = cardCounts.get(card.id) || 0;
      
      const maxCopies = card.rarity === Rarity.LEGENDARY 
        ? this.MAX_LEGENDARY_COPIES 
        : this.MAX_COPIES;
      
      if (currentCount < maxCopies) {
        deck.push(card.id);
        cardCounts.set(card.id, currentCount + 1);
        currentSize++;
      }
      
      attempts++;
    }
    
    return deck;
  }
}

export const deckBuilder: DeckBuilder = new DefaultDeckBuilder();