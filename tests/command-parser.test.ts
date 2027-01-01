import { describe, expect, test } from "bun:test";
import { findProject, PROJECTS } from "../src/data/projects";
import { autocompleteInput, buildCowsay, filterProjects, parseCommandLine } from "../src/scripts/command-parser";

describe("Terminal Command Parser & Autocomplete", () => {
  test("parses command name, args, and rest cleanly", () => {
    const parsed = parseCommandLine("  cat   CLI-Turn-Based-RPG-Game  ");
    expect(parsed.cmd).toBe("cat");
    expect(parsed.args).toEqual(["CLI-Turn-Based-RPG-Game"]);
    expect(parsed.rest).toBe("CLI-Turn-Based-RPG-Game");
  });

  test("resolves all 11 projects and short aliases", () => {
    expect(PROJECTS.length).toBe(11);
    expect(findProject("skatyng")?.id).toBe("skatyng");
    expect(findProject("skate")?.id).toBe("skatyng");
    expect(findProject("reforgeon")?.id).toBe("reforgeon");
    expect(findProject("rpg")?.id).toBe("cli-turn-based-rpg-game");
    expect(findProject("csf")?.id).toBe("computer-science-fundamentals");
    expect(findProject("kanban")?.id).toBe("vukem-kanban");
    expect(findProject("skills")?.id).toBe("add-agent-skills");
    expect(findProject("logger")?.id).toBe("telegram-logger");
  });

  test("filters projects by language and category", () => {
    expect(filterProjects("rust").some((p) => p.id === "reforgeon")).toBe(true);
    expect(filterProjects("go").some((p) => p.id === "vukem")).toBe(true);
    expect(filterProjects("ts").some((p) => p.id === "telegram-logger")).toBe(true);
    expect(filterProjects("c").some((p) => p.id === "cli-turn-based-rpg-game")).toBe(true);
    expect(filterProjects("desktop").some((p) => p.id === "stuarty")).toBe(true);
  });

  test("autocompletes commands, repositories, themes, and 3D modes", () => {
    expect(autocompleteInput("neof").completion).toBe("neofetch");
    expect(autocompleteInput("cat ref").completion).toBe("cat reforgeon");
    expect(autocompleteInput("theme amb").completion).toBe("theme amber");
    expect(autocompleteInput("3d cu").completion).toBe("3d cube");
    expect(autocompleteInput("lang p").completion).toBe("lang pt");
  });

  test("formats cowsay ASCII art", () => {
    const cow = buildCowsay("Hello Alex");
    expect(cow).toContain("< Hello Alex >");
    expect(cow).toContain("^__^");
  });
});
