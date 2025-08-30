let idCounter = 0;
export const generateId = (prefix = '') => {
    const timestamp = Date.now().toString(36);
    const counter = (++idCounter).toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return prefix ? `${prefix}_${timestamp}_${counter}_${random}` : `${timestamp}_${counter}_${random}`;
};
export const generateCardInstanceId = () => generateId('card');
export const generateGameId = () => generateId('game');
export const generatePlayerId = () => generateId('player');
//# sourceMappingURL=id.js.map