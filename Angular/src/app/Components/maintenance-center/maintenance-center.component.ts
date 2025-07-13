import { Component, OnInit, signal } from '@angular/core';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MaintenanceTopbarComponent } from '../TopBar/maintenance-topbar/maintenance-topbar.component';
import { MaintenanceService } from '../../Services/maintenance.service';
export interface MaintenanceRequest {
  id: number;
  apartment_id?: number;
  apartment?: Apartment; // ✅ ADD THIS
  user_id?: number;
  technician_id?: number;
  technician?: Technician; // ✅ ADD THIS
  technician_name?: string; // You still need this for display
  problem_type?: string;
  problemType?: string;
  description: string;
  status: 'Pending' | 'Approved' | 'In Progress' | 'Completed' | 'Rejected' | 'Pending Confirmation';
  request_date?: string;
  createdAt?: string;
  apartmentNumber?: string;
  priority: 'Low' | 'Medium' | 'High';
  images?: string[] | any;
  response?: string;
  proposed_cost?: number;
  proposedCost?: number;
  proposed_duration?: string;
  proposedDuration?: string;
  cost_confirmed?: boolean;
  costConfirmed?: boolean;
  scheduled_date?: string;
  confirmation_date?: string;
  technician_response?: 'Pending' | 'Accepted' | 'Rejected';
}

interface Technician {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
}

interface Apartment {
  id: number;
  unit_number: string;
  location?: string;
  type?: string;
}



@Component({
  selector: 'app-maintenance-center',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    FormsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MaintenanceTopbarComponent
  ],
  templateUrl: './maintenance-center.component.html',
  styleUrls: ['./maintenance-center.component.css']
})
export class MaintenanceCenterComponent implements OnInit {
  userId = signal<string>('');
  maintenanceRequests = signal<MaintenanceRequest[]>([]);
  filteredRequests = signal<MaintenanceRequest[]>([]);
  loading = signal<boolean>(true);
  error = signal<string>('');
  apiBaseUrl = 'http://localhost:5000/api'; // Directly defined here instead of using environment

  statusFilter = signal<string>('All');
  priorityFilter = signal<string>('All');
  problemTypeFilter = signal<string>('All');

  statusOptions = ['All', 'Pending', 'Approved', 'In Progress', 'Completed', 'Rejected', 'Pending Confirmation'];
  priorityOptions = ['All', 'Low', 'Medium', 'High'];
  problemTypeOptions = ['All', 'plumbing', 'electrical', 'hvac', 'appliance', 'general'];

  constructor(
    private maintenanceService: MaintenanceService,
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}
requestDateSort = signal<'newest' | 'oldest'>('newest');

setDateSort(order: 'newest' | 'oldest') {
  this.requestDateSort.set(order);
  this.applyFilters();
}
  setStatusFilter(status: string) {
    this.statusFilter.set(status);
    this.applyFilters();
  }

  ngOnInit(): void {
    const userId = localStorage.getItem('user_id');
    if (userId) {
      this.userId.set(userId);
      this.fetchRequests();
    } else {
      this.error.set('Please login to view maintenance requests');
      this.loading.set(false);
      this.router.navigate(['/login']);
    }
  }

  truncateText(text: string, maxLength: number = 100): string {
    return text?.length > maxLength ? text.slice(0, maxLength) + '...' : text || '';
  }

  fetchRequests(): void {
    this.loading.set(true);
    this.error.set('');

    this.http.get<MaintenanceRequest[]>(`${this.apiBaseUrl}/maintenance-requests?user_id=${this.userId()}`)
      .subscribe({
        next: (data) => {
     const safeData = data.map(request => ({
  ...request,
  apartmentNumber: request.apartment?.unit_number || request.apartment_id?.toString() || 'N/A',
  problemType: request.problem_type || request.problemType || 'general',
  createdAt: request.request_date || request.createdAt || new Date().toISOString(),
  priority: request.priority || 'Medium',
  status: request.status || 'Pending',
  proposedCost: request.proposed_cost ?? request.proposedCost,
  proposedDuration: request.proposed_duration ?? request.proposedDuration,
  costConfirmed: request.cost_confirmed ?? request.costConfirmed ?? false,
  confirmation_date: request.confirmation_date ?? undefined,
  technician_name: request.technician?.name || '—'  // ✅ NEW LINE
}));

          // Debug: Uncomment to verify mapped data in console
          // console.log('Mapped Requests:', safeData);

          this.maintenanceRequests.set(safeData);
          this.applyFilters();
          this.loading.set(false);
        },
        error: (err) => {
          console.error('API error:', err);
          this.error.set(err.error?.message || err.message || 'Failed to load maintenance requests');
          this.loading.set(false);
        }
      });
  }

