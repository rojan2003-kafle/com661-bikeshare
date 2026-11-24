import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class FaultData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // rider reports a problem - the API takes the bike out of service straight away
  report(bikeId: string, issueType: string, description: string) {
    return this.http.post<any>(`${this.apiUrl}/maintenance/report`,
                               { bike_id: bikeId, issue_type: issueType, description: description });
  }
}