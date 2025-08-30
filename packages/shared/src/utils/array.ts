export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const drawRandomItems = <T>(array: T[], count: number): T[] => {
  if (count >= array.length) {
    return [...array];
  }
  
  const shuffled = shuffleArray(array);
  return shuffled.slice(0, count);
};

export const removeItem = <T>(array: T[], item: T): T[] => {
  const index = array.indexOf(item);
  if (index === -1) return array;
  
  return [...array.slice(0, index), ...array.slice(index + 1)];
};

export const insertAtPosition = <T>(array: T[], item: T, position: number): T[] => {
  return [...array.slice(0, position), item, ...array.slice(position)];
};