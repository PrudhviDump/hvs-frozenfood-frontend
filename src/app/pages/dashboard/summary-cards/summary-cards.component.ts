import { Component,Input } from '@angular/core';

@Component({
  selector: 'app-summary-cards',
  standalone: true,
  templateUrl: './summary-cards.component.html'
})
export class SummaryCardsComponent {
  @Input() totalProducts = 0;
  @Input() receivedKg = 0;
  @Input() soldKg = 0;
  @Input() balanceKg = 0;
}

