import { describe, expect, it } from 'vitest';
import { displayName } from './display-name';

describe('displayName', () => {
  it.each([
    ['PROLINE CONSTRUCTIONS', 'Proline Constructions'],
    ['RUBBLE & ROCK ENTERPRISES', 'Rubble & Rock Enterprises'],
    ['AADYAAN INFRASTRUCTURE PRIVATE LIMITED', 'Aadyaan Infrastructure Private Limited'],
    ['NASIR. I. MISTRY CIVIL & INTERIOR CONTRACTOR', 'Nasir. I. Mistry Civil & Interior Contractor'],
    ['WATERLEAK W. C', 'Waterleak W. C'],
    ['MHK PAINTS LLP', 'MHK Paints LLP'],
    ['K.A ELECTECH CO (KAECO GROUP)', 'K.A Electech Co (Kaeco Group)'],
    ['IR CIVIL ENGINEERS & CONTRACTORS PVT LTD', 'IR Civil Engineers & Contractors Pvt Ltd'],
    ['SAI KRUPA AND SONS', 'Sai Krupa and Sons'],
    ['Schach engineers', 'Schach Engineers'],
    ['creative infotech', 'Creative Infotech'],
    ['Go green enterprise', 'Go Green Enterprise'],
    ['Kismat plumbing  works', 'Kismat Plumbing Works'],
    ['Ceconest (Fire and Safety)', 'Ceconest (Fire and Safety)'],
    ['iCare Lift System', 'iCare Lift System'],
    ['Heena Construction', 'Heena Construction'],
    ['The Bombay Design Project', 'The Bombay Design Project'],
    ['abc pvt. ltd.', 'Abc Pvt. Ltd.'],
    ['K.A. ELECTECH CO. (KAECO Group)', 'K.A. Electech Co. (KAECO Group)'],
    ['BKB Interior Solutions', 'BKB Interior Solutions'],
  ])('%s -> %s', (raw, shown) => {
    expect(displayName(raw)).toBe(shown);
  });
});
