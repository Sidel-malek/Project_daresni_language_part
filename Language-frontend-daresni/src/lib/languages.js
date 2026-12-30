// Les clés sont les valeurs attendues par le service langue (LanguageEnum, Linguistic)
export const LANGUAGES = { anglais: "Anglais", francais: "Français", arabe: "Arabe" };
export const SUBJECTS = { grammaire: "Grammaire", vocabulaire: "Vocabulaire" };
export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const languageLabel = (key) => LANGUAGES[key] ?? key;
export const subjectLabel = (key) => SUBJECTS[key] ?? key;
