let idCounter = 0;

export const generateId = (prefix = ''): string => {
  const timestamp = Date.now().toString(36);
  const counter = (++idCounter).toString(36);
  const random = Math.random().toString(36).substr(2, 8); // Increased randomness
  const microtime = performance.now().toString(36).replace('.', '');
  
  return prefix ? `${prefix}_${timestamp}_${counter}_${random}_${microtime}` : `${timestamp}_${counter}_${random}_${microtime}`;
};

export const generateCardInstanceId = (): string => generateId('card');
export const generateGameId = (): string => generateId('game');
export const generatePlayerId = (): string => generateId('player');