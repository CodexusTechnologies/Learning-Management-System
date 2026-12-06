/**
 * Marketing content for the public landing page.
 * Edit this file to change plans, prices and highlights without touching any component.
 * The prices below are placeholders, set them to match your commercial offer.
 */
export const PLANS = [
  {
    name: 'Starter',
    price: '$49',
    period: '/month',
    description: 'For independent creators launching their first academy.',
    features: ['Up to 500 active learners', 'Unlimited courses and lessons', 'Quizzes, assignments and certificates', 'Gamification and leaderboard', 'Email support'],
    cta: 'Start Free Trial',
  },
  {
    name: 'Professional',
    price: '$199',
    period: '/month',
    popular: true,
    description: 'For training companies and growing education brands.',
    features: ['Up to 5,000 active learners', 'Everything in Starter', 'Multiple instructors and grading workflows', 'Advanced analytics dashboards', 'Custom branding and domain', 'Priority support'],
    cta: 'Start Free Trial',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For universities, corporates and governments at scale.',
    features: ['Unlimited learners', 'Everything in Professional', 'Self hosted or private cloud', 'Single sign on and integrations', 'Dedicated success manager', 'Service level agreement'],
    cta: 'Talk to Sales',
  },
];
