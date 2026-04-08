import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GameEngineService {
  private apiUrl = 'http://localhost:8080/api/game';

  constructor(private http: HttpClient) { }

  startLevel1(): Observable<any> {
    return this.http.post(`${this.apiUrl}/start`, {}, { responseType: 'text' });
  }

  executeSql(query: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/execute`, { query: query });
  }
}