const DB_NAME="dc_classrooms_v2";
const DB_VERSION=1;
const STORE_CLASSES="classes";

function openDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB_NAME,DB_VERSION);
    req.onupgradeneeded=()=>{
      const db=req.result;
      if(!db.objectStoreNames.contains(STORE_CLASSES)){
        db.createObjectStore(STORE_CLASSES,{keyPath:"id"});
      }
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
export async function getAllClasses(){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE_CLASSES,"readonly");
    const req=tx.objectStore(STORE_CLASSES).getAll();
    req.onsuccess=()=>resolve(req.result||[]);
    req.onerror=()=>reject(req.error);
  });
}
export async function putClass(c){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE_CLASSES,"readwrite");
    tx.objectStore(STORE_CLASSES).put(c);
    tx.oncomplete=()=>resolve(c);tx.onerror=()=>reject(tx.error);
  });
}
export async function deleteClass(id){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE_CLASSES,"readwrite");
    tx.objectStore(STORE_CLASSES).delete(id);
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
}
export async function replaceAllClasses(classes){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE_CLASSES,"readwrite"),s=tx.objectStore(STORE_CLASSES);
    s.clear();classes.forEach(c=>s.put(c));
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  });
}
