import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

function installGameDom() {
  const makeElement = (selector) => ({
    selector,
    textContent: "",
    dataset: {},
    attributes: {},
    listeners: {},
    querySelector: (childSelector) => elements.get(childSelector) ?? null,
    querySelectorAll: (childSelector) =>
      childSelector === "[data-control]"
        ? [...elements.values()].filter((element) => element.dataset.control)
        : [],
    addEventListener(type, callback) {
      this.listeners[type] = callback;
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    getContext: () => context,
  });
  const context = new Proxy(
    {},
    {
      get: (target, key) =>
        key === "createLinearGradient"
          ? () => ({ addColorStop: vi.fn() })
          : (target[key] ?? vi.fn()),
      set: (target, key, value) => {
        target[key] = value;
        return true;
      },
    },
  );
  const selectors = [
    "#game-canvas",
    "#level-label",
    "#level-name",
    "#attempts-label",
    "#jumps-label",
    "#game-status",
    "#restart",
    "#move-left",
    "#move-right",
    "#jump",
    ...Array.from({ length: 5 }, (_, index) => `#level-button-${index}`),
  ];
  const elements = new Map(selectors.map((selector) => [selector, makeElement(selector)]));
  elements.get("#move-left").dataset.control = "left";
  elements.get("#move-right").dataset.control = "right";
  elements.get("#jump").dataset.control = "jump";
  for (let index = 0; index < 5; index += 1) {
    elements.get(`#level-button-${index}`).dataset.level = String(index);
  }
  const app = makeElement("#app");
  app.querySelector = (selector) => elements.get(selector) ?? null;
  app.querySelectorAll = (selector) => {
    if (selector === "[data-control]") {
      return [...elements.values()].filter((element) => element.dataset.control);
    }
    if (selector === "[data-level]") {
      return [...elements.values()].filter((element) => element.dataset.level !== undefined);
    }
    return [];
  };
  const querySelector = vi.fn((selector) => (selector === "#app" ? app : null));
  const windowListeners = {};
  vi.stubGlobal("document", { querySelector });
  vi.stubGlobal("HTMLElement", class HTMLElement {});
  vi.stubGlobal("window", {
    addEventListener: (type, callback) => {
      windowListeners[type] = callback;
    },
  });
  const animationFrames = [];
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback) => {
      animationFrames.push(callback);
      return animationFrames.length;
    }),
  );
  return {
    app,
    elements,
    querySelector,
    windowListeners,
    runFrame: (timestamp) => animationFrames.shift()?.(timestamp),
  };
}

describe("platformer entry point", () => {
  it("initializes the first of five playable levels", async () => {
    const { elements, querySelector, windowListeners } = installGameDom();

    await import("../src/main.ts");

    expect(querySelector).toHaveBeenCalledWith("#app");
    expect(elements.get("#level-label").textContent).toBe("01 / 05");
    expect(elements.get("#level-name").textContent).toBe("Broken path");
    expect(elements.get("#attempts-label").textContent).toBe("01");
    expect(elements.get("#jumps-label").textContent).toBe("02");
    expect(elements.get("#game-canvas").attributes["aria-label"]).toContain("level 1");
    expect(windowListeners.keydown).toBeTypeOf("function");
    expect(globalThis.requestAnimationFrame).toHaveBeenCalledOnce();
  });

  it("lets players choose the last level and restart it", async () => {
    const { elements } = installGameDom();
    await import("../src/main.ts");

    elements.get("#level-button-4").listeners.click();

    expect(elements.get("#level-label").textContent).toBe("05 / 05");
    expect(elements.get("#level-name").textContent).toBe("Final ascent");
    expect(elements.get("#level-button-4").attributes["aria-current"]).toBe("step");

    elements.get("#restart").listeners.click();
    expect(elements.get("#game-status").textContent).toBe("Fresh start. Find your rhythm.");
    expect(elements.get("#attempts-label").textContent).toBe("01");
    expect(elements.get("#jumps-label").textContent).toBe("02");
  });

  it("allows one extra jump in the air and restores both jumps on landing", async () => {
    const { elements, windowListeners, runFrame } = installGameDom();
    await import("../src/main.ts");

    const keydown = windowListeners.keydown;
    const focusedSpaceEvent = {
      key: " ",
      repeat: false,
      target: Object.assign(new globalThis.HTMLElement(), { tagName: "BUTTON" }),
      preventDefault: vi.fn(),
    };
    keydown(focusedSpaceEvent);
    expect(focusedSpaceEvent.preventDefault).toHaveBeenCalledOnce();
    expect(elements.get("#jumps-label").textContent).toBe("01");

    const pressJump = () =>
      keydown({
        key: " ",
        repeat: false,
        target: null,
        preventDefault: vi.fn(),
      });

    pressJump();
    expect(elements.get("#jumps-label").textContent).toBe("00");
    pressJump();
    expect(elements.get("#jumps-label").textContent).toBe("00");

    for (let frame = 1; frame <= 30; frame += 1) {
      runFrame(frame * 32);
    }
    expect(elements.get("#jumps-label").textContent).toBe("02");
  });

  it("pauses after death before respawning and ignores jumps during the pause", async () => {
    const { elements, windowListeners, runFrame } = installGameDom();
    await import("../src/main.ts");

    windowListeners.keydown({
      key: "d",
      repeat: false,
      target: null,
      preventDefault: vi.fn(),
    });

    let frame = 0;
    for (let index = 0; index < 8; index += 1) {
      frame += 1;
      runFrame(frame * 32);
    }

    expect(elements.get("#attempts-label").textContent).toBe("02");
    expect(elements.get("#game-status").textContent).toBe(
      "Take a breath. You'll be back in a moment.",
    );

    windowListeners.keydown({
      key: " ",
      repeat: false,
      target: null,
      preventDefault: vi.fn(),
    });
    expect(elements.get("#jumps-label").textContent).toBe("02");

    for (let index = 0; index < 50; index += 1) {
      frame += 1;
      runFrame(frame * 32);
    }
    expect(elements.get("#game-status").textContent).toBe("Back in. Take another run.");
    expect(elements.get("#attempts-label").textContent).toBe("02");
  });

  it("explains a missing main element instead of silently rendering nothing", async () => {
    vi.stubGlobal("document", { querySelector: () => null });

    await expect(import("../src/main.ts")).rejects.toThrow(
      "The page is missing its #app main element.",
    );
  });
});
