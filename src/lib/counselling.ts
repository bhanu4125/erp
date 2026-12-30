export interface CounsellorProfile {
  name: string;
  department: string;
  email: string;
  cabin: string;
}

/** Assigned faculty counsellor shown on the COUNSELLING tab and used for new session requests. */
export const COUNSELLOR_PROFILE: CounsellorProfile = {
  name: "Dr. K. Sravani",
  department: "Computer Science and Engineering",
  email: "sravani.k@vvit.net",
  cabin: "Room 304, CSE Block",
};

export interface OfficeHour {
  day: string;
  time: string;
}

export const COUNSELLOR_OFFICE_HOURS: OfficeHour[] = [
  { day: "Monday", time: "3:00 PM – 4:00 PM" },
  { day: "Wednesday", time: "3:00 PM – 4:00 PM" },
  { day: "Friday", time: "11:00 AM – 12:00 PM" },
];
