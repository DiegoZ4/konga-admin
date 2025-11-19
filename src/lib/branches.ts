import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Branch, CashRegister, Sale } from '@/types/branch';

// Obtener todas las sucursales
export async function getAllBranches(): Promise<Branch[]> {
  try {
    const branchesRef = collection(db, 'branches');
    const querySnapshot = await getDocs(branchesRef);
    
    return querySnapshot.docs.map(doc => ({
      uid: doc.id,
      name: doc.data().name || '',
      address: doc.data().address || '',
      cellphone: doc.data().cellphone || '',
      days: doc.data().days || [],
      cash: doc.data().cash || {},
      sales: doc.data().sales || {},
    } as Branch));
  } catch (error) {
    console.error('Error al obtener sucursales:', error);
    throw error;
  }
}

// Obtener una sucursal por ID
export async function getBranchById(uid: string): Promise<Branch | null> {
  try {
    const branchDoc = await getDoc(doc(db, 'branches', uid));
    
    if (!branchDoc.exists()) {
      return null;
    }
    
    const data = branchDoc.data();
    return {
      uid: branchDoc.id,
      name: data.name || '',
      address: data.address || '',
      cellphone: data.cellphone || '',
      days: data.days || [],
      cash: data.cash || {},
      sales: data.sales || {},
    } as Branch;
  } catch (error) {
    console.error('Error al obtener sucursal:', error);
    throw error;
  }
}

// Crear una nueva sucursal
export async function createBranch(branchData: Omit<Branch, 'uid'>): Promise<Branch> {
  try {
    const branchRef = await addDoc(collection(db, 'branches'), {
      name: branchData.name,
      address: branchData.address,
      cellphone: branchData.cellphone,
      days: branchData.days || [],
      cash: {},
      sales: {},
    });
    
    return {
      uid: branchRef.id,
      ...branchData,
      cash: {},
      sales: {},
    };
  } catch (error) {
    console.error('Error al crear sucursal:', error);
    throw error;
  }
}

// Actualizar una sucursal existente
export async function updateBranch(uid: string, branchData: Partial<Omit<Branch, 'uid'>>): Promise<void> {
  try {
    const updateData: any = {};
    
    if (branchData.name !== undefined) updateData.name = branchData.name;
    if (branchData.address !== undefined) updateData.address = branchData.address;
    if (branchData.cellphone !== undefined) updateData.cellphone = branchData.cellphone;
    if (branchData.days !== undefined) updateData.days = branchData.days;
    
    await updateDoc(doc(db, 'branches', uid), updateData);
  } catch (error) {
    console.error('Error al actualizar sucursal:', error);
    throw error;
  }
}

// Eliminar una sucursal
export async function deleteBranch(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'branches', uid));
  } catch (error) {
    console.error('Error al eliminar sucursal:', error);
    throw error;
  }
}

// ============= FUNCIONES PARA CAJAS =============

// Obtener todas las cajas de una sucursal
export async function getCashRegistersByBranch(branchUid: string): Promise<Array<{ id: string; data: CashRegister }>> {
  try {
    // La estructura es: branches/{branchUid}/cash/{cashDocId}
    const cashRef = collection(db, 'branches', branchUid, 'cash');
    const querySnapshot = await getDocs(cashRef);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      data: {
        close: doc.data().close || false,
        closeAmount: doc.data().closeAmount || 0,
        closeTime: doc.data().closeTime || '',
        date: doc.data().date || '',
        employee: doc.data().employee || '',
        initial: doc.data().initial || 0,
        card: doc.data().card || 0,
        cash: doc.data().cash || 0,
        qr: doc.data().qr || 0,
        register: doc.data().register || [],
      } as CashRegister
    }));
  } catch (error) {
    console.error('Error al obtener cajas:', error);
    throw error;
  }
}

// Obtener una caja específica
export async function getCashRegisterById(branchUid: string, cashId: string): Promise<CashRegister | null> {
  try {
    const cashDocRef = doc(db, 'branches', branchUid, 'cash', cashId);
    const cashDoc = await getDoc(cashDocRef);
    
    if (!cashDoc.exists()) {
      return null;
    }
    
    const data = cashDoc.data();
    return {
      close: data.close || false,
      closeAmount: data.closeAmount || 0,
      closeTime: data.closeTime || '',
      date: data.date || '',
      employee: data.employee || '',
      initial: data.initial || 0,
      card: data.card || 0,
      cash: data.cash || 0,
      qr: data.qr || 0,
      register: data.register || [],
    } as CashRegister;
  } catch (error) {
    console.error('Error al obtener caja:', error);
    throw error;
  }
}

// Actualizar una caja registradora
export async function updateCashRegister(branchUid: string, cashId: string, cashData: Partial<CashRegister>): Promise<void> {
  try {
    const cashDocRef = doc(db, 'branches', branchUid, 'cash', cashId);
    await updateDoc(cashDocRef, cashData as any);
  } catch (error) {
    console.error('Error al actualizar caja:', error);
    throw error;
  }
}

// Eliminar una caja registradora
export async function deleteCashRegister(branchUid: string, cashId: string): Promise<void> {
  try {
    const cashDocRef = doc(db, 'branches', branchUid, 'cash', cashId);
    await deleteDoc(cashDocRef);
  } catch (error) {
    console.error('Error al eliminar caja:', error);
    throw error;
  }
}

// ============= FUNCIONES PARA VENTAS =============

// Obtener todas las ventas de una sucursal
export async function getSalesByBranch(branchUid: string): Promise<Array<{ id: string; data: Sale }>> {
  try {
    // La estructura es: branches/{branchUid}/sales/{saleDocId}
    const salesRef = collection(db, 'branches', branchUid, 'sales');
    const querySnapshot = await getDocs(salesRef);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      data: {
        amount: doc.data().amount || 0,
        branch: doc.data().branch || '',
        date: doc.data().date || '',
        paymentType: doc.data().paymentType || '',
        tokenQty: doc.data().tokenQty || 0,
        tokenType: doc.data().tokenType || '',
      } as Sale
    }));
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    throw error;
  }
}
