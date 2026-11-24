import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceData {
  private apiUrl = 'http://localhost:5001/api/v1.0';
  pageSize = 8;

  constructor(private http: HttpClient) { }

  // open + in-progress faults, joined with the bike's station
  getOpenFaults(page: number, issueType: string = '', status: string = '') {
    let url = `${this.apiUrl}/maintenance/open?pn=${page}&ps=${this.pageSize}`;
    if (issueType) url += `&issue_type=${issueType}`;
    if (status) url += `&status=${status}`;
    return this.http.get<any>(url);
  }

  getFault(reportId: string) {
    return this.http.get<any>(`${this.apiUrl}/maintenance/${reportId}`);
  }

  assignToMe(reportId: string) {
    return this.http.patch<any>(`${this.apiUrl}/maintenance/${reportId}/assign`, {});
  }

  resolve(reportId: string) {
    return this.http.patch<any>(`${this.apiUrl}/maintenance/${reportId}/resolve`, {});
  }

  // ---------- notes (sub-documents inside each report) ----------
  addNote(reportId: string, note: string) {
    return this.http.post<any>(`${this.apiUrl}/maintenance/${reportId}/notes`, { note });
  }

  editNote(reportId: string, noteId: string, note: string) {
    return this.http.put<any>(`${this.apiUrl}/maintenance/${reportId}/notes/${noteId}`, { note });
  }

  deleteNote(reportId: string, noteId: string) {
    return this.http.delete(`${this.apiUrl}/maintenance/${reportId}/notes/${noteId}`);
  }
  // resolved faults (history); mine = only the repairs I did
  getResolvedFaults(page: number, issueType: string = '', mine: boolean = false) {
    let url = `${this.apiUrl}/maintenance/resolved?pn=${page}&ps=${this.pageSize}`;
    if (issueType) url += `&issue_type=${issueType}`;
    if (mine) url += `&mine=true`;
    return this.http.get<any>(url);
  }
  // bikes with several faults in the last 90 days
  getRepeatFaults() {
    return this.http.get<any>(`${this.apiUrl}/admin/repeat-faults?min_reports=3&days=90`);
  }
}