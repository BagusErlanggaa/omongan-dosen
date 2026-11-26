export interface CourseOption {
  course: string
  lecturer: string
}

export const COURSES: CourseOption[] = [
  { course: 'Bahasa Indonesia', lecturer: 'Saridawati, S.E, M.M' },
  { course: 'Komunikasi Data', lecturer: 'ARIS MUNANDAR, S.Kom., M.T.I.' },
  { course: 'Lab. Pemrograman Dasar & Struktur Data', lecturer: 'ANJENG PUSPITA NINGRUM, S.KOM' },
  { course: 'Pemrograman Dasar & Struktur Data', lecturer: 'ANJENG PUSPITA NINGRUM, S.KOM' },
  { course: 'Pengantar Informatika', lecturer: 'Tugiman, S.KOM. M.KOM, IPM' },
  { course: 'Kalkulus', lecturer: 'NUR SUCAHYO, S.Si, MM' },
  { course: 'Pendidikan Kewarganegaraan / Bela Negara', lecturer: 'Jefri Rahmadian, S.Kom, M.Kom.' },
  { course: 'Bahasa Inggris 1', lecturer: 'SANTI SETIYANINGSIH' },
]

export const LECTURERS = [...new Set(COURSES.map(c => c.lecturer))]
