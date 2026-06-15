export type RootStackParamList = {
  Tabs: undefined;
  NoteEdit: { noteId?: number; presetCategory?: string } | undefined;
  Guide: { noteId: number };
};

export type TabParamList = {
  Nearby: undefined;
  Notes: undefined;
  Settings: undefined;
};
