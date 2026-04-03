
export enum AppTab {
  DASHBOARD = 'dashboard',
  ADMIN_USERS = 'admin_users',
  ADMIN_COURSES = 'admin_courses',
  BOOKING = 'booking',
  PROFILE = 'profile',
  VAULT = 'vault',
  CHECKIN = 'checkin',
  UPLOAD = 'upload',
  ROOM = 'room'
}

export interface DanceClass {
  id: string;
  name: string;
  instructor: string;
  time: string;
  date: string;
  image: string;
  category: string;
}

export interface VideoEntry {
  id: string;
  title: string;
  category: string;
  date: string;
  likes: number;
  comments: number;
  image: string;
}
