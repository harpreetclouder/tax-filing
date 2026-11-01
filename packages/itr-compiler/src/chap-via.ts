export type UsrDeductUndChapVIA = {
  Section80C: 0;
  Section80CCC: 0;
  Section80CCDEmployeeOrSE: 0;
  Section80CCD1B: 0;
  Section80CCDEmployer: 0;
  Section80D: 0;
  Section80DD: 0;
  Section80DDB: 0;
  Section80E: 0;
  Section80EE: 0;
  Section80G: 0;
  Section80GG: 0;
  Section80GGA: 0;
  Section80GGC: 0;
  Section80U: 0;
  Section80TTA: 0;
  Section80TTB: 0;
  AnyOthSec80CCH: 0;
  TotalChapVIADeductions: 0;
};

export type DeductUndChapVIA = UsrDeductUndChapVIA & {
  Section80EEA: 0;
  Section80EEB: 0;
};

export function usrDeductUndChapVIA(): UsrDeductUndChapVIA {
  return {
    Section80C: 0,
    Section80CCC: 0,
    Section80CCDEmployeeOrSE: 0,
    Section80CCD1B: 0,
    Section80CCDEmployer: 0,
    Section80D: 0,
    Section80DD: 0,
    Section80DDB: 0,
    Section80E: 0,
    Section80EE: 0,
    Section80G: 0,
    Section80GG: 0,
    Section80GGA: 0,
    Section80GGC: 0,
    Section80U: 0,
    Section80TTA: 0,
    Section80TTB: 0,
    AnyOthSec80CCH: 0,
    TotalChapVIADeductions: 0,
  };
}

export function deductUndChapVIA(): DeductUndChapVIA {
  return {
    ...usrDeductUndChapVIA(),
    Section80EEA: 0,
    Section80EEB: 0,
  };
}
