// bodegas.component.ts
import { Component, OnInit, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BodegaService, Bodega } from '../../services/bodegas';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-bodegas',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,

  ],
  templateUrl: './bodegas.html',
  styleUrls: ['./bodegas.css']
})
export class BodegasComponent implements OnInit {
  bodegas: Bodega[] = [];
  filteredBodegas: Bodega[] = [];
  loading = false;
  error = '';
  currentPage = 0;
  pageSize = 12;
  totalBodegas = 0;
  totalPages = 0;
  searchTerm = '';
  isScrolled = false;

  constructor(
    private bodegaService: BodegaService,
    @Inject(PLATFORM_ID) private platformId: any
  ) {}

  ngOnInit() {
    this.loadBodegas();
    if (isPlatformBrowser(this.platformId)) {
      this.checkScroll();
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.checkScroll();
    }
  }

  private checkScroll() {
    this.isScrolled = window.pageYOffset > 100;
  }

  // Cargar bodegas con manejo mejorado
  loadBodegas() {
    this.loading = true;
    this.error = '';

    this.bodegaService.getBodegas().subscribe({
      next: (bodegas) => {
        this.loading = false;
        this.bodegas = bodegas;
        this.filteredBodegas = bodegas;
        this.totalBodegas = bodegas.length;
        this.totalPages = Math.ceil(bodegas.length / this.pageSize);

        // Animación de entrada escalonada
        setTimeout(() => {
          this.animateCards();
        }, 100);
      },
      error: (error) => {
        this.loading = false;
        this.error = this.handleError(error);
        console.error('Error loading bodegas:', error);
      }
    });
  }

  // Buscar bodegas con debounce
  private searchTimeout: any;
  buscarBodegas(nombre: string) {
    this.searchTerm = nombre.trim();

    // Debounce para evitar muchas llamadas
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (this.searchTerm) {
        this.loading = true;
        this.bodegaService.buscarBodegasPorNombre(this.searchTerm).subscribe({
          next: (response) => {
            this.loading = false;
            this.filteredBodegas = response.content || response;
            this.totalBodegas = response.totalElements || this.filteredBodegas.length;
          },
          error: (error) => {
            this.loading = false;
            this.error = this.handleError(error);
          }
        });
      } else {
        this.filteredBodegas = this.bodegas;
        this.totalBodegas = this.bodegas.length;
      }
    }, 300);
  }

  // Animación de tarjetas
  private animateCards() {
    if (isPlatformBrowser(this.platformId)) {
      const cards = document.querySelectorAll('.hover-card');
      cards.forEach((card, index) => {
        (card as HTMLElement).style.animationDelay = `${index * 0.1}s`;
      });
    }
  }

  // Manejo de errores mejorado
  private handleError(error: any): string {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica tu conexión.';
    } else if (error.status === 404) {
      return 'No se encontraron bodegas en este momento.';
    } else if (error.status === 500) {
      return 'Error interno del servidor. Por favor, intenta más tarde.';
    } else if (error.status === 403) {
      return 'No tienes permisos para acceder a esta información.';
    } else {
      return error.error?.message || 'Ha ocurrido un error inesperado.';
    }
  }

  scrollToBodegas() {
    if (isPlatformBrowser(this.platformId)) {
      const element = document.getElementById('bodegas-reales');
      if (element) {
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
          inline: 'nearest'
        });
      }
    }
  }

  // Formatear fecha mejorado
  formatFecha(fecha: string): string {
    try {
      const date = new Date(fecha);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Fecha no disponible';
    }
  }

  // Navegación de páginas
  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.scrollToTop();
    }
  }

  prevPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.scrollToTop();
    }
  }

  private scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // Obtener bodegas paginadas para la página actual
  get paginatedBodegas(): Bodega[] {
    const startIndex = this.currentPage * this.pageSize;
    return this.filteredBodegas.slice(startIndex, startIndex + this.pageSize);
  }

  // Reiniciar búsqueda
  clearSearch(searchInput: HTMLInputElement) {
    searchInput.value = '';
    this.searchTerm = '';
    this.filteredBodegas = this.bodegas;
    this.totalBodegas = this.bodegas.length;
    this.currentPage = 0;
  }
}
