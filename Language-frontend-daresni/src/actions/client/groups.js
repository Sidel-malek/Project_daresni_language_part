"use server"
import axios from "axios";
import { cookies } from "next/headers";
import _axios from "@/lib/axios-config";
import { auth } from "@/auth";

import { _fetchWithToken } from "@/lib/fetch-api";
import { _fetch } from "@/lib/fetch-api";
import { revalidatePath, revalidateTag } from "next/cache";
//create sesson
//ms-group
export const CreateSessionCem=async(body) =>{
    try{
      const res=await _axios.post('http://localhost:3002/session/createGroupContainerCem',body)
      return res.data
      
    }catch(err){
      return{
        success:false,
        data:err.message
      }    
    }
  }

  export const CreateSessionLycee=async(body) =>{
    try{
      const res=await _axios.post('http://localhost:3002/session/createGroupContainerLycee',body)
      return res.data
    }catch(err){
      console.error(err.message)
    }
  }
  

  //get all group conatiner
  export const getAllGroupCOntainer=async() =>{
    try{
      let res = await _axios.get('http://localhost:3006/group-container/getGroupcontainer');
      return res.data
    }catch(err){
      console.error(err.message)
    }
  }

  export const getAllGroupContainerById=async(idGc) =>{
    try{
      const res=await _axios.get(`http://localhost:3006/group-container/getGroupcontainerwithId/${idGc}`)

      return res.data
    }catch(err){
      console.error(err.message)
    }
  }
   //localhost:3001/session/groupContainerForProf
  
  //get All validate group
  export const getGroupContainerForProf=async() =>{
    try{

      let res = await _fetchWithToken('http://localhost:3002/session/groupContainerForProf',false,{method:"GET",next:{tags:['getsession']}});
      res=await res.json()
      return{
        success:true,
        data:res
      }
    }catch(err){
      console.error(err.message)
    }
  }

  //create a group
  export const addGroup=async(body,idGC) =>{
    try{

      const res=await _axios.post(`http://localhost:3002/group/createGroup/${idGC}`,body)
      return res.data
    }catch(err){
      console.error(err.message)
    }
  }

  //get group container by id
  export const getGroupContainerByid=async(idGC) =>{
    try{
      const res=await _axios.get(`http://localhost:3002/session/groupContainer/${idGC}`)

    }catch(err){
      console.error(err.message)
    }
  }

  //get group by groupContainer for each prof
  export const getGroupsByGroupContainerId=async(idGC) =>{
    try{
      const res=await _axios.get(`http://localhost:3002/group/profGroup/${idGC}`)
      return res.data
    }catch(err){
      console.error(err.message)
    }
  }

  //get prof planing 
  export const getProfPlaning=async(idGC) =>{
    try{
      const res=await _axios.get(`http://localhost:3002/group/profPlaning`)
      return res.data
    }catch(err){
      console.error(err.message)
    }
  }

 //validate session
 export const validateSession=async(idGC) =>{
  try{
    const res=await axios.post(`http://localhost:3002/session/validateGroupContainer/${idGC}`)
    return res.data
  }catch(err){
    console.error(err.message)
  }
}

export const getSessionFillter=async(body) =>{
  try{
    const res=await _axios.post(`http://localhost:3006/group-container/getgc`,body)
    return res.data

  }catch(err){
    console.error(err.message)
  }
}


export const getAllTheGroupOfSession=async(idGC) =>{
  try{
    const res=await _axios.get(`http://localhost:3002/session/sessiongroups/${idGC}`)
    return res.data
  }catch(err){
    console.error(err.message)
  }
}

export const getAllTheGroupOfStudent=async(idGC) =>{
  try{
    const res=await _axios.get(`http://localhost:3002/group/studentGroups`)
    return res.data
  }catch(err){
    console.error(err.message)
  }
}

export const getStudentPlaning=async(idGC) =>{
  try{
    const res=await _axios.get(`http://localhost:3002/group/studentPlaning`)
    return res.data
  }catch(err){
    console.error(err.message)
  }
}

export const getUserInfo=async(idGC) =>{
  try{
    const res=await _axios.get(`http://localhost:3001/auth/getInfoUser`)
    return res.data
  }catch(err){
    console.error(err.message)
  }
}
//http://localhost:3001/auth/getInfoUser
//


