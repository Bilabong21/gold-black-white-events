import React, { useMemo } from 'react';
import { Check, X } from 'lucide-react';

export type PasswordValidation = {
  minLength: boolean;
  noWhitespace: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
};

const MIN_LENGTH = 12;

export const usePasswordValidation = (password: string): PasswordValidation => {
  return useMemo(() => ({
    minLength: !!password && password.length >= MIN_LENGTH,
    noWhitespace: !!password && !/\s/.test(password),
    hasUpper: !!password && /[A-Z]/.test(password),
    hasLower: !!password && /[a-z]/.test(password),
    hasNumber: !!password && /\d/.test(password),
    hasSpecial: !!password && /[^A-Za-z0-9]/.test(password),
  }), [password]);
};

const RuleRow = ({ ok, children }: { ok: boolean; children: React.ReactNode }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className={`inline-flex items-center justify-center h-5 w-5 rounded-full ${ok ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-400'}`}>
      {ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
    </span>
    <div className={ok ? 'text-muted-foreground' : 'text-destructive'}>{children}</div>
  </div>
);

const PasswordRules = ({ password }: { password: string }) => {
  const v = usePasswordValidation(password);
  return (
    <div className="space-y-2 mt-3">
      <RuleRow ok={v.minLength}>At least {MIN_LENGTH} characters</RuleRow>
      <RuleRow ok={v.noWhitespace}>No whitespace characters</RuleRow>
      <RuleRow ok={v.hasUpper}>One uppercase letter (A-Z)</RuleRow>
      <RuleRow ok={v.hasLower}>One lowercase letter (a-z)</RuleRow>
      <RuleRow ok={v.hasNumber}>One number (0-9)</RuleRow>
      <RuleRow ok={v.hasSpecial}>One special character (e.g. !@#$%)</RuleRow>
    </div>
  );
};

export default PasswordRules;
