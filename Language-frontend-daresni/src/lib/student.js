import { z } from "zod";

// Champs communs à l'inscription et au profil
export const studentFields = {
  name: z.string().min(2, "2 caractères minimum").max(50),
  familyname: z.string().min(2, "2 caractères minimum").max(50),
  phone: z.string().regex(/^0\d{9}$/, "10 chiffres, en commençant par 0"),
  email: z.string().email("Email invalide"),
  level: z.enum(["cem", "lycee"]),
  year: z.enum(["1", "2", "3", "4"]),
  major: z.enum(["math", "science", "lettre", "gestion"]),
};

export const samePasswords = ({ password, password2 }, ctx) => {
  if (password !== password2)
    ctx.addIssue({
      code: "custom",
      message: "Les mots de passe ne correspondent pas",
      path: ["password2"],
    });
};

export const LEVEL_OPTIONS = [
  { value: "lycee", label: "Lycée" },
  { value: "cem", label: "Collège" },
];

export const yearOptions = (level) =>
  [
    { value: "1", label: "Première année" },
    { value: "2", label: "Deuxième année" },
    { value: "3", label: "Troisième année" },
    { value: "4", label: "Quatrième année" },
  ].slice(0, level === "cem" ? 4 : 3);

export const MAJOR_OPTIONS = [
  { value: "math", label: "Mathématiques" },
  { value: "science", label: "Sciences" },
  { value: "lettre", label: "Lettres" },
  { value: "gestion", label: "Gestion" },
];
