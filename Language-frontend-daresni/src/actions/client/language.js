"use server";

import _axios from "@/lib/axios-config";

const API = "http://localhost:7777/arabeLanguage";
const seg = encodeURIComponent;

// lecture : undefined si le service ne répond pas
async function read(path) {
  try {
    return (await _axios.get(API + path)).data;
  } catch (err) {
    console.error(`GET ${path}:`, err.message);
  }
}

// écriture : { success, message }, avec un message lisible selon le code HTTP
async function write(method, path, body, messages = {}) {
  try {
    await _axios.request({ method, url: API + path, data: body });
    return { success: true };
  } catch (err) {
    console.error(`${method} ${path}:`, err.message);
    return {
      success: false,
      message: messages[err.response?.status] ?? "L'opération a échoué, veuillez réessayer",
    };
  }
}

const LEVEL_ERRORS = {
  400: "Données invalides : vérifiez la langue, le sujet et le niveau",
  409: "Ce niveau existe déjà pour cette langue et ce sujet",
};

/***************************  admin *************************************/

export const getLevels = async () => read("/admin/levels/all");

export const getLevel = async (idLang, levelName) =>
  read(`/admin/${seg(idLang)}/levels/${seg(levelName)}`);

export const getSubmissions = async (idLang, levelName) =>
  read(`/admin/${seg(idLang)}/${seg(levelName)}/submissions`);

export const createLevel = async (body) =>
  write("post", "/admin/addLevel", body, LEVEL_ERRORS);

export const updateLevel = async (body, idLang, levelName) =>
  write("put", `/admin/${seg(idLang)}/levels/${seg(levelName)}/update`, body, LEVEL_ERRORS);

export const passStudent = async (idLang, idStudent) =>
  write("post", `/admin/${seg(idLang)}/submissions/${seg(idStudent)}/upgradeLevel`);

// l'étudiant garde son niveau et peut envoyer une nouvelle solution
export const rejectSubmission = async (idLang, idStudent) =>
  write("post", `/admin/${seg(idLang)}/submissions/${seg(idStudent)}/reject`);

/***************************  student *************************************/

export const getLanguages = async () => read("/student/languages");

// inscrit l'étudiant si besoin et renvoie les étapes de son niveau
export const Inscription = async (idLang) => {
  try {
    return (await _axios.post(`${API}/student/${seg(idLang)}/inscription`)).data;
  } catch (err) {
    console.error("inscription:", err.message);
  }
};

export const upgradeStep = async (idLang, step) =>
  write("post", `/student/${seg(idLang)}/${step}/upgradeStep`);

export const getExam = async (idLang) => {
  try {
    const { data } = await _axios.get(`${API}/student/${seg(idLang)}/displayExam`);
    return { success: true, url: `/api/files/display/${seg(data)}` };
  } catch (err) {
    console.error("displayExam:", err.message);
    const messages = {
      400: "Terminez toutes les étapes du cours pour accéder à l'examen.",
      404: "Commencez d'abord ce cours pour accéder à l'examen.",
    };
    return {
      success: false,
      message: messages[err.response?.status] ?? "Impossible de charger l'examen.",
    };
  }
};

export const uploadSolution = async (idLang, body) =>
  write("post", `/student/${seg(idLang)}/uploadExamSolution`, body);
