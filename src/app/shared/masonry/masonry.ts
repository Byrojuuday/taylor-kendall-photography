import { Component, DestroyRef, NgZone, computed, inject, input, signal } from '@angular/core';
import { type PhotoSlot } from '../assets';
import { PhotoFrame } from '../photo-frame/photo-frame';

@Component({
  selector: 'app-masonry',
  imports: [PhotoFrame],
  templateUrl: './masonry.html',
})
export class Masonry {
  readonly photos = input.required<readonly PhotoSlot[]>();
  /** TODO(FIGMA): 3 columns, then 2 at 1024px and 1 at 640px. */
  private readonly count = signal(3);
  protected readonly columns = computed(() => splitColumns(this.photos(), this.count()));

  constructor() {
    const zone = inject(NgZone);
    const desktop = window.matchMedia('(min-width: 1025px)');
    const tablet = window.matchMedia('(min-width: 641px) and (max-width: 1024px)');
    const apply = () => {
      const next = desktop.matches ? 3 : tablet.matches ? 2 : 1;
      zone.run(() => this.count.set(next));
    };
    apply();
    desktop.addEventListener('change', apply);
    tablet.addEventListener('change', apply);
    window.addEventListener('resize', apply);
    inject(DestroyRef).onDestroy(() => {
      desktop.removeEventListener('change', apply);
      tablet.removeEventListener('change', apply);
      window.removeEventListener('resize', apply);
    });
  }
}

function splitColumns(photos: readonly PhotoSlot[], count: number): PhotoSlot[][] {
  const columns: PhotoSlot[][] = Array.from({ length: count }, () => []);
  const base = Math.floor(photos.length / count);
  let extra = photos.length % count;
  let index = 0;
  for (let column = 0; column < count; column += 1) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra -= 1;
    columns[column] = photos.slice(index, index + size);
    index += size;
  }
  return columns.filter((column) => column.length > 0);
}
