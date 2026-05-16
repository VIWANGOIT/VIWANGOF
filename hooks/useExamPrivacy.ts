import { useCallback, useState } from 'react';

export interface PrivacySettings {
  hidePersonalData: boolean;
  hideScore: boolean;
  hideTiming: boolean;
  anonymizeStudentId: boolean;
}

const DEFAULT_SETTINGS: PrivacySettings = {
  hidePersonalData: true,
  hideScore: false,
  hideTiming: false,
  anonymizeStudentId: true,
};

export const useExamPrivacy = (initialSettings?: Partial<PrivacySettings>) => {
  const [privacy, setPr] = useState<PrivacySettings>({
    ...DEFAULT_SETTINGS,
    ...initialSettings,
  });

  const updatePrivacySetting = useCallback(
    (key: keyof PrivacySettings, value: boolean) => {
      setPr((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const maskStudentId = useCallback((id: string): string => {
    if (!privacy.anonymizeStudentId) return id;
    const visible = Math.max(1, Math.ceil(id.length / 3));
    return id.substring(0, visible) + '*'.repeat(id.length - visible);
  }, [privacy.anonymizeStudentId]);

  const displayStudentId = useCallback(
    (id: string): string => {
      return privacy.hidePersonalData ? maskStudentId(id) : id;
    },
    [privacy.hidePersonalData, maskStudentId]
  );

  return {
    privacy,
    updatePrivacySetting,
    maskStudentId,
    displayStudentId,
  };
};
