import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InventoryService, InventoryItem } from '../../service/inventory';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './inventory.html',
  styleUrls: ['./inventory.css']
})
export class InventoryComponent implements OnInit {
  items: InventoryItem[] = [];
  loading = false;
  error = '';
  successMessage = '';
  isSubmitting = false;
  isEditMode = false;
  
  inventoryForm: FormGroup;

  constructor(
    private inventoryService: InventoryService,
    private fb: FormBuilder
  ) {
    this.inventoryForm = this.fb.group({
      productID: [0 ,[ Validators.required, Validators.min(0)]],
      productName: ['', [Validators.required, Validators.minLength(2)]],
      stockAvailable: [0, [Validators.required, Validators.min(0)]],
      reorderStock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.loading = true;
    this.error = '';
    
    this.inventoryService.getAllItems().subscribe({
      next: (data) => {
        this.items = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load inventory. Please check if the API is running.';
        this.loading = false;
        console.error('API Error:', err);
      }
    });
  }

  onSubmit(): void {
    if (this.inventoryForm.invalid) {
      return;
    }

    this.isSubmitting = true;
    const formData = this.inventoryForm.value;

    if (this.isEditMode) {
      // Update existing item
      this.inventoryService.updateItem(formData.productID, formData).subscribe({
        next: () => {
          this.successMessage = 'Product updated successfully!';
          this.loadInventory();
          this.resetForm();
        },
        error: (err) => {
          this.error = 'Failed to update product: ' + err.message;
          this.isSubmitting = false;
        }
      });
    } else {
      // Add new item
      this.inventoryService.addItem(formData).subscribe({
        next: () => {
          this.successMessage = 'Product added successfully!';
          this.loadInventory();
          this.resetForm();
        },
        error: (err) => {
          this.error = 'Failed to add product: ' + err.message;
          this.isSubmitting = false;
        }
      });
    }
  }

  editItem(item: InventoryItem): void {
    this.isEditMode = true;
    this.inventoryForm.patchValue({
      productID: item.productID,
      productName: item.productName,
      stockAvailable: item.stockAvailable,
      reorderStock: item.reorderStock
    });
    this.successMessage = 'Editing: ' + item.productName;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteItem(id: number, productName: string): void {
    if (confirm(`Are you sure you want to delete "${productName}"?`)) {
      this.inventoryService.deleteItem(id).subscribe({
        next: () => {
          this.successMessage = 'Product deleted successfully!';
          this.loadInventory();
        },
        error: (err) => {
          this.error = 'Failed to delete product: ' + err.message;
        }
      });
    }
  }

  adjustStock(id: number, amount: number): void {
    const item = this.items.find(i => i.productID === id);
    if (!item) return;

    const updatedItem = {
      ...item,
      stockAvailable: item.stockAvailable + amount
    };

    this.inventoryService.updateItem(id, updatedItem).subscribe({
      next: () => {
        this.successMessage = `Stock ${amount >= 0 ? 'increased' : 'decreased'} by ${Math.abs(amount)}`;
        this.loadInventory();
      },
      error: (err) => {
        this.error = 'Failed to adjust stock: ' + err.message;
      }
    });
  }

  resetForm(): void {
    this.inventoryForm.reset({
      productID: 0,
      productName: '',
      stockAvailable: 0,
      reorderStock: 0
    });
    this.isEditMode = false;
    this.successMessage = '';
    this.error = '';
  }

  getLowStockCount(): number {
    return this.items.filter(item => item.stockAvailable < item.reorderStock).length;
  }

  getTotalStock(): number {
    return this.items.reduce((total, item) => total + item.stockAvailable, 0);
  }
}