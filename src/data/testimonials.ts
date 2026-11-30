/**
 * PLACEHOLDER testimonials: written as examples, not real reviews.
 * Replace with real reviewer feedback (with permission) before launch.
 * TODO(db): load approved feedback from the database.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: 'Lightning rounds fixed my RFBT recall.',
    name: 'Sample Reviewer',
    role: 'CPALE candidate',
  },
  {
    quote: 'The mistakes pool found my AFAR weak spots.',
    name: 'Sample Reviewer',
    role: 'CPALE candidate',
  },
  {
    quote: 'Studying by topic made TAX manageable.',
    name: 'Sample Reviewer',
    role: 'CPALE candidate',
  },
];
