'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getBranchById, getCashRegistersByBranch } from '@/lib/branches';
import { getUserNameByUid } from '@/lib/auth';
import { Branch, CashRegister } from '@/types/branch';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function CashPage() {
  const router = useRouter();
  const params = useParams();
  const branchId = params?.id as string;

  const [branch, setBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);
  const [cashRegisters, setCashRegisters] = useState<Array<{ id: string; data: CashRegister; employeeName: string }>>([]);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Cargar sucursal y cajas
  const loadData = async () => {
    try {
      setLoading(true);
      const branchData = await getBranchById(branchId);
      if (branchData) {
        setBranch(branchData);
        
        // Obtener cajas desde la subcolección
        const cashArray = await getCashRegistersByBranch(branchId);
        
        // Obtener nombres de empleados
        const cashWithNames = await Promise.all(
          cashArray.map(async (cash) => ({
            ...cash,
            employeeName: await getUserNameByUid(cash.data.employee)
          }))
        );
        
        setCashRegisters(cashWithNames);
      } else {
        alert('Sucursal no encontrada');
        router.push('/dashboard/branches');
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (branchId) {
      loadData();
    }
  }, [branchId]);

  // Ordenar cajas por fecha
  const sortCashRegisters = () => {
    const sorted = [...cashRegisters].sort((a, b) => {
      const dateA = getTimestamp(a.data.date);
      const dateB = getTimestamp(b.data.date);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
    setCashRegisters(sorted);
    setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest');
  };

  // Convertir timestamp a número para comparar
  const getTimestamp = (timestamp: any): number => {
    if (!timestamp) return 0;
    if (timestamp.seconds) return timestamp.seconds * 1000;
    if (typeof timestamp === 'string') return new Date(timestamp).getTime();
    if (timestamp instanceof Date) return timestamp.getTime();
    if (typeof timestamp === 'number') return timestamp;
    return 0;
  };

  // Calcular la diferencia correcta
  const calculateDifference = (data: CashRegister) => {
    const ingresos = data.register.filter(m => m.type === 'income').reduce((sum, m) => sum + m.amount, 0);
    const retiros = data.register.filter(m => m.type === 'outcome').reduce((sum, m) => sum + m.amount, 0);
    const expected = data.cash + ingresos + data.initial - retiros;
    return data.closeAmount - expected;
  };

  // Formatear fecha desde timestamp de Firebase
  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    
    try {
      let date: Date;
      
      // Si es un timestamp de Firestore
      if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } 
      // Si es una string ISO
      else if (typeof timestamp === 'string') {
        date = new Date(timestamp);
      }
      // Si ya es un Date
      else if (timestamp instanceof Date) {
        date = timestamp;
      }
      // Si es un timestamp en milisegundos
      else if (typeof timestamp === 'number') {
        date = new Date(timestamp);
      }
      else {
        return String(timestamp);
      }
      
      // Formato: DD/MM/YYYY HH:MM
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return String(timestamp);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-gray-600">Cargando cajas...</div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={() => router.push(`/dashboard/branches/${branchId}`)}
                  className="mr-4 text-gray-600 hover:text-gray-900"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Cajas - {branch?.name}</h1>
                  <p className="text-sm text-gray-600">Gestión de cajas registradoras</p>
                </div>
              </div>
              {cashRegisters.length > 0 && (
                <button
                  onClick={sortCashRegisters}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                  </svg>
                  {sortOrder === 'newest' ? 'Más recientes' : 'Más antiguas'}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {cashRegisters.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-gray-600">No hay registros de cajas en esta sucursal</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cashRegisters.map(({ id, data, employeeName }) => (
                <div key={id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6 flex flex-col">
                  {/* Header de la tarjeta */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      data.close 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {data.close ? 'Cerrada' : 'Abierta'}
                    </div>
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>

                  {/* Información de la caja */}
                  <div className="space-y-3 mb-4 flex-grow">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Empleado</p>
                      <p className="text-sm font-medium text-gray-900 truncate">{employeeName}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Monto Inicial</p>
                        <p className="text-lg font-bold text-blue-600">${data.initial}</p>
                      </div>
                      {data.close && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Monto Cierre</p>
                          <p className="text-lg font-bold text-red-600">${data.closeAmount}</p>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 mb-1">Fecha Apertura</p>
                      <p className="text-xs text-gray-900">{formatDate(data.date)}</p>
                    </div>

                    {data.close && data.closeTime && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Fecha Cierre</p>
                        <p className="text-xs text-gray-900">{formatDate(data.closeTime)}</p>
                      </div>
                    )}
                  </div>

                  {/* Diferencia (si está cerrada) */}
                  {data.close && (() => {
                    const diff = calculateDifference(data);
                    return (
                      <div className="pt-3 border-t border-gray-200 mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Diferencia:</span>
                          <span className={`text-sm font-bold ${
                            diff >= 0 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {diff >= 0 ? '+' : ''}${diff.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Botón Ver Detalles */}
                  <button
                    onClick={() => router.push(`/dashboard/branches/${branchId}/cash/${id}`)}
                    className="w-full mt-auto px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium"
                  >
                    Ver Detalles
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
