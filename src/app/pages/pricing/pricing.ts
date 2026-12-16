import { Component } from '@angular/core';
import { photos } from '../../shared/assets';
import { siteContent } from '../../shared/content';
import { PhotoFrame } from '../../shared/photo-frame/photo-frame';

@Component({
  selector: 'app-pricing',
  imports: [PhotoFrame],
  templateUrl: './pricing.html',
})
export class PricingPage {
  protected readonly copy = siteContent.pricing;
  protected readonly hero = photos.pricingHero;
}
