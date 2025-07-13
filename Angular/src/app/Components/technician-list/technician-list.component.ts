import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TechnicianService } from '../../Services/technician.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Technician } from '../../models/technician.model';
import { FindTechnicianTopbarComponent } from "../TopBar/find-technician-topbar/find-technician-topbar.component";

@Component({
  selector: 'app-technician-list',
  templateUrl: './technician-list.component.html',
  styleUrls: ['./technician-list.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, FindTechnicianTopbarComponent]
})
export class TechnicianListComponent implements OnInit {
  allTechnicians: Technician[] = [];
  technicians: Technician[] = [];
  isLoading: boolean = true;

  filters = {
    name: ''
  };

  jobCategories: string[] = ['Electrician', 'Plumber', 'Carpenter', 'HVAC', 'Painter', 'Others'];
  selectedCategory: string = '';

  constructor(
    private technicianService: TechnicianService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTechnicians();
  }

  loadTechnicians(): void {
    this.isLoading = true;
    this.technicianService.getAllTechnicians().subscribe({
      next: (technicians) => {
        this.allTechnicians = technicians;
        this.technicians = technicians;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load technicians:', err);
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    const name = this.filters.name.toLowerCase();

    this.technicians = this.allTechnicians.filter(tech => {
      const matchesName = !name || tech.full_name?.toLowerCase().includes(name);
      return matchesName && this.matchesCategory(tech);
    });
  }

  matchesCategory(tech: Technician): boolean {
    if (!this.selectedCategory) return true;

    const job = tech.job?.toLowerCase() || 'others';
    if (this.selectedCategory === 'Others') {
      return !this.jobCategories
        .slice(0, 5)
        .some(main => job.includes(main.toLowerCase()));
    }

    return job.includes(this.selectedCategory.toLowerCase());
  }

  applyCategoryFilter(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
  }

  clearCategoryFilter(): void {
    this.selectedCategory = '';
    this.applyFilters();
  }

  resetFilters(): void {
    this.filters = {
      name: ''
    };
    this.selectedCategory = '';
    this.applyFilters();
  }

  requestMaintenance(technician: Technician): void {
    this.router.navigate(['/tenant-dashboard/maintenance-request'], {
      state: {
        technician: technician,
        fromTechnicianList: true
      }
    });
  }
}
