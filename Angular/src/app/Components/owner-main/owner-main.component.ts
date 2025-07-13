import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { DashboardTopbarComponent } from "../TopBar/dashboard-topbar/dashboard-topbar.component";

@Component({
  selector: 'app-owner-main',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule, DashboardTopbarComponent],
  templateUrl: './owner-main.component.html',
  styleUrls: ['./owner-main.component.css']
})
export class OwnerMainComponent implements OnInit {
  totalDueAmount       = 0;
  totalOverdueAmount   = 0;
  totalCompletedAmount = 0;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any>('http://localhost:5000/payments').subscribe(data => {
      // assume data.due, data.overdue, data.completed arrays as before
      this.totalDueAmount       = data.due      .reduce((sum: number, p: any) => sum + p.amount, 0);
      this.totalOverdueAmount   = data.overdue  .reduce((sum: number, p: any) => sum + p.amount, 0);
      this.totalCompletedAmount = data.completed.reduce((sum: number, p: any) => sum + p.amount, 0);
    });
  }
}
