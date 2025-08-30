import { Player, GameState, CardInstance, Zone, DEFAULT_GAME_CONFIG, shuffleArray } from '@cardgame/shared';

export interface DrawSystem {
  drawCard(player: Player, gameState: GameState): CardInstance | null;
  drawCards(player: Player, gameState: GameState, count: number): CardInstance[];
  shuffleDeck(player: Player, gameState: GameState): void;
  mulligan(player: Player, gameState: GameState, cardIds: string[]): void;
}

class DefaultDrawSystem implements DrawSystem {
  drawCard(player: Player, gameState: GameState): CardInstance | null {
    // Check if deck is empty (fatigue)
    if (player.deck.length === 0) {
      this.applyFatigueDamage(player);
      return null;
    }

    // Check if hand is full
    if (player.hand.length >= DEFAULT_GAME_CONFIG.maxHandSize) {
      // Card is burned (destroyed)
      const cardId = player.deck.shift()!;
      const card = gameState.cards.get(cardId);
      if (card) {
        card.zone = Zone.GRAVEYARD;
        player.graveyard.push(cardId);
      }
      return null;
    }

    // Draw card from top of deck
    const cardId = player.deck.shift()!;
    const card = gameState.cards.get(cardId);
    
    if (card) {
      card.zone = Zone.HAND;
      player.hand.push(cardId);
      player.cardsDrawn++;
      return card;
    }

    return null;
  }

  drawCards(player: Player, gameState: GameState, count: number): CardInstance[] {
    const drawnCards: CardInstance[] = [];
    
    for (let i = 0; i < count; i++) {
      const card = this.drawCard(player, gameState);
      if (card) {
        drawnCards.push(card);
      }
    }
    
    return drawnCards;
  }

  shuffleDeck(player: Player, gameState: GameState): void {
    const shuffledDeck = shuffleArray(player.deck);
    player.deck = shuffledDeck;
  }

  mulligan(player: Player, gameState: GameState, cardIds: string[]): void {
    // Remove selected cards from hand and put them back in deck
    cardIds.forEach(cardId => {
      const cardIndex = player.hand.indexOf(cardId);
      if (cardIndex !== -1) {
        player.hand.splice(cardIndex, 1);
        player.deck.push(cardId);
        
        const card = gameState.cards.get(cardId);
        if (card) {
          card.zone = Zone.DECK;
        }
      }
    });

    // Shuffle deck
    this.shuffleDeck(player, gameState);

    // Draw replacement cards
    this.drawCards(player, gameState, cardIds.length);
  }

  private applyFatigueDamage(player: Player): void {
    // Fatigue damage starts at 1 and increases by 1 each turn
    const fatigueCount = player.cardsDrawn - 30; // Assuming 30 card deck
    const fatigueDamage = Math.max(1, fatigueCount);
    
    player.health = Math.max(0, player.health - fatigueDamage);
    player.damageTaken += fatigueDamage;
  }
}

export const drawSystem: DrawSystem = new DefaultDrawSystem();