import { CommonModule } from '@angular/common';
import { Component,Input } from '@angular/core';

@Component({
  selector: 'app-stock-table',
  standalone: true,

  imports:[CommonModule],templateUrl: './stock-table.component.html'
})
export class StockTableComponent {
  @Input() data: any[] = [];
   remaining(item: any) {
    return item.remaining ?? (item.receivedKg - item.soldKg);
  }

  getTotalReceived(): number {
    return this.data.reduce((sum, item) => sum + item.receivedKg, 0);
  }

  getTotalSold(): number {
    return this.data.reduce((sum, item) => sum + item.soldKg, 0);
  }

  getTotalRemaining(): number {
    return this.data.reduce((sum, item) => sum + this.remaining(item), 0);
  }
}
