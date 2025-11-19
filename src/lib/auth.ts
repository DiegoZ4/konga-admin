import { collection, query, where, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { User } from '@/types/user';
import bcrypt from 'bcryptjs';

export async function loginWithNameAndPassword(name: string, password: string): Promise<User | null> {
  try {
    const usersRef = collection(db, 'users');
    const q = query(
      usersRef,
      where('name', '==', name)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const userData = querySnapshot.docs[0].data();
    
    // Verificar la contraseña hasheada
    const isPasswordValid = await bcrypt.compare(password, userData.password);
    
    if (!isPasswordValid) {
      return null;
    }

    return {
      uid: userData.uid,
      name: userData.name,
      surname: userData.surname,
      dni: userData.dni,
      cellphone: userData.cellphone,
      password: userData.password,
      role: userData.role,
      image: userData.image,
      branches: userData.branches || [],
      days: userData.days || [],
    } as User;
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    throw error;
  }
}

// Función auxiliar para hashear contraseñas (útil para crear usuarios)
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Obtener nombre completo de un usuario por UID
export async function getUserNameByUid(uid: string): Promise<string> {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return 'Usuario no encontrado';
    }
    
    const userData = querySnapshot.docs[0].data();
    return `${userData.name} ${userData.surname}`;
  } catch (error) {
    console.error('Error al obtener nombre de usuario:', error);
    return 'Error al cargar';
  }
}

// ============= FUNCIONES CRUD PARA USUARIOS =============

// Obtener todos los usuarios
export async function getAllUsers(): Promise<User[]> {
  try {
    const usersRef = collection(db, 'users');
    const querySnapshot = await getDocs(usersRef);
    
    return querySnapshot.docs.map(doc => ({
      uid: doc.id,
      name: doc.data().name,
      surname: doc.data().surname,
      dni: doc.data().dni,
      cellphone: doc.data().cellphone,
      password: doc.data().password,
      role: doc.data().role,
      image: doc.data().image,
      branches: doc.data().branches || [],
      days: doc.data().days || [],
    } as User));
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    throw error;
  }
}

// Obtener un usuario por ID
export async function getUserById(uid: string): Promise<User | null> {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    
    if (!userDoc.exists()) {
      return null;
    }
    
    const userData = userDoc.data();
    return {
      uid: userDoc.id,
      name: userData.name,
      surname: userData.surname,
      dni: userData.dni,
      cellphone: userData.cellphone,
      password: userData.password,
      role: userData.role,
      image: userData.image,
      branches: userData.branches || [],
      days: userData.days || [],
    } as User;
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    throw error;
  }
}

// Crear un nuevo usuario
export async function createUser(userData: Omit<User, 'uid' | 'password'> & { password: string }): Promise<User> {
  try {
    // Hashear la contraseña antes de guardar
    const hashedPassword = await hashPassword(userData.password);
    
    const userRef = await addDoc(collection(db, 'users'), {
      name: userData.name,
      surname: userData.surname,
      dni: userData.dni,
      cellphone: userData.cellphone,
      password: hashedPassword,
      role: userData.role,
      image: userData.image || '',
      branches: userData.branches || [],
      days: userData.days || [],
    });
    
    // Actualizar el documento con su propio uid
    await updateDoc(userRef, { uid: userRef.id });
    
    return {
      uid: userRef.id,
      ...userData,
      password: hashedPassword,
    };
  } catch (error) {
    console.error('Error al crear usuario:', error);
    throw error;
  }
}

// Actualizar un usuario existente
export async function updateUser(uid: string, userData: Partial<Omit<User, 'uid'>> & { password?: string }): Promise<void> {
  try {
    const updateData: any = { ...userData };
    
    // Si se proporciona una nueva contraseña, hashearla
    if (userData.password) {
      updateData.password = await hashPassword(userData.password);
    }
    
    await updateDoc(doc(db, 'users', uid), updateData);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    throw error;
  }
}

// Eliminar un usuario
export async function deleteUser(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    throw error;
  }
}
