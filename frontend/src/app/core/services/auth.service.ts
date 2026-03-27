import { Injectable, computed, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AuthResponse, AuthUser } from '../models/app.models';
import { API_BASE_URL } from '../config/api.config';

const TOKEN_KEY = 'kidney-clarity.mean.token';
const USER_KEY = 'kidney-clarity.mean.user';
const MOCK_USERS_KEY = 'kidney-clarity.mean.mock-users';

type StoredUser = {
  id: string;
  name: string;
  email: string;
  password: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${API_BASE_URL}/auth`;
  private readonly userSignal = signal<AuthUser | null>(this.readStoredUser());
  readonly user = computed(() => this.userSignal());
  readonly isAuthenticated = computed(() => !!this.userSignal() && !!this.getToken());

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  register(payload: { name: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, payload).pipe(
      tap((response) => this.storeSession(response)),
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 0) {
          return throwError(() => error);
        }

        const users = this.getMockUsers();
        const email = payload.email.trim().toLowerCase();
        const existing = users.find((user) => user.email === email);

        if (existing) {
          return throwError(() => new HttpErrorResponse({
            status: 400,
            error: { message: 'User already exists with this email.' },
          }));
        }

        const response: AuthResponse = {
          token: `mock-token-${Date.now()}`,
          user: {
            id: `mock-${Date.now()}`,
            name: payload.name.trim(),
            email,
          },
        };

        users.push({
          ...response.user,
          password: payload.password,
        });
        localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
        this.storeSession(response);

        return of(response);
      }),
    );
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, payload).pipe(
      tap((response) => this.storeSession(response)),
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 0) {
          return throwError(() => error);
        }

        const email = payload.email.trim().toLowerCase();
        const user = this.getMockUsers().find(
          (item) => item.email === email && item.password === payload.password,
        );

        if (!user) {
          return throwError(() => new HttpErrorResponse({
            status: 401,
            error: { message: 'Invalid email or password.' },
          }));
        }

        const response: AuthResponse = {
          token: `mock-token-${user.id}`,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        };

        this.storeSession(response);
        return of(response);
      }),
    );
  }

  profile() {
    return this.http.get<{ user: AuthUser }>(`${this.apiUrl}/profile`).pipe(
      tap((response) => {
        localStorage.setItem(USER_KEY, JSON.stringify(response.user));
        this.userSignal.set(response.user);
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 0) {
          return throwError(() => error);
        }

        const user = this.readStoredUser();
        if (!user) {
          return throwError(() => error);
        }

        return of({ user });
      }),
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSignal.set(null);
    void this.router.navigate(['/login']);
  }

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  private storeSession(response: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    this.userSignal.set(response.user);
  }

  private readStoredUser() {
    const raw = localStorage.getItem(USER_KEY);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  private getMockUsers(): StoredUser[] {
    const raw = localStorage.getItem(MOCK_USERS_KEY);

    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as StoredUser[];
    } catch {
      return [];
    }
  }
}
