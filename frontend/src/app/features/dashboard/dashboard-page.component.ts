import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AnalysisRecord, AuthUser } from '../../core/models/app.models';
import { AnalysisService } from '../../core/services/analysis.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css',
})
export class DashboardPageComponent implements OnInit {
  readonly user = signal<AuthUser | null>(null);
  readonly history = signal<AnalysisRecord[]>([]);
  readonly latest = signal<AnalysisRecord | null>(null);
  readonly status = signal('Loading dashboard...');
  readonly uploading = signal(false);
  readonly previewUrl = signal('');
  readonly selectedFile = signal<File | null>(null);

  constructor(
    private readonly authService: AuthService,
    private readonly analysisService: AnalysisService,
    private readonly router: Router,
  ) {}

  ngOnInit() {
    this.user.set(this.authService.user());
    this.loadProfileAndHistory();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);

    if (!file) {
      this.previewUrl.set('');
      return;
    }

    this.previewUrl.set(URL.createObjectURL(file));
    this.status.set('');
  }

  uploadAndAnalyze() {
    const file = this.selectedFile();

    if (!file) {
      this.status.set('Please select an image before uploading.');
      return;
    }

    this.uploading.set(true);
    this.status.set('');

    this.analysisService
      .uploadAndAnalyze(file)
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({
        next: ({ analysis }) => {
          this.latest.set(analysis);
          this.history.set([analysis, ...this.history()]);
          this.status.set('Analysis saved successfully.');
        },
        error: (error) => {
          this.status.set(error?.error?.message || 'Upload failed.');
        },
      });
  }

  logout() {
    this.authService.logout();
  }

  private loadProfileAndHistory() {
    this.authService.profile().subscribe({
      next: ({ user }) => {
        this.user.set(user);
        this.analysisService.getHistory().subscribe({
          next: ({ analyses }) => {
            this.history.set(analyses);
            this.latest.set(analyses[0] ?? null);
            this.status.set('');
          },
          error: (error) => {
            this.status.set(error?.error?.message || 'Unable to load history.');
          },
        });
      },
      error: () => {
        void this.router.navigate(['/login']);
      },
    });
  }
}
