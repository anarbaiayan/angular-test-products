import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Product, CATEGORIES } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonToggleModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatChipsModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent implements OnInit {
  allProducts = signal<Product[]>([]);
  loading = signal(true);

  searchQuery = signal('');
  selectedCategory = signal('');
  sortOrder = signal<'none' | 'asc' | 'desc'>('none');
  viewMode = signal<'grid' | 'table'>('grid');

  // Pagination
  pageIndex = signal(0);
  pageSize = signal(12);

  categories = CATEGORIES;

  displayedColumns = ['image', 'name', 'category', 'price', 'inStock', 'rating', 'actions'];

  filteredProducts = computed(() => {
    let products = this.allProducts();

    // Filter by search
    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      products = products.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }

    // Filter by category
    const cat = this.selectedCategory();
    if (cat) {
      products = products.filter((p) => p.category === cat);
    }

    // Sort
    const order = this.sortOrder();
    if (order === 'asc') {
      products = [...products].sort((a, b) => a.price - b.price);
    } else if (order === 'desc') {
      products = [...products].sort((a, b) => b.price - a.price);
    }

    return products;
  });

  paginatedProducts = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredProducts().slice(start, start + this.pageSize());
  });

  totalFiltered = computed(() => this.filteredProducts().length);

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe((products) => {
      this.allProducts.set(products);
      this.loading.set(false);
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    this.pageIndex.set(0);
  }

  onCategoryChange(value: string): void {
    this.selectedCategory.set(value);
    this.pageIndex.set(0);
  }

  onSortChange(value: 'none' | 'asc' | 'desc'): void {
    this.sortOrder.set(value);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  getStars(rating: number): number[] {
    return Array(Math.round(rating)).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    return Array(5 - Math.round(rating)).fill(0);
  }

  formatPrice(price: number): string {
    return price.toLocaleString('ru-RU') + ' ₽';
  }
}
