/** @jest-environment node */
import { newPlanTasks } from '../src/plan/diff';
import { addDays, generatePlan, matches } from '../src/plan/generate';
import { CATEGORIES, TEMPLATES, type PlanProfile } from '../src/plan/templates';

const ids = (profile: PlanProfile) => generatePlan(profile).map((t) => t.templateId);

describe('templates', () => {
  it('have unique ids and known categories', () => {
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
    for (const t of TEMPLATES) expect(CATEGORIES).toContain(t.category);
  });

  it('cover every category', () => {
    expect(new Set(TEMPLATES.map((t) => t.category))).toEqual(new Set(CATEGORIES));
  });
});

describe('matches', () => {
  it('treats unanswered fields as not matching', () => {
    expect(matches({ hasPets: true }, {})).toBe(false);
    expect(matches({ hasPets: false }, {})).toBe(false);
    expect(matches(undefined, {})).toBe(true);
  });

  it('notAliyah holds unless aliyah was answered yes', () => {
    expect(matches({ notAliyah: true }, {})).toBe(true);
    expect(matches({ notAliyah: true }, { makingAliyah: null })).toBe(true);
    expect(matches({ notAliyah: true }, { makingAliyah: false })).toBe(true);
    expect(matches({ notAliyah: true }, { makingAliyah: true })).toBe(false);
  });

  it('matches occupation lists and city presence', () => {
    expect(matches({ occupation: ['work', 'study'] }, { occupation: 'study' })).toBe(true);
    expect(matches({ occupation: ['work'] }, { occupation: 'neither' })).toBe(false);
    expect(matches({ hasCity: true }, { destinationCity: '  ' })).toBe(false);
    expect(matches({ hasCity: false }, { destinationCity: null })).toBe(true);
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2027-01-15', -30)).toBe('2026-12-16');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });
});

describe('generatePlan', () => {
  it('aliyah with pets and shipping to Jerusalem', () => {
    const plan = generatePlan({
      moveDate: '2027-06-01', destinationCity: 'Jerusalem', makingAliyah: true, hasPets: true,
      shipping: true, household: 'alone', occupation: 'work',
    });
    const got = plan.map((t) => t.templateId);
    expect(got).toEqual(expect.arrayContaining([
      'aliyah-application', 'teudat-zehut', 'kupat-holim', 'pet-import', 'pet-vet', 'shipping-quotes', 'job-search',
    ]));
    expect(got).not.toContain('entry-visa');
    expect(got).not.toContain('school-records');
    expect(got).not.toContain('choose-city');

    const pets = plan.find((t) => t.templateId === 'pet-import')!;
    expect(pets.category).toBe('packing');
    expect(pets.deadline).toBe('2027-02-01');
    expect(pets.subtasks.length).toBeGreaterThan(0);
    expect(pets.links.length).toBeGreaterThan(0);
    expect(plan.find((t) => t.templateId === 'research-city')!.title).toBe('Research neighbourhoods in Jerusalem');
  });

  it('student moving alone without aliyah', () => {
    const got = ids({ moveDate: '2026-10-01', occupation: 'study', makingAliyah: false, household: 'alone', hasPets: false, shipping: false });
    expect(got).toEqual(expect.arrayContaining(['student-visa', 'enrol', 'entry-visa', 'private-insurance', 'choose-city']));
    for (const id of ['aliyah-application', 'pet-import', 'shipping-quotes', 'job-search', 'register-school', 'ulpan']) {
      expect(got).not.toContain(id);
    }
  });

  it('skipped aliyah question keeps generic visa, housing, health and flight tasks', () => {
    for (const makingAliyah of [null, undefined]) {
      const got = ids({ moveDate: '2027-03-01', makingAliyah });
      expect(got).toEqual(expect.arrayContaining(['entry-visa', 'temporary-housing', 'private-insurance', 'book-flight']));
      for (const id of ['aliyah-application', 'aliyah-visa', 'absorption-housing', 'kupat-holim', 'student-visa']) {
        expect(got).not.toContain(id);
      }
    }
  });

  it('family adds school tasks', () => {
    const plan = generatePlan({ moveDate: '2027-08-01', household: 'family' });
    const school = plan.find((t) => t.templateId === 'register-school')!;
    expect(school.title).toBe('Register children at school or gan in your new city');
    expect(school.deadline).toBe('2027-08-15');
    expect(plan.map((t) => t.templateId)).toContain('school-records');
  });

  it('household with children adds school tasks; partner-only and alone do not', () => {
    for (const household of ['kids', 'partner-kids'] as const) {
      expect(ids({ moveDate: '2027-08-01', household })).toEqual(expect.arrayContaining(['school-records', 'register-school']));
    }
    for (const household of ['alone', 'partner', null] as const) {
      const got = ids({ moveDate: '2027-08-01', household });
      expect(got).not.toContain('school-records');
      expect(got).not.toContain('register-school');
    }
  });

  const PARTNER_IDS = ['partner-aliyah', 'partner-visa', 'partner-israeli', 'partner-work'];

  it('partner status adds the matching immigration task, only when a partner is coming', () => {
    const cases = [['also-aliyah', 'partner-aliyah'], ['needs-visa', 'partner-visa'], ['israeli', 'partner-israeli']] as const;
    for (const [partnerStatus, expected] of cases) {
      for (const household of ['partner', 'partner-kids'] as const) {
        const got = ids({ moveDate: '2027-03-01', household, partnerStatus });
        expect(got).toEqual(expect.arrayContaining([expected, 'partner-work']));
        expect(got.filter((id) => PARTNER_IDS.includes(id))).toHaveLength(2);
      }
      for (const household of ['alone', 'kids', 'family', null] as const) {
        const got = ids({ moveDate: '2027-03-01', household, partnerStatus });
        expect(got.filter((id) => PARTNER_IDS.includes(id))).toEqual([]);
      }
    }
    expect(ids({ moveDate: '2027-03-01', household: 'partner' }).filter((id) => PARTNER_IDS.includes(id))).toEqual(['partner-work']);
  });

  const HOME_IDS = ['current-lease', 'end-of-tenancy', 'sell-or-let', 'mortgage-insurer', 'family-home'];

  it('current home picks the move-out tasks', () => {
    const home = (currentHome: PlanProfile['currentHome']) =>
      ids({ moveDate: '2027-03-01', currentHome }).filter((id) => HOME_IDS.includes(id)).sort();
    expect(home('rent')).toEqual(['current-lease', 'end-of-tenancy']);
    expect(home('own')).toEqual(['mortgage-insurer', 'sell-or-let']);
    expect(home('family-home')).toEqual(['family-home']);
    expect(home(null)).toEqual(['current-lease']);
  });

  const JOB_IDS = ['job-search', 'job-contract', 'remote-work', 'notice-employer'];

  it('job situation picks the work tasks, only when working', () => {
    const job = (profile: PlanProfile) => ids({ moveDate: '2027-03-01', ...profile }).filter((id) => JOB_IDS.includes(id)).sort();
    expect(job({ occupation: 'work', jobStatus: 'job-offer' })).toEqual(['job-contract', 'notice-employer']);
    expect(job({ occupation: 'work', jobStatus: 'remote' })).toEqual(['remote-work']);
    expect(job({ occupation: 'work', jobStatus: 'looking' })).toEqual(['job-search', 'notice-employer']);
    expect(job({ occupation: 'work' })).toEqual(['job-search', 'notice-employer']);
    for (const occupation of ['study', 'neither', null] as const) {
      expect(job({ occupation, jobStatus: 'remote' })).toEqual([]);
    }
  });

  it('low Hebrew adds ulpan; olim keep it; conversational non-olim do not', () => {
    for (const hebrewLevel of ['none', 'basic'] as const) {
      expect(ids({ moveDate: '2027-03-01', makingAliyah: false, hebrewLevel })).toContain('ulpan');
    }
    expect(ids({ moveDate: '2027-03-01', makingAliyah: false, hebrewLevel: 'conversational' })).not.toContain('ulpan');
    expect(ids({ moveDate: '2027-03-01', makingAliyah: false })).not.toContain('ulpan');
    expect(ids({ moveDate: '2027-03-01', makingAliyah: true, hebrewLevel: 'none' }).filter((id) => id === 'ulpan')).toHaveLength(1);
  });

  it('driving adds licence tasks before and after the move', () => {
    const plan = generatePlan({ moveDate: '2027-03-01', willDrive: true });
    const check = plan.find((t) => t.templateId === 'driving-licence-check')!;
    const convert = plan.find((t) => t.templateId === 'convert-licence')!;
    expect(check.offsetDays).toBeLessThan(0);
    expect(convert.offsetDays).toBeGreaterThan(0);
    expect(convert.category).toBe('after-arrival');
    for (const willDrive of [false, null]) {
      const got = ids({ moveDate: '2027-03-01', willDrive });
      expect(got).not.toContain('driving-licence-check');
      expect(got).not.toContain('convert-licence');
    }
  });

  it('template ids are unique', () => {
    const all = TEMPLATES.map((t) => t.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it('sorts by offset and leaves deadlines null without a valid move date', () => {
    const plan = generatePlan({ moveDate: 'soon' });
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.every((t) => t.deadline === null)).toBe(true);
    const offsets = plan.map((t) => t.offsetDays);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    expect(plan.map((t) => t.templateId)).toContain('israeli-bank');
  });
});

describe('newPlanTasks', () => {
  const profile: PlanProfile = { moveDate: '2026-12-01', destinationCity: 'Haifa', hasPets: true };

  it('returns every generated task when none exist', () => {
    expect(newPlanTasks(profile, [])).toEqual(generatePlan(profile));
  });

  it('skips tasks whose title already exists, ignoring case and whitespace', () => {
    const plan = generatePlan(profile);
    const existing = [{ title: `  ${plan[0].title.toUpperCase()} ` }, { title: 'Something the user added' }];
    const result = newPlanTasks(profile, existing);
    expect(result).toEqual(plan.slice(1));
  });

  it('compares titles after city substitution', () => {
    const result = (p: PlanProfile, existing: { title: string }[]) => newPlanTasks(p, existing).map((t) => t.title);
    expect(result(profile, [{ title: 'research neighbourhoods in haifa' }])).not.toContain('Research neighbourhoods in Haifa');
    expect(result({ ...profile, destinationCity: 'Tel Aviv' }, [{ title: 'Research neighbourhoods in Haifa' }]))
      .toContain('Research neighbourhoods in Tel Aviv');
  });
});
