import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { StockService } from '../../services/stock.service';
import { BillService } from '../../services/bill.service';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-sell-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sell-product.component.html',
})
export class SellProductComponent implements OnInit {

  products: any[] = [];

  billForm = this.fb.group({
    items: this.fb.array([])
  });

  constructor(
    private fb: FormBuilder,
    private stockService: StockService,
    private billService: BillService
  ) {}

  ngOnInit(): void {
    this.loadStock();
  }

  get items(): FormArray {
    return this.billForm.get('items') as FormArray;
  }

  loadStock() {
    this.stockService.getStockBalance().subscribe(res => {
      this.products = res;
      this.items.clear();

      res.forEach(p => {
        this.items.push(
          this.fb.group({
            productId: [p.productId],
            productName: [p.productName],
            availableKg: [p.availableKg],
            quantityKg: [0, [Validators.min(0)]],
            pricePerKg: [0, [Validators.min(0)]],
            total: [{ value: 0, disabled: true }]
          })
        );
      });

      this.items.valueChanges.subscribe(() => this.calculateTotals());
    });
  }

  calculateTotals() {
    this.items.controls.forEach(ctrl => {
      const qty = ctrl.get('quantityKg')?.value || 0;
      const price = ctrl.get('pricePerKg')?.value || 0;
      ctrl.get('total')?.setValue(qty * price, { emitEvent: false });
    });
  }

  getGrandTotal(): number {
    return this.items.controls.reduce(
      (sum, c) => sum + (c.get('total')?.value || 0),
      0
    );
  }

  submitBill() {
    const items = this.items.controls
      .filter(c => c.get('quantityKg')?.value > 0)
      .map(c => ({
        productId: c.get('productId')?.value,
        description: c.get('productName')?.value,
        quantityKg: c.get('quantityKg')?.value,
        pricePerKg: c.get('pricePerKg')?.value,
        discountPercent: 0
      }));

    if (items.length === 0) {
      alert('Enter quantity for at least one product');
      return;
    }

    const payload = {
      restaurantName: 'Lucky Restaurant',
      invoiceDate: new Date().toISOString(),
      items
    };

    this.billService.createBill(payload).subscribe({
      next: bill => {
        this.generateInvoicePDF(bill);
        alert('Bill created & invoice downloaded');
        this.billForm.reset();
        this.loadStock();
      },
      error: err => console.error(err)
    });
  }

 generateInvoicePDF(bill: any) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 15;

  // ===== TOP RIGHT HEADER =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('REGULAR INVOICE', pageWidth - 15, y, { align: 'right' });

  y += 5;
  doc.line(pageWidth - 70, y, pageWidth - 15, y);

  doc.setFont('helvetica', 'normal');
  y += 6;
  doc.setFontSize(10);
  doc.text('HVS BHIMAVARAM FROZEN FOOD', pageWidth - 15, y, { align: 'right' });
  y += 5;
  doc.text('HNo, 1-4-181/1/27, Reddy Enclave Temple', pageWidth - 15, y, { align: 'right' });
  y += 5;
  doc.text('Alwal', pageWidth - 15, y, { align: 'right' });
  y += 5;
  doc.text('Hyderabad, Telangana, 500010', pageWidth - 15, y, { align: 'right' });
  y += 5;
  doc.text('India', pageWidth - 15, y, { align: 'right' });

  y += 5;
  doc.line(pageWidth - 70, y, pageWidth - 15, y);

  // ===== INVOICE META =====
  const invoiceDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(invoiceDate.getDate() + 7);

  y += 8;
  doc.text(`Invoice Date : ${invoiceDate.toLocaleDateString()}`, pageWidth - 15, y, { align: 'right' });
  y += 5;
  doc.text(`Invoice No   : ${bill.invoiceNumber}`, pageWidth - 15, y, { align: 'right' });
  y += 5;
  doc.text(`Due Date     : ${dueDate.toLocaleDateString()}`, pageWidth - 15, y, { align: 'right' });

  // ===== RESTAURANT =====
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(bill.restaurantName, 15, y);
  doc.setFont('helvetica', 'normal');

  // ===== TABLE =====
  y += 6;

  const tableData = bill.items.map((i: any) => {
    const gross = i.quantityKg * i.pricePerKg;
    const discount = gross * (i.discountPercent / 100);
    const net = gross - discount;

    return [
      i.description,
      i.pricePerKg.toFixed(2),
      i.quantityKg,
      `${i.discountPercent}%`,
      net.toFixed(2)
    ];
  });

  autoTable(doc, {
    startY: y,
    head: [['Description', 'Price', 'Qty', 'Discount', 'Amount']],
    body: tableData,
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fontStyle: 'bold' }
  });

  const finalY = (doc as any).lastAutoTable.finalY;

  const grandTotal = bill.items.reduce(
    (sum: number, i: any) =>
      sum + (i.quantityKg * i.pricePerKg) -
      (i.quantityKg * i.pricePerKg * (i.discountPercent / 100)),
    0
  );

  doc.line(130, finalY + 4, pageWidth - 15, finalY + 4);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total : ₹ ${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, pageWidth - 15, finalY + 10, { align: 'right' });
  doc.setFont('helvetica', 'normal');

  // ===== PAYMENT INFO =====
  let py = finalY + 22;
  doc.text('PAYMENT INFORMATION', pageWidth - 15, py, { align: 'right' });
  py += 5;
  doc.text(`Invoice number: ${bill.invoiceNumber}`, pageWidth - 15, py, { align: 'right' });
  py += 5;
  doc.text(`Amount (INR): ₹ ${grandTotal.toFixed(2)}`, pageWidth - 15, py, { align: 'right' });
  py += 5;
  doc.text('Please add the invoice number to the payment transfer!', pageWidth - 15, py, { align: 'right' });

  py += 7;
  doc.text('Bank account name: Bantu Daniel', pageWidth - 15, py, { align: 'right' });
  py += 5;
  doc.text('Bank account number: 240810100044250', pageWidth - 15, py, { align: 'right' });
  py += 5;
  doc.text('Bank name: Union Bank of India', pageWidth - 15, py, { align: 'right' });
  py += 5;
  doc.text('IFSC: UBIN0824089', pageWidth - 15, py, { align: 'right' });

  // ===== FOOTER =====
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text(
    'HVS BHIMAVARAM FROZEN FOOD • India • danielvamshi4@gmail.com • 08074973667',
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  doc.save(`Invoice_${bill.invoiceNumber}.pdf`);
}


}
