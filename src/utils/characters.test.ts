import { describe, expect, it } from "vitest";
import type { Character } from "../types/Character";
import { applyDamage, sortCharactersByInitiative } from "./characters";

const makeCharacter = (overrides: Partial<Character> = {}): Character => ({
  id: 1,
  name: "Aria",
  maxHp: 20,
  currentHp: 12,
  tempHp: 0,
  ac: 15,
  initiative: 10,
  dead: false,
  color: "#ffffff",
  ...overrides,
});

describe("sortCharactersByInitiative", () => {
  it("orders combatants from highest to lowest initiative without mutating input", () => {
    const characters = [
      makeCharacter({ id: 1, initiative: 4 }),
      makeCharacter({ id: 2, initiative: 18 }),
      makeCharacter({ id: 3, initiative: 11 }),
    ];

    expect(sortCharactersByInitiative(characters).map(({ id }) => id)).toEqual([
      2, 3, 1,
    ]);
    expect(characters.map(({ id }) => id)).toEqual([1, 2, 3]);
  });
});

describe("applyDamage", () => {
  it("absorbs damage with temporary HP before reducing current HP", () => {
    expect(applyDamage(makeCharacter({ tempHp: 5 }), 8)).toMatchObject({
      tempHp: 0,
      currentHp: 9,
      dead: false,
    });
  });

  it("keeps remaining temporary HP when it absorbs all damage", () => {
    expect(applyDamage(makeCharacter({ tempHp: 5 }), 3)).toMatchObject({
      tempHp: 2,
      currentHp: 12,
      dead: false,
    });
  });

  it("clamps current HP at zero and marks the character dead", () => {
    expect(applyDamage(makeCharacter({ currentHp: 2 }), 7)).toMatchObject({
      currentHp: 0,
      dead: true,
    });
  });
});
