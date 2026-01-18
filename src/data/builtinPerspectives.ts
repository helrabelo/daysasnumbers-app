import { Perspective } from '../types/perspective';
import { getDayOfYear, getDaysInYear, getWeekOfYear } from '../utils/dateUtils';

export function getBuiltinPerspectives(settings?: {
  birth_year?: number;
  expected_lifespan?: number;
}): Perspective[] {
  const now = new Date();
  const currentYear = now.getFullYear();
  const birthYear = settings?.birth_year ?? 1990;
  const lifespan = settings?.expected_lifespan ?? 80;
  const yearsLived = currentYear - birthYear;

  return [
    {
      id: 'your-year',
      user_id: null,
      type: 'time',
      title: 'Your Year',
      subtitle: `${getDayOfYear()} of ${getDaysInYear()} days`,
      description: 'Each square is a day. Watch your year unfold.',
      total: getDaysInYear(),
      filled: getDayOfYear(),
      computation: { type: 'days_this_year' },
      color_filled: '#FFFFFF',
      color_empty: '#2A2A2A',
      is_builtin: true,
      order: 0,
      created_at: '',
      updated_at: '',
    },
    {
      id: 'your-life',
      user_id: null,
      type: 'time',
      title: 'Your Life',
      subtitle: `${yearsLived} of ${lifespan} years`,
      description: 'Each square is a year. How will you fill the rest?',
      total: lifespan,
      filled: Math.min(yearsLived, lifespan),
      computation: {
        type: 'years_lived',
        birth_year: birthYear,
        expected_lifespan: lifespan,
      },
      color_filled: '#FFFFFF',
      color_empty: '#2A2A2A',
      is_builtin: true,
      order: 1,
      created_at: '',
      updated_at: '',
    },
    {
      id: 'your-week',
      user_id: null,
      type: 'time',
      title: 'Your Week',
      subtitle: `Week ${getWeekOfYear()} of 52`,
      description: 'Each square is a week. 52 chances each year.',
      total: 52,
      filled: getWeekOfYear(),
      computation: { type: 'weeks_this_year' },
      color_filled: '#FFFFFF',
      color_empty: '#2A2A2A',
      is_builtin: true,
      order: 2,
      created_at: '',
      updated_at: '',
    },
    {
      id: 'human-history',
      user_id: null,
      type: 'scale',
      title: 'Human History',
      subtitle: '10,000 years of civilization',
      description:
        'Each square is 100 years. Writing, cities, empires—all in this grid.',
      total: 100,
      filled: 100,
      color_filled: '#FFFFFF',
      color_empty: '#2A2A2A',
      is_builtin: true,
      order: 3,
      created_at: '',
      updated_at: '',
    },
    {
      id: 'earth-age',
      user_id: null,
      type: 'scale',
      title: "Earth's Story",
      subtitle: '4.5 billion years',
      description:
        'Each square is 45 million years. Humans appear in the last pixel.',
      total: 100,
      filled: 100,
      color_filled: '#FFFFFF',
      color_empty: '#2A2A2A',
      is_builtin: true,
      order: 4,
      created_at: '',
      updated_at: '',
    },
  ];
}
