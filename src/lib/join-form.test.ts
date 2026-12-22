import { describe, expect, it } from 'vitest';
import {
  isPortfolioPath,
  JOIN_MAX_PROJECTS,
  JOIN_MIN_PROJECTS,
  joinFormSchema,
  joinPortfolioSchema,
  readJoinProjects,
  readPortfolioUrl,
  storedPortfolio,
} from './join-form';

const BLOB = 'https://jwm7u9yeyuj9ryor.public.blob.vercel-storage.com/join/photo-x.jpg';
const BLOB2 = 'https://jwm7u9yeyuj9ryor.public.blob.vercel-storage.com/join/photo-y.jpg';
const DETAILS = { area: 'Thane', builtUpAreaSqft: 45000, siteVisitPossible: true };

const valid = {
  businessName: 'Test Builders',
  phone: '+919800000000',
  email: 'test@example.com',
  area: 'Andheri West',
  tradeTypes: ['Demolition'],
  hasInsurance: true,
  gstNumber: '27ABCDE1234F1Z5',
  bio: 'We do piling and excavation for residential towers in Thane.',
  projects: [
    { ...DETAILS, name: 'Tower A', developerName: 'Some Developer', imageUrls: [BLOB, BLOB2] },
    { ...DETAILS, name: 'Tower B', imageUrls: [BLOB, BLOB2] },
    { ...DETAILS, name: 'Tower C', imageUrls: [BLOB, BLOB2] },
  ],
  consent: true,
};

describe('joinFormSchema', () => {
  it('accepts a complete form and tidies the GST number', () => {
    const r = joinFormSchema.safeParse({ ...valid, gstNumber: ' 27abcde1234f1z5 ', logoUrl: BLOB });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.gstNumber).toBe('27ABCDE1234F1Z5');
  });
  it('treats blank optional fields as not given', () => {
    const r = joinFormSchema.safeParse({ ...valid, licenceNumber: '' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.licenceNumber).toBeUndefined();
    }
  });
  it('refuses a missing or wrongly shaped GST number', () => {
    expect(joinFormSchema.safeParse({ ...valid, gstNumber: '12345' }).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, gstNumber: '' }).success).toBe(false);
    const { gstNumber: _omit, ...noGst } = valid;
    void _omit;
    expect(joinFormSchema.safeParse(noGst).success).toBe(false);
  });
  it('refuses photos that are not on our own storage', () => {
    const outside = {
      ...valid,
      projects: [...valid.projects.slice(1), { ...DETAILS, name: 'X', imageUrls: [BLOB, 'https://example.com/a.jpg'] }],
    };
    expect(joinFormSchema.safeParse(outside).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, logoUrl: 'https://example.com/logo.png' }).success).toBe(false);
  });
  it('needs a real bio', () => {
    expect(joinFormSchema.safeParse({ ...valid, bio: '' }).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, bio: 'Contractor' }).success).toBe(false);
  });
  it('needs the consent tick, a trade and a business name', () => {
    expect(joinFormSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, tradeTypes: [] }).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, businessName: ' ' }).success).toBe(false);
  });
  it('checks the phone number looks like one', () => {
    expect(joinFormSchema.safeParse({ ...valid, phone: 'aaaaaaa' }).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, phone: '12345' }).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, phone: '98200 12345' }).success).toBe(true);
    expect(joinFormSchema.safeParse({ ...valid, phone: '+91-98200-12345' }).success).toBe(true);
  });
  it('only takes photos from the join upload folder', () => {
    const other = 'https://jwm7u9yeyuj9ryor.public.blob.vercel-storage.com/some-listing-photo.jpg';
    expect(joinFormSchema.safeParse({ ...valid, logoUrl: other }).success).toBe(false);
  });
  it('caps the number of projects', () => {
    const many = Array.from({ length: JOIN_MAX_PROJECTS + 1 }, (_, i) => ({ ...DETAILS, name: `P${i}`, imageUrls: [BLOB, BLOB2] }));
    expect(joinFormSchema.safeParse({ ...valid, projects: many }).success).toBe(false);
  });
  it('needs at least 1 project, each with at least 1 photo', () => {
    expect(joinFormSchema.safeParse({ ...valid, projects: valid.projects.slice(0, JOIN_MIN_PROJECTS - 1) }).success).toBe(false);
    const onePhoto = [...valid.projects.slice(1), { ...DETAILS, name: 'Tower D', imageUrls: [] }];
    expect(joinFormSchema.safeParse({ ...valid, projects: onePhoto }).success).toBe(false);
  });
  it('needs each project location, built-up area and site visit answer', () => {
    for (const missing of ['area', 'builtUpAreaSqft', 'siteVisitPossible'] as const) {
      const broken = { ...valid.projects[0] } as Record<string, unknown>;
      delete broken[missing];
      expect(joinFormSchema.safeParse({ ...valid, projects: [broken, ...valid.projects.slice(1)] }).success).toBe(false);
    }
  });
  it('needs the insurance yes or no', () => {
    const { hasInsurance: _omit, ...noAnswer } = valid;
    void _omit;
    expect(joinFormSchema.safeParse(noAnswer).success).toBe(false);
    expect(joinFormSchema.safeParse({ ...valid, hasInsurance: false }).success).toBe(true);
  });
});

