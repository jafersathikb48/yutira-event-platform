import { sanitizeRecord } from '@/lib/exportSanitize';

// One row per registration, joined with the participant's paper submission.
// Shared by the CSV and Excel exports so both carry the same columns and both
// neutralise spreadsheet formulas in participant-supplied text.
export function buildRegistrationRows(users, papers) {
  const paperById = new Map(papers.map((p) => [p.yutiraId, p]));

  return users.map((u) => {
    const paper = u.yutiraId ? paperById.get(u.yutiraId) : undefined;
    return sanitizeRecord({
      yutiraId: u.yutiraId || '',
      name: u.name,
      email: u.email,
      phone: u.phone,
      college: u.college,
      department: u.department,
      year: u.year,
      isPSG: u.isPSG,
      emailVerified: u.emailVerified,
      generalSelected: u.general?.selected,
      generalPayment: u.general?.paymentStatus,
      workshopSelected: u.workshop?.selected,
      workshopPayment: u.workshop?.paymentStatus,
      attendanceDay1: u.attendance?.day1,
      attendanceDay2: u.attendance?.day2,
      paperTitle: paper?.title || '',
      paperStatus: paper?.status || '',
      paperPdfUrl: paper?.pdfUrl || '',
      createdAt: u.createdAt
    });
  });
}
