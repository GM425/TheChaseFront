import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Table } from '../models/table';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TablesService {
  private apiUrl = 'http://localhost:3000/tables';

  constructor(private http: HttpClient) {}

  getRoomsOpen(): Observable<Table[]> {
    return this.http.get<Table[]>(this.apiUrl);
  }
}
