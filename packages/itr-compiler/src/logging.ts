export type CompileForm = "ITR-1" | "INELIGIBLE";

export type SafeCompileLogFields = {
  caseId: string;
  form: CompileForm;
  validToSchema: boolean;
  ruleVersion: string;
  policyPackVersion: string;
};

export function safeCompileLogFields(input: {
  caseId: string;
  form: CompileForm;
  validToSchema: boolean;
  ruleVersion: string;
  policyPackVersion: string;
}): SafeCompileLogFields {
  return {
    caseId: input.caseId,
    form: input.form,
    validToSchema: input.validToSchema,
    ruleVersion: input.ruleVersion,
    policyPackVersion: input.policyPackVersion,
  };
}
