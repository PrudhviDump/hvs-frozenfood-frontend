import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BillService {
  private baseUrl = 'https://localhost:7038/api/bills';

  constructor(private http: HttpClient) {}

  createBill(payload: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload);
  }


  getBills(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }
}
