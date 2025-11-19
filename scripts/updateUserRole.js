// Script para actualizar el rol de un usuario a admin
// Ejecuta: node scripts/updateUserRole.js

const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json'); // Necesitas este archivo de Firebase

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function updateUserToAdmin(dni) {
  try {
    // Buscar usuario por DNI
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('dni', '==', dni).get();
    
    if (snapshot.empty) {
      console.log('Usuario no encontrado');
      return;
    }

    const userDoc = snapshot.docs[0];
    await userDoc.ref.update({ role: 'admin' });
    
    console.log(`Usuario ${userDoc.data().name} actualizado a admin exitosamente!`);
  } catch (error) {
    console.error('Error:', error);
  }
  
  process.exit();
}

// Cambiar el DNI por el tuyo
updateUserToAdmin(11111111);
