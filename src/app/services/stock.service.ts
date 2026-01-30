import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StockService {

  private stockEntryUrl = 'https://localhost:7038/api/stockentries';
  private stockBalanceUrl = 'https://localhost:7038/api/stock/balance';

  constructor(private http: HttpClient) {}

  // For stock entry history (admin view if needed)
  getStockEntries(): Observable<any[]> {
    return this.http.get<any[]>(this.stockEntryUrl);
  }

  // ✅ THIS IS WHAT SELL / BILL PAGE NEEDS
  getStockBalance(): Observable<any[]> {
    return this.http.get<any[]>(this.stockBalanceUrl);
  }

  addStock(payload: {
    items: { productId: string; quantityKg: number }[];
    totalAmountSpent: number;
  }) {
    return this.http.post(this.stockEntryUrl, payload);
  }
}


