import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { externalLinks } from './shared/assets';
import { siteContent } from './shared/content';
import { Logo } from './shared/logo/logo';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo],
  templateUrl: './app.html',
})
export class App {
  protected readonly menuOpen = signal(false);
  protected readonly instagram = externalLinks.instagram;
  protected readonly copy = siteContent;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.menuOpen.set(false);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}
