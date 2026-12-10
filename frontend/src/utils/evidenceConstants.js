export const EVIDENCE_TYPES = [
  { value: 'github_repo', label: 'GitHub Repository' },
  { value: 'live_demo', label: 'Live Deployed Project' },
  { value: 'project', label: 'Completed Project' },
  { value: 'certification', label: 'Course / Certification' },
  { value: 'course', label: 'Structured Coursework' },
  { value: 'assignment', label: 'Practical Assignment' },
  { value: 'written_work', label: 'Written Summary / Technical Notes' },
  { value: 'other', label: 'Other Evidence' },
];

export const EVIDENCE_TYPE_LABELS = Object.fromEntries(
  EVIDENCE_TYPES.map((t) => [t.value, t.label])
);

export const SOURCE_KIND_LABELS = {
  self_reported: 'Self-Reported',
  uploaded_file: 'Uploaded Attachment',
  external_link: 'External Verifiable Link',
};
