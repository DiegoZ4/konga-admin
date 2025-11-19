'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getBranchById, getCashRegisterById, updateCashRegister, deleteCashRegister } from '@/lib/branches';
import { getUserNameByUid } from '@/lib/auth';
import { Branch, CashRegister } from '@/types/branch';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function CashDetailPage() {
  const router = useRouter();
  const params = useParams();
  const branchId = params?.id as string;
  const cashId = params?.cashId as string;

  const [branch, setBranch] = useState<Branch | null>(null);
  const [cash, setCash] = useState<CashRegister | null>(null);
  const [employeeName, setEmployeeName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    initial: 0,
    closeAmount: 0,
    close: false,
    card: 0,
    cash: 0,
    qr: 0,
    closeTime: '',
  });
  const [registers, setRegisters] = useState<Array<{ amount: number; concept: string; type: 'income' | 'outcome' }>>([]);
  const [showAddRegister, setShowAddRegister] = useState(false);
  const [newRegister, setNewRegister] = useState({
    amount: 0,
    concept: '',
    type: 'income' as 'income' | 'outcome'
  });

  // Cargar datos
  const loadData = async () => {
    try {
      setLoading(true);
      const branchData = await getBranchById(branchId);
      const cashData = await getCashRegisterById(branchId, cashId);
      
      if (branchData && cashData) {
        setBranch(branchData);
        setCash(cashData);
        setFormData({
          initial: cashData.initial,
          closeAmount: cashData.closeAmount,
          close: cashData.close,
          card: cashData.card,
          cash: cashData.cash,
          qr: cashData.qr,
          closeTime: cashData.closeTime ? formatDateForInput(cashData.closeTime) : '',
        });
        setRegisters(cashData.register || []);
        
        // Obtener nombre del empleado
        const name = await getUserNameByUid(cashData.employee);
        setEmployeeName(name);
      } else {
        alert('Caja o sucursal no encontrada');
        router.push(`/dashboard/branches/${branchId}/cash`);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (branchId && cashId) {
      loadData();
    }
  }, [branchId, cashId]);

  // Convertir timestamp a formato datetime-local (YYYY-MM-DDTHH:MM)
  const formatDateForInput = (timestamp: any): string => {
    if (!timestamp) return '';
    
    try {
      let date: Date;
      
      if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } else if (typeof timestamp === 'string') {
        date = new Date(timestamp);
      } else if (timestamp instanceof Date) {
        date = timestamp;
      } else if (typeof timestamp === 'number') {
        date = new Date(timestamp);
      } else {
        return '';
      }
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch (error) {
      return '';
    }
  };

  // Formatear fecha para mostrar
  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    
    try {
      let date: Date;
      
      if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } else if (typeof timestamp === 'string') {
        date = new Date(timestamp);
      } else if (timestamp instanceof Date) {
        date = timestamp;
      } else if (typeof timestamp === 'number') {
        date = new Date(timestamp);
      } else {
        return String(timestamp);
      }
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (error) {
      return String(timestamp);
    }
  };

  // Toggle estado de caja (abierta/cerrada)
  const toggleCashStatus = () => {
    setFormData({ ...formData, close: !formData.close });
  };

  // Agregar nuevo registro
  const handleAddRegister = () => {
    if (newRegister.amount <= 0) {
      alert('El monto debe ser mayor a 0');
      return;
    }
    setRegisters([...registers, newRegister]);
    setNewRegister({ amount: 0, concept: '', type: 'income' });
    setShowAddRegister(false);
  };

  // Eliminar registro
  const handleDeleteRegister = (index: number) => {
    if (window.confirm('¿Eliminar este registro?')) {
      setRegisters(registers.filter((_, i) => i !== index));
    }
  };

  // Guardar cambios
  const handleSave = async () => {
    try {
      // Convertir closeTime de string a timestamp si existe
      const dataToSave: any = {
        ...formData,
        register: registers
      };
      
      // Si hay closeTime y está en formato datetime-local, convertir a Date
      if (formData.closeTime && formData.close) {
        dataToSave.closeTime = new Date(formData.closeTime);
      }
      
      await updateCashRegister(branchId, cashId, dataToSave);
      alert('Caja actualizada exitosamente');
      setEditing(false);
      loadData();
    } catch (error) {
      console.error('Error al actualizar caja:', error);
      alert('Error al actualizar la caja');
    }
  };

  // Calcular la diferencia correcta
  const calculateDifference = (closeAmt: number, cashAmt: number, initialAmt: number, registerList: Array<{amount: number; type: string}>) => {
    const ingresos = registerList.filter(m => m.type === 'income').reduce((sum, m) => sum + m.amount, 0);
    const retiros = registerList.filter(m => m.type === 'outcome').reduce((sum, m) => sum + m.amount, 0);
    const expected = cashAmt + ingresos + initialAmt - retiros;
    return closeAmt - expected;
  };

  // Cancelar edición
  const handleCancel = () => {
    if (cash) {
      setFormData({
        initial: cash.initial,
        closeAmount: cash.closeAmount,
        close: cash.close,
        card: cash.card,
        cash: cash.cash,
        qr: cash.qr,
        closeTime: cash.closeTime ? formatDateForInput(cash.closeTime) : '',
      });
      setRegisters(cash.register || []);
    }
    setShowAddRegister(false);
    setNewRegister({ amount: 0, concept: '', type: 'income' });
    setEditing(false);
  };

  // Eliminar caja
  const handleDelete = async () => {
    if (!cash) return;

    const confirmMessage = `¿Estás seguro de que deseas eliminar esta caja?\n\n` +
      `Empleado: ${employeeName}\n` +
      `Monto inicial: $${cash.initial}\n` +
      `Estado: ${cash.close ? 'Cerrada' : 'Abierta'}\n\n` +
      `Esta acción NO se puede deshacer.`;

    if (window.confirm(confirmMessage)) {
      try {
        await deleteCashRegister(branchId, cashId);
        alert('Caja eliminada exitosamente');
        router.push(`/dashboard/branches/${branchId}/cash`);
      } catch (error) {
        console.error('Error al eliminar caja:', error);
        alert('Error al eliminar la caja');
      }
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-gray-600">Cargando caja...</div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!cash || !branch) {
    return null;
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
                  onClick={() => router.push(`/dashboard/branches/${branchId}/cash`)}
                  className="mr-4 text-gray-600 hover:text-gray-900"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Detalle de Caja</h1>
                  <p className="text-sm text-gray-600">{branch.name} - {formatDate(cash.date)}</p>
                </div>
              </div>
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                  Editar Información
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                  >
                    Guardar Cambios
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow p-6">
            {/* Estado */}
            <div className="mb-6">
              {editing ? (
                <button
                  onClick={toggleCashStatus}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer hover:opacity-80 ${
                    formData.close 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {formData.close ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Cerrada - Click para abrir
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                      </svg>
                      Abierta - Click para cerrar
                    </>
                  )}
                </button>
              ) : (
                <div className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${
                  cash.close 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {cash.close ? 'Cerrada' : 'Abierta'}
                </div>
              )}
            </div>

            {/* Información básica */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Empleado
                </label>
                <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                  {employeeName}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de Apertura
                </label>
                <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                  {formatDate(cash.date)}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monto Inicial
                </label>
                {editing ? (
                  <input
                    type="number"
                    value={formData.initial}
                    onChange={(e) => setFormData({ ...formData, initial: Number(e.target.value) })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gray-50 rounded-lg text-blue-600 font-bold text-lg">
                    ${cash.initial}
                  </div>
                )}
              </div>

              {(cash.close || (editing && formData.close)) && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha y Hora de Cierre
                    </label>
                    {editing ? (
                      <input
                        type="datetime-local"
                        value={formData.closeTime}
                        onChange={(e) => setFormData({ ...formData, closeTime: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    ) : (
                      <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                        {formatDate(cash.closeTime)}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monto de Cierre
                    </label>
                    {editing ? (
                      <input
                        type="number"
                        value={formData.closeAmount}
                        onChange={(e) => setFormData({ ...formData, closeAmount: Number(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    ) : (
                      <div className="px-4 py-3 bg-gray-50 rounded-lg text-red-600 font-bold text-lg">
                        ${cash.closeAmount}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Diferencia
                    </label>
                    {(() => {
                      const diff = editing 
                        ? calculateDifference(formData.closeAmount, formData.cash, formData.initial, registers)
                        : calculateDifference(cash.closeAmount, cash.cash, cash.initial, registers);
                      return (
                        <div className={`px-4 py-3 rounded-lg font-bold text-lg ${
                          diff >= 0
                            ? 'bg-green-50 text-green-600'
                            : 'bg-red-50 text-red-600'
                        }`}>
                          {diff >= 0 ? '+' : ''}${diff.toLocaleString()}
                        </div>
                      );
                    })()}
                  </div>
                </>
              )}
            </div>

            {/* Métodos de pago */}
            <div className="border-t border-gray-200 pt-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Métodos de Pago</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Efectivo (Cash)
                  </label>
                  {editing ? (
                    <input
                      type="number"
                      value={formData.cash}
                      onChange={(e) => setFormData({ ...formData, cash: Number(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg text-green-600 font-bold text-lg">
                      ${cash.cash}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tarjeta (Card)
                  </label>
                  {editing ? (
                    <input
                      type="number"
                      value={formData.card}
                      onChange={(e) => setFormData({ ...formData, card: Number(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg text-blue-600 font-bold text-lg">
                      ${cash.card}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    QR
                  </label>
                  {editing ? (
                    <input
                      type="number"
                      value={formData.qr}
                      onChange={(e) => setFormData({ ...formData, qr: Number(e.target.value) })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 rounded-lg text-purple-600 font-bold text-lg">
                      ${cash.qr}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Registro de movimientos */}
            <div className="border-t border-gray-200 pt-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Registro de Ingresos y Retiros</h3>
                {editing && (
                  <button
                    onClick={() => setShowAddRegister(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Agregar Registro
                  </button>
                )}
              </div>

              {registers && registers.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          #
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tipo
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Concepto
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Monto
                        </th>
                        {editing && (
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Acciones
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {registers.map((movement, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              movement.type === 'income' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {movement.type === 'income' ? 'Ingreso' : 'Retiro'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {movement.concept || 'Sin concepto especificado'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                            <span className={movement.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                              {movement.type === 'income' ? '+' : '-'}${movement.amount.toLocaleString()}
                            </span>
                          </td>
                          {editing && (
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <button
                                onClick={() => handleDeleteRegister(index)}
                                className="text-red-600 hover:text-red-800 font-medium text-sm"
                              >
                                Eliminar
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={editing ? 4 : 3} className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          Total Ingresos:
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-green-600 text-right">
                          +${registers
                            .filter(m => m.type === 'income')
                            .reduce((sum, m) => sum + m.amount, 0)
                            .toLocaleString()}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={editing ? 4 : 3} className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          Total Retiros:
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-red-600 text-right">
                          -${registers
                            .filter(m => m.type === 'outcome')
                            .reduce((sum, m) => sum + m.amount, 0)
                            .toLocaleString()}
                        </td>
                      </tr>
                      <tr className="border-t-2 border-gray-300">
                        <td colSpan={editing ? 4 : 3} className="px-6 py-4 text-base font-bold text-gray-900 text-right">
                          Balance:
                        </td>
                        <td className="px-6 py-4 text-base font-bold text-right">
                          <span className={
                            registers
                              .filter(m => m.type === 'income')
                              .reduce((sum, m) => sum + m.amount, 0) -
                            registers
                              .filter(m => m.type === 'outcome')
                              .reduce((sum, m) => sum + m.amount, 0) >= 0
                              ? 'text-green-600'
                              : 'text-red-600'
                          }>
                            ${(
                              registers
                                .filter(m => m.type === 'income')
                                .reduce((sum, m) => sum + m.amount, 0) -
                              registers
                                .filter(m => m.type === 'outcome')
                                .reduce((sum, m) => sum + m.amount, 0)
                            ).toLocaleString()}
                          </span>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No hay registros de ingresos o retiros aún.</p>
                  {editing && <p className="text-sm mt-2">Haz clic en "Agregar Registro" para crear uno.</p>}
                </div>
              )}
            </div>

          </div>

          {/* Modal para agregar registro */}
          {showAddRegister && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Agregar Registro</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo
                    </label>
                    <select
                      value={newRegister.type}
                      onChange={(e) => setNewRegister({ ...newRegister, type: e.target.value as 'income' | 'outcome' })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="income">Ingreso</option>
                      <option value="outcome">Retiro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monto
                    </label>
                    <input
                      type="number"
                      value={newRegister.amount}
                      onChange={(e) => setNewRegister({ ...newRegister, amount: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Concepto
                    </label>
                    <input
                      type="text"
                      value={newRegister.concept}
                      onChange={(e) => setNewRegister({ ...newRegister, concept: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Ej: Compra de suministros"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowAddRegister(false);
                      setNewRegister({ amount: 0, concept: '', type: 'income' });
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleAddRegister}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Agregar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Zona de peligro - Eliminar */}
          <div className="mt-8">
            <div className="bg-red-50 rounded-lg p-6">
              <h3 className="text-lg font-bold text-red-900 mb-2">Zona de Peligro</h3>
              <p className="text-sm text-red-700 mb-4">
                Eliminar este registro de caja eliminará todos sus datos. Esta acción no se puede deshacer.
              </p>
              <button
                onClick={handleDelete}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
              >
                Eliminar Caja
              </button>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
