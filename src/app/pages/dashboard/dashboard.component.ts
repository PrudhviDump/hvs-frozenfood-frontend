import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';

import { ProductService } from '../../services/product.service';
import { StockService } from '../../services/stock.service';
import { BillService } from '../../services/bill.service';

import { SummaryCardsComponent } from './summary-cards/summary-cards.component';
import { StockTableComponent } from './stock-table/stock-table.component';
import { RefreshService } from '../../services/refresh.service';


/* 👇 ADD THIS (do NOT replace anything) */
interface DashboardStock {
  productId: string;
  productName: string;
  categoryName: string;
  receivedKg: number;
  soldKg: number;
  balanceKg: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [SummaryCardsComponent, StockTableComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {

  dashboardStock: DashboardStock[] = [];

  totalProducts = 0;
  totalReceivedKg = 0;
  totalSoldKg = 0;
  totalBalanceKg = 0;

  constructor(
    private productService: ProductService,
    private stockService: StockService,
    private billService: BillService,
    private refreshService: RefreshService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
    this.refreshService.refreshDashboard$.subscribe(() => {
    this.loadDashboardData();})
  }

  loadDashboardData() {

  forkJoin({
    products: this.productService.getProducts(),
    stockEntries: this.stockService.getStockEntries(),
    bills: this.billService.getBills()
  }).subscribe(({ products, stockEntries, bills }) => {

    this.totalProducts = products.length;

    // 🔹 FLATTEN ONCE (IMPORTANT)
    const allStockItems = stockEntries.flatMap(se => se.items);
    const allBillItems = bills.flatMap(b => b.items);

    // ✅ SUMMARY TOTALS (from raw data)
    //this.totalReceivedKg = allStockItems.reduce(
     // (sum, i) => sum + i.quantityKg,
      //0
    //);

    //this.totalSoldKg = allBillItems.reduce(
     // (sum, i) => sum + i.quantityKg,
      //0
    //);

    //this.totalBalanceKg = this.totalReceivedKg - this.totalSoldKg;

    // ✅ TABLE DATA (per product)
    this.dashboardStock = products.map(product => {

      const receivedKg = allStockItems
        .filter(i => i.productId === product.id)
        .reduce((sum, i) => sum + i.quantityKg, 0);

      const soldKg = allBillItems
        .filter(i => i.productId === product.id)
        .reduce((sum, i) => sum + i.quantityKg, 0);

      return {
        productId: product.id,
        productName: product.name,
        categoryName: product.categoryName,
        receivedKg,
        soldKg,
        balanceKg: receivedKg - soldKg
      };
    });
  });
}

}



