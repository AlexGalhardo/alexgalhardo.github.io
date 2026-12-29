import { describe, expect, test } from "bun:test";
import { Attack, BuyPotion, Cast, Defend, NextFight, UsePotion } from "../src/rpg/application/commands";
import { GameSession } from "../src/rpg/application/game-session";
import { RunConfig } from "../src/rpg/application/run-state";
import { spawnMonster } from "../src/rpg/application/spawner";
import { Rng } from "../src/rpg/domain/rng";
import { createRpgController, createRpgServices, frameFor, MemoryStorage } from "../src/rpg/index";

describe("Authentic CLI-Turn-Based-RPG-Game v1.9.1 Engine Port", () => {
  test("creates all three vocations (warrior, archer, mage) with starter gear and potions", () => {
    for (const vocation of ["warrior", "archer", "mage"] as const) {
      const storage = new MemoryStorage();
      const services = createRpgServices(storage);
      const [session] = GameSession.start(services.data, new RunConfig("Alex", vocation, "normal", false), 42, {
        repositories: services.repositories,
        clock: services.clock,
        gameVersion: services.version,
      });
      expect(session.state.player.vocationId).toBe(vocation);
      expect(session.state.player.equipment.get("weapon")).toBeDefined();
      expect(session.state.player.potionCount("health_potion")).toBe(5);
      expect(session.state.player.potionCount("mana_potion")).toBe(5);
      expect(session.state.player.gold).toBe(100);
      expect(session.state.merchantStock.length).toBeGreaterThan(0);
    }
  });

  test("executes merchant purchase, combat turn, spell casting, defend, and potion usage", () => {
    const storage = new MemoryStorage();
    const services = createRpgServices(storage);
    const [session] = GameSession.start(services.data, new RunConfig("Alex", "mage", "easy", true), 1337, {
      repositories: services.repositories,
      clock: services.clock,
      gameVersion: services.version,
    });

    // Merchant phase: buy 1 health potion
    const goldBefore = session.state.player.gold;
    const buyRes = session.step(BuyPotion("health_potion", 1));
    expect(buyRes.events.some((e) => e.type === "error")).toBe(false);
    expect(session.state.player.gold).toBeLessThan(goldBefore);
    expect(session.state.player.potionCount("health_potion")).toBe(6);

    // Enter combat round 1
    session.step(NextFight());
    expect(session.state.phase).toBe("battle");
    expect(session.state.round).toBe(1);
    expect(session.state.monster).not.toBeNull();

    // Cast a spell (may hit, crit, or be dodged/parried by authentic combat rules)
    const castRes = session.step(Cast("flame_strike"));
    expect(castRes.events.length).toBeGreaterThan(0);
    expect(castRes.events.some((e) => e.type === "error")).toBe(false);
    expect(session.state.player.spellUses.get("flame_strike")).toBe(1);

    // Attack or defend if monster is still alive
    if (session.state.phase === "battle") {
      const atkRes = session.step(Attack());
      expect(atkRes.events.length).toBeGreaterThan(0);
    }
    if (session.state.phase === "battle") {
      const defRes = session.step(Defend());
      expect(defRes.events.length).toBeGreaterThan(0);
    }
    if (session.state.phase === "battle" && session.state.player.mp < 120) {
      const potRes = session.step(UsePotion("mana_potion"));
      expect(potRes.events.some((e) => e.type === "potion_used")).toBe(true);
    }
  });

  test("spawns a Boss every 10th round and provides non-empty ASCII art for bosses & families", () => {
    const storage = new MemoryStorage();
    const { controller, art } = createRpgController({ storage, localeOverride: "en", seed: 777 });
    const data = controller.services.data;
    const [session] = GameSession.start(data, new RunConfig("Alex", "warrior", "normal", false), 777, {
      repositories: controller.services.repositories,
      clock: controller.services.clock,
      gameVersion: controller.services.version,
    });

    const rng = new Rng(777);
    const normalDiff = data.balance.difficulty("normal");
    const [bossRound10, info10] = spawnMonster(data, rng, 10, normalDiff);
    expect(bossRound10.isBoss).toBe(true);
    expect(info10.isBoss).toBe(true);
    const bossDef = data.creature(bossRound10.creatureId);
    const bossAnims = art.forCreature(bossDef);
    const bossFrame = frameFor(bossAnims, "idle", 0);
    expect(bossFrame.length).toBeGreaterThan(2);

    const [regularRound1] = spawnMonster(data, rng, 1, normalDiff);
    expect(regularRound1.isBoss).toBe(false);
    const monDef = data.creature(regularRound1.creatureId);
    const monFrame = frameFor(art.forCreature(monDef), "idle", 0);
    expect(monFrame.length).toBeGreaterThan(2);
  });

  test("persists save/resume cleanly and syncs EN / PT-BR locales via Controller", () => {
    const storage = new MemoryStorage();
    const { controller } = createRpgController({ storage, localeOverride: "en", seed: 99 });

    // Start new run via controller flow
    controller.startNewRunFlow();
    expect(controller.view).toBe("difficulty");
    controller.press("1"); // easy
    expect(controller.view).toBe("name");
    controller.inputBuffer = "Hero";
    controller.press("enter");
    expect(controller.view).toBe("vocation");
    controller.press("1"); // warrior
    expect(controller.view).toBe("auto_equip");
    controller.press("1"); // auto equip on
    expect(controller.view).toBe("merchant");

    // Switch locale to PT-BR
    controller.syncLocale("pt-BR");
    expect(controller.locale).toBe("pt-BR");
    expect(controller.title().toLowerCase()).toContain("mercador");

    // Save & exit to shell, then resume from a fresh controller sharing storage
    controller.saveAndExitToShell();
    expect(controller.exitRequested).toBe(true);

    const { controller: resumed } = createRpgController({ storage, localeOverride: "pt-BR" });
    expect(resumed.hasSave()).toBe(true);
    expect(resumed.resumeSavedRun()).toBe(true);
    expect(resumed.session?.state.player.name).toBe("Hero");
  });
});
