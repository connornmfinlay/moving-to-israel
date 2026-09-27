// Allowed values for the onboarding-answer columns of the profile table.
export type Occupation = 'work' | 'study' | 'neither';
/** 'family' is a legacy value: treated as having children, partner unknown. */
export type Household = 'alone' | 'partner' | 'partner-kids' | 'kids' | 'family';
export type PartnerStatus = 'also-aliyah' | 'israeli' | 'needs-visa';
export type CurrentHome = 'rent' | 'own' | 'family-home';
export type JobStatus = 'job-offer' | 'remote' | 'looking';
export type HebrewLevel = 'none' | 'basic' | 'conversational';

export function hasPartner(household: Household | null | undefined): boolean {
  return household === 'partner' || household === 'partner-kids';
}

export function hasChildren(household: Household | null | undefined): boolean {
  return household === 'partner-kids' || household === 'kids' || household === 'family';
}
