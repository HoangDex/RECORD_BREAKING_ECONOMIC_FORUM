export interface ForumSessionRecord {
  id: string;
  editionYear: number | null;
  title: string;
  subTitle: string;
  description: string;
  date: string;
  timeRange: string;
  room: string;
  speakerIds: string[];
  createdAt: string;
  updatedAt: string;
}
