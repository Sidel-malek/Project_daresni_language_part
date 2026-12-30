"use server";

import { auth } from "@/auth";
import _axios from "@/lib/axios-config";
import axios from "axios";
//auth-service



export const sigupStudent = async (body) => {
  try {
    const res = await axios.post(
      "http://localhost:3001/auth/signup/student",
      body
    );
    return { success: true, data: res.data };
  } catch (err) {
    console.error(err.message);
    return {
      success: false,
      message:
        err.response?.status === 409
          ? "Un compte existe déjà avec cet email"
          : "Inscription impossible, veuillez réessayer",
    };
  }
};


export const signinUser = async (body) => {
  return new Promise(async (resolve, reject) => {
    try {
      const { data } = await axios.post(
        "http://localhost:3001/auth/login",
        body
      );
      resolve(data);
    } catch (err) {
      console.error(err.message);
      resolve(null);
    }
  });
};

export const GetUserType = async () => {
  try {
    let session = await auth();
    if (!session) throw new Error("unauthorized");
    const res = await axios.get("http://localhost:3001/auth/userRole", {
      headers: {
        Authorization: session.accessToken,
      },
    });
    return res.data;
  } catch (err) {
    console.error(err.message);
  }
};

export const singupProf = async (body) => {
  try {
    const res = await axios.post(
      "http://localhost:3001/auth/signup/prof",
      body
    );
    return res.data;
  } catch (err) {
    console.error(err.message);
  }
};

export const getProfId = async (body) => {
  try {
    let session = await auth();
    if (!session) throw new Error("unauthorized");
    const res = await axios.get("http://localhost:3001/auth/user/prof", {
      headers: {
        Authorization: session.accessToken,
      },
    });
    return res.data;
  } catch (err) {
    console.error(err.message);
  }
};

export const getProfInfo = async (id) => {
  try {
    const res = await axios.get(`http://localhost:3001/auth/profInfo/${id}`);
    return res.data;
  } catch (err) {
    console.error(err.message);
  }
};

import { _fetch } from "@/lib/fetch-api";
import { revalidatePath, revalidateTag } from "next/cache";
export const getAllProf = async () => {
  try {
    let res = await _fetchWithToken(`http://localhost:3001/user/profs`,false,{method:"GET",next:{tags:['getProf']}});
    res=await res.json()
      return{
        success:true,
        data:res
      }
  } catch (err) {
    return{
      success:false,
      data:err.message
    }
  }
};

import { _fetchWithToken } from "@/lib/fetch-api";
export const validateProf = async (idP) => {
  try {
    let res = await _fetchWithToken(`http://localhost:3001/user/${idP}/activate`,
    false,
    {method:"PATCH"});
    res=await res.json()
    
    if (res.success) {
      revalidateTag('getProf');  // Ensure this is called only on success
    }
      return{
        success:true,
        data:res
      }

  } catch (err) {
    return{
      success:false,
      data:err.message
    }
  }
};

// met à jour le profil, puis l'email et le mot de passe s'ils ont changé
export const updateStudentProfile = async ({ email, password, phone, year, ...profile }) => {
  try {
    const session = await auth();
    if (!session) throw new Error("unauthorized");
    const headers = { Authorization: session.accessToken };
    const { data: current } = await axios.get("http://localhost:3001/auth/getInfoUser", {
      headers,
    });

    const account = {};
    if (email !== current.email) account.email = email;
    if (password) account.password = password;
    if (Object.keys(account).length)
      await axios.put(`http://localhost:3001/user/${current.user}`, account, { headers });

    await axios.put(
      `http://localhost:3001/user/student/${current._id}`,
      { ...profile, phone: Number(phone), year: Number(year) },
      { headers }
    );
    return { success: true };
  } catch (err) {
    console.error(err.message);
    return {
      success: false,
      message:
        err.response?.status === 409
          ? "Cet email est déjà utilisé"
          : "Une erreur est survenue, veuillez réessayer",
    };
  }
};
