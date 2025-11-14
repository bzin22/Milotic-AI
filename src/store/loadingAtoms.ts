import { atom } from 'jotai';

export const isLoadingDataAtom = atom<boolean>(false);
export const dataErrorAtom = atom<string | null>(null);
export const dataLoadedAtom = atom<boolean>(false);

