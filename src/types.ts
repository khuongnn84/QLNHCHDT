export interface QuestionData {
  Code: string;
  NoiDungCauHoi: string;
  MucDoNhanThuc_Id: number;
  MucDoNhanThuc_Ten: string;
  SoDeXuatHien: number;
  TotalDe: number;
  TyLeXuatHien_Percent: number;
  SoLuotTraLoiDung: number;
  SoLuotTraLoiSai: number;
  TyLeTraLoiDung_Percent: number;
}

export interface DashboardStats {
  totalExams: number;
  totalExamsTrend: number;
  totalStudents: number;
  totalStudentsTrend: number;
  totalQuestions: number;
  totalQuestionsTrend: number;
  avgScore: number;
  avgScoreTrend: number;
  passRate: number;
  passRateTrend: number;
}

export interface DifficultyStat {
  range: string;
  count: number;
  percentage: number;
  color: string;
}

export interface CDRStat {
  cdrCode: string;
  name: string;
  questionCount: number;
  passRate: number;
}

export interface DistractorStat {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

export interface ScoreDistributionPoint {
  score: number;
  percentage: number;
  density: number;
}