describe('readJoinProjects', () => {
  it('reads stored projects back and turns anything odd into an empty list', () => {
    expect(readJoinProjects([{ name: 'A', imageUrls: [] }])).toEqual([{ name: 'A', imageUrls: [] }]);
    expect(readJoinProjects('nonsense')).toEqual([]);
    expect(readJoinProjects(null)).toEqual([]);
  });
});

const PDF_PATH = 'join/portfolio-0f8fad5b-d9cb-469f-a165-70867728950e.pdf';
const PDF = `https://jwm7u9yeyuj9ryor.public.blob.vercel-storage.com/${PDF_PATH}`;

describe('joinPortfolioSchema', () => {
  const short = {
    businessName: 'Test Builders',
    phone: '98000 00000',
    email: 'a@example.com',
    tradeTypes: ['Demolition'],
    gstNumber: '27abcde1234f1z5',
    portfolioUrl: PDF,
    consent: true,
  };

  it('needs a name, phone, email, trade, GST number, the PDF and consent', () => {
    const r = joinPortfolioSchema.safeParse(short);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.gstNumber).toBe('27ABCDE1234F1Z5');
    expect(joinPortfolioSchema.safeParse({ ...short, email: '' }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, tradeTypes: [] }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, gstNumber: '' }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, gstNumber: '12345' }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, email: 'nope' }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, phone: '123' }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, portfolioUrl: undefined }).success).toBe(false);
    expect(joinPortfolioSchema.safeParse({ ...short, consent: false }).success).toBe(false);
  });
  it('refuses files that did not come from our own upload', () => {
    for (const portfolioUrl of [BLOB, `https://example.com/${PDF_PATH}`, 'javascript:alert(1)', `${PDF}.html`]) {
      expect(joinPortfolioSchema.safeParse({ ...short, portfolioUrl }).success).toBe(false);
    }
  });
});

describe('portfolio storage', () => {
  it('only allows the exact file name the page asks for', () => {
    expect(isPortfolioPath(PDF_PATH)).toBe(true);
    expect(isPortfolioPath('join/portfolio-1.pdf')).toBe(false);
    expect(isPortfolioPath(`logos/../${PDF_PATH}`)).toBe(false);
  });
  it('reads a stored PDF back, and never mixes it up with projects', () => {
    expect(readPortfolioUrl(storedPortfolio(PDF))).toBe(PDF);
    expect(readJoinProjects(storedPortfolio(PDF))).toEqual([]);
    expect(readPortfolioUrl([{ name: 'Tower A', imageUrls: [BLOB] }])).toBeNull();
    expect(readPortfolioUrl({ portfolioUrl: 'https://example.com/x.pdf' })).toBeNull();
    expect(readPortfolioUrl(null)).toBeNull();
  });
});
