import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full' },
  {
    path: '',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component')
        .then(m => m.DashboardComponent)
  },
  {
    path: 'add-stock',
    loadComponent: () =>
      import('./pages/add-stock/add-stock.component')
        .then(m => m.AddStockComponent)
  },
  {
    path: 'create-bill',
    loadComponent: () =>
      import('./pages/sell-product/sell-product.component')
        .then(m => m.SellProductComponent)
  }

];
