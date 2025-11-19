// Script de diagnóstico para verificar la estructura de datos en Firebase
// Ejecutar esto en la consola del navegador o crear una página temporal

import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function diagnoseCashStructure() {
  try {
    // Obtener TODOS los documentos de cash para ver su estructura
    const cashRef = collection(db, 'cash');
    const snapshot = await getDocs(cashRef);
    
    console.log('=== DIAGNÓSTICO DE CAJAS ===');
    console.log(`Total de documentos en 'cash': ${snapshot.size}`);
    
    if (snapshot.size > 0) {
      // Mostrar el primer documento para ver su estructura
      const firstDoc = snapshot.docs[0];
      console.log('\n📄 Ejemplo de documento:');
      console.log('ID del documento:', firstDoc.id);
      console.log('Campos disponibles:', Object.keys(firstDoc.data()));
      console.log('Datos completos:', firstDoc.data());
      
      // Verificar qué campos podrían referenciar a sucursales
      const data = firstDoc.data();
      console.log('\n🔍 Campos que podrían ser la referencia a sucursal:');
      if (data.uid) console.log('- uid:', data.uid);
      if (data.branch) console.log('- branch:', data.branch);
      if (data.branchId) console.log('- branchId:', data.branchId);
      if (data.sucursal) console.log('- sucursal:', data.sucursal);
    } else {
      console.log('⚠️ No hay documentos en la colección "cash"');
    }
    
  } catch (error) {
    console.error('❌ Error al diagnosticar:', error);
  }
}
