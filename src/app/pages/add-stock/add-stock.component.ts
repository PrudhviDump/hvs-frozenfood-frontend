import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { StockService } from '../../services/stock.service';
import { RefreshService } from '../../services/refresh.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-add-stock',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-stock.component.html'
})
export class AddStockComponent implements OnInit {

  products: any[] = [];

  stockForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private stockService: StockService,
    private refreshService: RefreshService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.stockForm = this.fb.group({
      totalAmountSpent: [0, [Validators.required, Validators.min(1)]],
      items: this.fb.array([])
    });

    this.loadProducts();
    this.addItem(); // start with one row
  }

  get items(): FormArray {
    return this.stockForm.get('items') as FormArray;
  }

  addItem() {
    this.items.push(
      this.fb.group({
        productId: ['', Validators.required],
        quantityKg: [0, [Validators.required, Validators.min(0.01)]]
      })
    );
  }

  removeItem(index: number) {
    this.items.removeAt(index);
  }

  loadProducts() {
    this.productService.getProducts().subscribe(res => {
      this.products = res;
    });
  }

  submit() {
    if (this.stockForm.invalid) {
      this.stockForm.markAllAsTouched();
      return;
    }

    const payload = this.stockForm.value;

    this.stockService.addStock(payload).subscribe({
      next: () => {
        alert('Stock added successfully');
        this.refreshService.triggerDashboardRefresh();
        //this.stockForm.reset();
        //this.items.clear();
        //this.addItem();
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        console.error(err);
        alert('Failed to add stock');
      }
    });
  }
}
