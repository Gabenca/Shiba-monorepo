import type { AccountType, AuthFormType } from "../../pages/auth-page/types";

export interface FourthStepProps {
  setActiveStep: (value: number) => void;
  formData: AuthFormType;
  authMethod: "email" | "telegram";
  accountType?: AccountType;
  kennelLogoFile?: File | null;
}
