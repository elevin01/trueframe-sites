// Picks the templates for a site by its kind. Used by the demos (build.mjs) and by client sites (client-build.mjs).
import { renderContractor } from "./contractor.mjs";
import { renderHospitality } from "./hospitality.mjs";
import { renderMedical } from "./medical.mjs";
import { contractorPages } from "./pages-contractor.mjs";
import { hospitalityPages } from "./pages-hospitality.mjs";
import { medicalPages } from "./pages-medical.mjs";

const HOME = { restaurant: renderHospitality, hotel: renderHospitality, medical: renderMedical };
const INNER = { restaurant: hospitalityPages, hotel: hospitalityPages, medical: medicalPages };

export const renderHome = (d, ctx) => (HOME[d.kind] || renderContractor)(d, ctx);
export const renderInner = (d, ctx) => (d.pages ? (INNER[d.kind] || contractorPages)(d, ctx) : []);