  applyFilters(): void {
    let filtered = this.maintenanceRequests();

    if (this.statusFilter() !== 'All') {
      filtered = filtered.filter(request => request.status === this.statusFilter());
    }
    if (this.priorityFilter() !== 'All') {
      filtered = filtered.filter(request => request.priority === this.priorityFilter());
    }
    if (this.problemTypeFilter() !== 'All') {
      filtered = filtered.filter(request =>
        (request.problemType || request.problem_type || 'general').toLowerCase() ===
        this.problemTypeFilter().toLowerCase()
      );
    }
    // Sort by date
if (this.requestDateSort() === 'newest') {
  filtered = filtered.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
} else {
  filtered = filtered.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
}


    this.filteredRequests.set(filtered);
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.statusFilter.set('All');
    this.priorityFilter.set('All');
    this.problemTypeFilter.set('All');
    this.applyFilters();
  }

  viewRequestDetails(request: MaintenanceRequest): void {
    if (!request?.id) return;
    this.router.navigate(['/tenant-dashboard/maintenance-request', request.id], {
      state: { requestData: request }
    });
  }

  goToDetails(requestId: number): void {
    if (!requestId) return;
    this.router.navigate(['/tenant-dashboard/maintenance-request', requestId]);
  }

  getStatusClass(status?: string): string {
    if (!status) return 'status-unknown';
    return `status-${status.toLowerCase().replace(' ', '-')}`;
  }

  getRequestIcon(problemType?: string): string {
    if (!problemType) return 'handyman';
    const iconMap: Record<string, string> = {
      'plumbing': 'plumbing',
      'electrical': 'electrical_services',
      'hvac': 'ac_unit',
      'appliance': 'kitchen',
      'general': 'handyman'
    };
    return iconMap[problemType.toLowerCase().trim()] ?? 'handyman';
  }

  goToNewRequest(): void {
    this.router.navigate(['/tenant-dashboard/maintenance-request']);
  }

  refreshRequests(): void {
    this.fetchRequests();
  }

  getPriorityClass(priority?: string): string {
    return priority?.toLowerCase() ?? 'medium';
  }

  submitProposal(request: MaintenanceRequest): void {
    if (!request.proposedCost || !request.confirmation_date) {
      alert('Please fill both cost and confirmation date');
      return;
    }

    this.http.put(`${this.apiBaseUrl}/maintenance-requests/${request.id}/propose`, {
      proposed_cost: request.proposedCost,
      confirmation_date: request.confirmation_date,
      status: 'Pending Confirmation'
    }).subscribe({
      next: () => {
        alert('Proposal submitted successfully');
        this.refreshRequests();
      },
      error: (err) => {
        console.error('Failed to submit proposal:', err);
        alert('Failed to submit proposal. Please try again.');
      }
    });
  }

  confirmProposal(request: MaintenanceRequest): void {
    if (!request.proposedCost || !request.confirmation_date) {
      alert('Please confirm both cost and date');
      return;
    }

    this.maintenanceService.confirmProposal(request.id, {
      cost_confirmed: true,
      confirmation_date: request.confirmation_date,
      status: 'Approved'
    }).subscribe({
      next: () => {
        alert('Proposal confirmed. Technician will contact you soon.');
        this.refreshRequests();
      },
      error: (err) => {
        console.error('Failed to confirm proposal:', err);
        alert('Failed to confirm proposal. Please try again.');
      }
    });
  }

  confirmCompletion(requestId: number) {
  this.http.patch(`http://localhost:5000/api/maintenance-requests/${requestId}`, {
    status: 'Completed',
    tenant_confirmed: true
  }).subscribe({
    next: () => {
      alert('Thank you! The request is now marked as completed.');
      this.refreshRequests();
    },
    error: err => {
      alert('Error confirming completion.');
    }
  });
}requests: any

  rejectProposal(request: MaintenanceRequest): void {
    const reason = prompt('Please specify why you are rejecting this prequests: any[];roposal:');
    if (reason === null || !reason.trim()) {
      alert('A rejection reason is required');
      return;
    }

    this.loading.set(true);
    this.maintenanceService.rejectProposal(request.id, reason).subscribe({
      next: () => {
        alert('Proposal rejected. The request has been returned to the pool for other technicians.');
        this.refreshRequests();
      },
      error: (err) => {
        console.error('Failed to reject proposal:', err);
        let errorMessage = 'Failed to reject proposal. Please try again.';
        if (err.status === 0) {
          errorMessage = 'Unable to connect to server. Please check your network connection.';
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        }
        alert(errorMessage);
        this.loading.set(false);
      }
    });
  }
}
