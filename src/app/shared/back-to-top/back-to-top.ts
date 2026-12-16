import { Component, DestroyRef, inject, NgZone, signal } from '@angular/core';

@Component({
  selector: 'app-back-to-top',
  templateUrl: './back-to-top.html',
})
export class BackToTop {
  /** TODO(FIGMA): show after about 300px of scroll. */
  private readonly threshold = 300;
  protected readonly visible = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);

  constructor() {
    const onScroll = () => {
      const next = window.scrollY > this.threshold;
      this.zone.run(() => this.visible.set(next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
  }

  protected toTop(): void {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}
