import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AnalysisRecord } from '../models/app.models';
import { API_BASE_URL } from '../config/api.config';

const MOCK_ANALYSES_KEY = 'kidney-clarity.mean.mock-analyses';

@Injectable({ providedIn: 'root' })
export class AnalysisService {
  private readonly apiUrl = `${API_BASE_URL}/analysis`;

  constructor(private readonly http: HttpClient) {}

  uploadAndAnalyze(file: File): Observable<{ analysis: AnalysisRecord }> {
    const formData = new FormData();
    formData.append('image', file);

    return this.http.post<{ analysis: AnalysisRecord }>(this.apiUrl, formData).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 0) {
          return throwError(() => error);
        }

        const analysis = this.buildMockAnalysis(file);
        const analyses = [analysis, ...this.getMockAnalyses()];
        localStorage.setItem(MOCK_ANALYSES_KEY, JSON.stringify(analyses));
        return of({ analysis });
      }),
    );
  }

  getHistory(): Observable<{ analyses: AnalysisRecord[] }> {
    return this.http.get<{ analyses: AnalysisRecord[] }>(`${this.apiUrl}/history`).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 0) {
          return throwError(() => error);
        }

        return of({ analyses: this.getMockAnalyses() });
      }),
    );
  }

  private getMockAnalyses(): AnalysisRecord[] {
    const raw = localStorage.getItem(MOCK_ANALYSES_KEY);

    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as AnalysisRecord[];
    } catch {
      return [];
    }
  }

  private buildMockAnalysis(file: File): AnalysisRecord {
    const value = file.name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const detected = value % 3 !== 0;

    return {
      _id: `mock-analysis-${Date.now()}`,
      imageName: file.name,
      imageUrl: URL.createObjectURL(file),
      imageMimeType: file.type || 'image/png',
      imageSize: file.size,
      detected,
      confidence: detected ? 84 + (value % 10) : 91 + (value % 6),
      stoneSize: detected ? `${3 + (value % 8)} mm` : 'None',
      stoneLocation: detected ? 'Left Kidney - Lower Pole' : 'No visible stone',
      stoneType: detected ? 'Calcium Oxalate' : 'Not applicable',
      recommendation: detected
        ? 'Mock mode: consult a urologist and confirm with detailed imaging.'
        : 'Mock mode: no urgent finding detected in this sample analysis.',
      createdAt: new Date().toISOString(),
    };
  }
}
