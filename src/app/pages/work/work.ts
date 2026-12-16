import { Component, DestroyRef, NgZone, computed, inject, signal } from '@angular/core';
import { externalLinks, workPhotos, type PhotoSlot } from '../../shared/assets';
import { BackToTop } from '../../shared/back-to-top/back-to-top';
import { siteContent } from '../../shared/content';
import { PhotoFrame } from '../../shared/photo-frame/photo-frame';

/**
 * Desktop columns follow the reference collage: each column has its own
 * mix of short landscapes and tall portraits. Order is top to bottom.
 */
const desktopColumns: PhotoSlot[][] = [
  [
    frame('walking-out', 'Walking out together', workPhotos.walkingOut, '7008 / 4672'),
    frame('courtyard', 'On the courtyard', workPhotos.courtyard, '6600 / 4400'),
    frame('flower-girls', 'Flower girls', workPhotos.flowerGirls, '7008 / 4672'),
    frame('dance-floor', 'The dance floor', workPhotos.danceFloor, '6148 / 4099'),
    frame('bride-laughing', 'Laughing before the ceremony', workPhotos.brideLaughing, '7008 / 4672'),
    frame('bride-window', 'Bride by the window', workPhotos.brideWindow, '1037 / 1565', 'center 22%'),
    frame('dance-child', 'A dance with a child', workPhotos.danceWithChild, '6067 / 4045'),
    frame('party-laughing', 'With the wedding party', workPhotos.partyLaughing, '7008 / 4672'),
    frame('first-dance', 'The first dance', workPhotos.firstDance, '3693 / 5539', 'center 42%'),
    frame('dinner', 'Dinner', workPhotos.dinner, '7008 / 4672'),
    frame('venue', 'The venue', workPhotos.venue, '3089 / 2048'),
  ],
  [
    frame('processional', 'Walking to the ceremony', workPhotos.processional, '2048 / 3089', 'center 35%'),
    frame('bride-bar', 'Before the ceremony', workPhotos.brideBar, '2048 / 3089', 'center 28%'),
    frame('hug', 'A hug at the reception', workPhotos.hug, '6518 / 4345'),
    frame('balcony', 'Guests on the balcony', workPhotos.balcony, '3089 / 2048'),
    frame('leaving', 'Leaving on foot', workPhotos.leavingOnFoot, '2566 / 1711'),
    frame('night-dance', 'Dancing together', workPhotos.nightDance, '6109 / 4073'),
    frame('groomsmen', 'The groomsmen', workPhotos.groomsmen, '3629 / 2419'),
    frame('makeup', 'Makeup', workPhotos.makeup, '3089 / 2048', 'center 30%'),
    frame('down-the-hall', 'Down the hall', workPhotos.downTheHall, '4672 / 7008', 'center 55%'),
  ],
  [
    frame('groom', 'The groom', workPhotos.groom, '4289 / 6433', 'center 32%'),
    frame('father-daughter', 'Father and daughter', workPhotos.fatherDaughter, '3089 / 2048', 'center 40%'),
    frame('phone-outside', 'A phone call outside', workPhotos.phoneOutside, '4208 / 2805'),
    frame('getting-ready', 'Getting ready', workPhotos.gettingReady, '6615 / 4410'),
    frame('hands-up', 'Hands in the air', workPhotos.handsUp, '3844 / 2563'),
    frame('mother-daughter', 'Mother and daughter', workPhotos.motherDaughter, '4672 / 7008', 'center 30%'),
    frame('bubbles', 'Bubbles', workPhotos.bubbles, '5994 / 3996'),
    frame('guests-talking', 'Guests talking', workPhotos.guestsTalking, '5147 / 3431'),
    frame('boutonniere', 'The boutonniere', workPhotos.boutonniere, '4661 / 6992', 'center 40%'),
    frame('dress-bed', 'Working on the dress', workPhotos.dressOnBed, '6757 / 4505'),
  ],
];

@Component({
  selector: 'app-work',
  imports: [BackToTop, PhotoFrame],
  templateUrl: './work.html',
})
export class WorkPage {
  protected readonly copy = siteContent.work;
  protected readonly youtube = externalLinks.youtube;
  private readonly count = signal(3);
  protected readonly columns = computed(() => layoutColumns(desktopColumns, this.count()));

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

function frame(id: string, label: string, path: string, ratio: string, focus = 'center'): PhotoSlot {
  return { id, label, path, ratio, tone: 1, focus };
}

function layoutColumns(source: PhotoSlot[][], count: number): PhotoSlot[][] {
  if (count >= 3) return source;
  if (count === 1) return [rowMajor(source)];
  return balanceColumns(rowMajor(source), 2);
}

function rowMajor(columns: PhotoSlot[][]): PhotoSlot[] {
  const depth = Math.max(...columns.map((column) => column.length));
  const photos: PhotoSlot[] = [];
  for (let row = 0; row < depth; row += 1) {
    for (const column of columns) {
      const photo = column[row];
      if (photo) photos.push(photo);
    }
  }
  return photos;
}

function balanceColumns(photos: readonly PhotoSlot[], count: number): PhotoSlot[][] {
  const columns = Array.from({ length: count }, () => ({
    items: [] as PhotoSlot[],
    height: 0,
  }));
  for (const photo of photos) {
    const shortest = columns.reduce((picked, column) =>
      column.height < picked.height ? column : picked,
    );
    shortest.items.push(photo);
    shortest.height += heightWeight(photo.ratio);
  }
  return columns.map((column) => column.items);
}

function heightWeight(ratio: string): number {
  const [width, height] = ratio.split('/').map((part) => Number(part.trim()));
  if (!width || !height) return 1;
  return height / width;
}
