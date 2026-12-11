/**
 * Central regulatory / market reference claims.
 * Update here, do not hard-code figures across pages.
 * Every public number should carry source + period + lastReviewed.
 */

export type SourcedClaim = {
 value: string;
 note?: string;
 source: string;
 sourceUrl?: string;
 referencePeriod?: string;
 lastReviewed: string;
 /** When false, do not present as a hard public claim without qualifier. */
 verified: boolean;
};

export const regulatory = {
 goldenVisa: {
 headlineThresholdAed: {
 value: "AED 2,000,000",
 note: "Property value threshold for the 10-year Golden Visa. Mortgaged and off-plan property can qualify; the earlier rule requiring 50% of the price to be paid was dropped in January 2024. Confirm current rules at the time of application.",
 source: "Khaleej Times, reporting Dubai Land Department and ICP rules",
 sourceUrl: "https://www.khaleejtimes.com/business/property/uae-golden-visa-dubai-drops-minimum-down-payment-required-for-property-owners",
 referencePeriod: "Rules as applied from January 2024",
 lastReviewed: "2026-12-12",
 verified: true,
 } satisfies SourcedClaim,
 offPlanNote:
 "Off-plan property can count towards the AED 2M threshold. Confirm the current Land Department and ICP requirements for your unit before treating visa planning as settled.",
 },
 dubaiAcquisition: {
 dldTransferFeeTypical: {
 value: "4% of the purchase price (or the property's value, if higher)",
 note: "Dubai Land Department transfer fee. Legally it can be split between buyer and seller, but in practice the buyer usually pays all 4%. Title deed and trustee fees are extra.",
 source: "Dubai Land Department fees, as summarised by Property Finder",
 sourceUrl: "https://www.propertyfinder.ae/blog/dld-fees-dubai/",
 lastReviewed: "2026-12-12",
 verified: true,
 } satisfies SourcedClaim,
 },
 abuDhabiAcquisition: {
 transferFee: {
 value: "2% of the purchase price",
 note: "Abu Dhabi registration (transfer) fee, often split between buyer and seller by agreement. Confirm with the Department of Municipalities and Transport (ADREC) at the time of purchase.",
 source: "Bayut summary of Abu Dhabi property fees",
 sourceUrl: "https://www.bayut.com/mybayut/fees-buying-property-abu-dhabi",
 lastReviewed: "2026-12-12",
 verified: true,
 } satisfies SourcedClaim,
 },
 rakAcquisition: {
 transferFee: {
 value: "2% paid by the buyer, plus 2% by the seller",
 note: "Ras Al Khaimah Municipality property registration fee.",
 source: "RAK Municipality service card",
 sourceUrl: "https://sanad.mun.rak.ae/docs/en/services-card-arabic-temp-28",
 lastReviewed: "2026-12-12",
 verified: true,
 } satisfies SourcedClaim,
 },
 yields: {
 dubaiGrossIllustrative: {
 value: "Illustrative gross rental yields often discussed in a wide band (commonly cited ~5–9% depending on unit type and area)",
 note: "Not a forecast. Yields vary by asset, entry price, achievable rent, vacancy, and costs. Use the specific unit, not a citywide average.",
 source: "Market practice / illustrative only, replace with sourced period data when available",
 lastReviewed: "2026-08-20",
 verified: false,
 } satisfies SourcedClaim,
 abuDhabiGrossIllustrative: {
 value: "Illustrative gross yields in investment zones often discussed in a narrower band than Dubai's wider range",
 note: "Illustrative only. Check the specific asset.",
 source: "Market practice / illustrative only",
 lastReviewed: "2026-08-20",
 verified: false,
 } satisfies SourcedClaim,
 },
 tax: {
 uaeIndividualPropertyNote:
 "The UAE does not levy personal income tax or capital gains tax on typical individual property investment returns inside the UAE. Buyers still pay acquisition/registration fees. Investors may have tax obligations in their home country, this site does not provide tax advice.",
 },
 disclaimerShort:
 "Information on this site is educational and may change. It is not legal, tax, or financial advice. Past or illustrative performance does not guarantee future results. Investment decisions depend on individual circumstances.",
} as const;
