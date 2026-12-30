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
