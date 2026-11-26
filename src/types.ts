export interface Note {
  id: string; course_name: string; lecturer_name: string; meeting_date: string; meeting_number: number
  title: string; summary: string; discussion: string; important_points: string
  assignment: string | null; assignment_deadline: string | null; announcement: string | null
  attachment_url: string | null; status: 'draft' | 'published'
  created_at: string; updated_at: string; created_by: string
}
export const fmtDate = (d: string) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
export const stripHtml = (h: string) => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ')
