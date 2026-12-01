// The play panel: typewriter text, advance indicator, clickable choices.
// States mirror the addon's dialogue box: typing -> waiting -> (next line | ended).

export interface PlayerElements {
  box: HTMLElement;
  speaker: HTMLElement;
  text: HTMLElement;
  choices: HTMLElement;
  indicator: HTMLElement;
  /** Visually hidden live region; gets each full line once, not letter by letter. */
  live: HTMLElement;
}

export interface PlayerHandlers {
  advance(): void;
  choose(index: number): void;
  restart(): void;
}

export type PlayerState = "idle" | "typing" | "waiting" | "ended";

const CHARS_PER_SECOND = 40;

export class PlayerView {
  state: PlayerState = "idle";

  private readonly els: PlayerElements;
  private readonly handlers: PlayerHandlers;
  private readonly instant: boolean;
  private chars: string[] = [];
  private pending: string[] | null = null;
  private hasChoices = false;
  private frame = 0;
  private startedAt = 0;

  /** `instant` shows each line at once (used for reduced-motion users). */
  constructor(els: PlayerElements, handlers: PlayerHandlers, instant: boolean) {
    this.els = els;
    this.handlers = handlers;
    this.instant = instant;
    els.box.addEventListener("click", (event) => {
      if ((event.target as HTMLElement).closest("button")) return;
      this.activate();
    });
    els.choices.addEventListener("keydown", (event) => this.onChoiceKey(event));
  }

  /** Clear everything (a new run is starting). */
  reset(): void {
    this.cancelTyping();
    this.state = "idle";
    this.pending = null;
    this.clearChoices();
    this.els.speaker.hidden = true;
    this.els.indicator.hidden = true;
    this.setText("", false);
    this.els.live.textContent = "";
  }

  /** Show a muted message in place of dialogue (empty editor, and so on). */
  setMessage(message: string): void {
    this.reset();
    this.setText(message, true);
  }

  showLine(speaker: string, text: string): void {
    this.cancelTyping();
    this.clearChoices();
    this.pending = null;
    this.els.speaker.textContent = speaker;
    this.els.speaker.hidden = speaker === "";
    this.els.indicator.hidden = true;
    this.els.live.textContent = speaker === "" ? text : `${speaker}: ${text}`;
    this.chars = Array.from(text);
    if (this.instant || this.chars.length === 0) {
      this.setText(text, false);
      this.finishTyping();
      return;
    }
    this.setText("", false);
    this.state = "typing";
    this.startedAt = performance.now();
    this.frame = requestAnimationFrame((now) => this.tick(now));
  }

  /** Options arrive together with the line before them; hold them until it has typed. */
  showChoices(options: string[]): void {
    if (this.state === "typing") {
      this.pending = options;
      return;
    }
    this.showChoicesNow(options);
  }

  end(): void {
    this.cancelTyping();
    this.state = "ended";
    this.pending = null;
    this.clearChoices();
    this.els.speaker.hidden = true;
    this.els.indicator.hidden = true;
    this.setText("End of the conversation. Press Enter or Restart to play again.", true);
  }

  /** Enter / Space / click: skip typing, move on, or restart after the end. */
  activate(): void {
    if (this.state === "typing") this.finishTyping();
    else if (this.state === "waiting" && !this.hasChoices) this.handlers.advance();
    else if (this.state === "ended") this.handlers.restart();
  }

  private tick(now: number): void {
    const shown = Math.floor(((now - this.startedAt) / 1000) * CHARS_PER_SECOND);
    if (shown >= this.chars.length) {
      this.finishTyping();
      return;
    }
    this.els.text.textContent = this.chars.slice(0, shown).join("");
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  private finishTyping(): void {
    this.cancelTyping();
    this.els.text.textContent = this.chars.join("");
    this.state = "waiting";
    const options = this.pending;
    this.pending = null;
    if (options !== null) this.showChoicesNow(options);
    else this.els.indicator.hidden = false;
  }

  private showChoicesNow(options: string[]): void {
    this.cancelTyping();
    this.clearChoices();
    this.els.indicator.hidden = true;
    this.state = "waiting";
    this.hasChoices = true;
    options.forEach((label, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.textContent = label;
      button.addEventListener("click", () => this.handlers.choose(index));
      item.append(button);
      this.els.choices.append(item);
    });
    this.els.choices.hidden = false;
    // Do not steal focus from the editor while someone is typing there.
    const active = document.activeElement;
    if (active === null || active === document.body || this.els.box.contains(active)) {
      this.els.choices.querySelector("button")?.focus();
    }
  }

  private clearChoices(): void {
    this.hasChoices = false;
    this.els.choices.hidden = true;
    this.els.choices.replaceChildren();
  }

  private cancelTyping(): void {
    if (this.frame !== 0) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private setText(text: string, muted: boolean): void {
    this.els.text.textContent = text;
    this.els.text.classList.toggle("muted", muted);
  }

  private onChoiceKey(event: KeyboardEvent): void {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = [...this.els.choices.querySelectorAll("button")];
    if (buttons.length === 0) return;
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = (current + step + buttons.length) % buttons.length;
    buttons[next]?.focus();
    event.preventDefault();
  }
}
