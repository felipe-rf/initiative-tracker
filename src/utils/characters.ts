import type { Character } from "../types/Character";

export function sortCharactersByInitiative(characters: Character[]): Character[] {
  return [...characters].sort((a, b) => b.initiative - a.initiative);
}

export function applyDamage(character: Character, amount: number): Character {
  let tempHp = character.tempHp;
  let damageLeft = amount;

  if (tempHp > 0) {
    if (tempHp >= damageLeft) {
      tempHp -= damageLeft;
      damageLeft = 0;
    } else {
      damageLeft -= tempHp;
      tempHp = 0;
    }
  }

  const currentHp = Math.max(character.currentHp - damageLeft, 0);

  return {
    ...character,
    tempHp,
    currentHp,
    dead: currentHp <= 0 ? true : character.dead,
  };
}
