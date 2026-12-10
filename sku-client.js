export async function createSkuStore({appLib,authLib,dbLib,config,emulators}) {
  const app=appLib.initializeApp(config,'yoko-sku');
  const auth=authLib.getAuth(app), db=dbLib.getFirestore(app);
  if(emulators){authLib.connectAuthEmulator(auth,emulators.auth,{disableWarnings:true});dbLib.connectFirestoreEmulator(db,emulators.dbHost,emulators.dbPort);}
  await authLib.setPersistence(auth,authLib.browserSessionPersistence);
  const ref=id=>dbLib.doc(db,'privatePosSku',id);
  return {
    wait:()=>auth.authStateReady(), user:()=>auth.currentUser,
    onAuth:f=>authLib.onAuthStateChanged(auth,f),
    signIn:()=>authLib.signInWithPopup(auth,new authLib.GoogleAuthProvider()),
    signOut:()=>authLib.signOut(auth),
    async read(id){const doc=await dbLib.getDocFromServer(ref(id));return doc.exists()?doc.data().codes:{};},
    async save(changes){const batch=dbLib.writeBatch(db);for(const [id,codes] of changes)batch.set(ref(id),{codes});await batch.commit();}
  };
}
