import "server-only";

export type { ExampleAnalysis } from "./server/analyse";
export { analyseExample, analyseInputs } from "./server/analyse";
export { checkLetterFor } from "./server/check-letter";
export {
  countApplications,
  getApplicationDetail,
  getApplicationLetterText,
  getApplicationMeta,
  listApplications,
  nextSeq,
  saveAnalysis,
  saveGaps,
  saveLetter,
  saveLetterCheck,
} from "./server/repository";
