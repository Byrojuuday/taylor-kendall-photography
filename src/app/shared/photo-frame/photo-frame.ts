import { Component, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-photo-frame',
  host: {
    class: 'photo-frame',
    '[style.aspect-ratio]': 'ratio()',
    '[attr.role]': 'missing() || !image() ? "img" : null',
    '[attr.aria-label]': 'missing() || !image() ? fallbackLabel() : null',
    '[attr.data-tone]': 'tone()',
    '[class.photo-frame--end]': 'captionAlign() === "end"',
  },
  templateUrl: './photo-frame.html',
})
export class PhotoFrame {
  readonly label = input.required<string>();
  readonly path = input.required<string>();
  readonly ratio = input.required<string>();
  readonly tone = input(1);
  readonly captionAlign = input<'center' | 'end'>('center');
  readonly loading = input<'eager' | 'lazy'>('lazy');
  /** Keeps faces in frame when a cell crops the photograph. */
  readonly focus = input('center');
  /** False keeps the labeled frame when the photograph is not on disk yet. */
  readonly image = input(true);

  protected readonly missing = signal(false);

  protected readonly fallbackLabel = () => this.label();

  /**
   * TODO(FIGMA): each side is 2–4px. The widths are hashed from the image path
   * so they stay the same on every render.
   */
  protected readonly borderWidth = computed(() => {
    const n = hashString(this.path() || this.label());
    const side = (shift: number) => 2 + ((n >>> shift) % 3);
    return `${side(0)}px ${side(4)}px ${side(8)}px ${side(12)}px`;
  });

  protected onError(): void {
    this.missing.set(true);
  }
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (Math.imul(hash, 31) + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}
