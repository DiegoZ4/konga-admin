'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getBranchById, updateBranch, deleteBranch, getCashRegistersByBranch, getSalesByBranch } from '@/lib/branches';
import { Branch } from '@/types/branch';
import ProtectedRoute from '@/components/ProtectedRoute';

const DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'];

export default function BranchDetailPage() {
  const router = useRouter();
  const params = useParams();
  const branchId = params?.id as string;

  const [branch, setBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [cashCount, setCashCount] = useState(0);
  const [salesCount, setSalesCount] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    cellphone: '',
    days: [] as string[],
  });

  // Cargar sucursal
  const loadBranch = async () => {
    try {
      setLoading(true);
      const branchData = await getBranchById(branchId);
      if (branchData) {
        setBranch(branchData);
        setFormData({
          name: branchData.name,
          address: branchData.address,
          cellphone: branchData.cellphone,
          days: branchData.days || [],
        });
        
        // Obtener conteo de cajas y ventas
        const cashData = await getCashRegistersByBranch(branchId);
        const salesData = await getSalesByBranch(branchId);
        setCashCount(cashData.length);
        setSalesCount(salesData.length);
      } else {
        alert('Sucursal no encontrada');
        router.push('/dashboard/branches');
      }
    } catch (error) {
      console.error('Error al cargar sucursal:', error);
      alert('Error al cargar la sucursal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (branchId) {
      loadBranch();
    }
  }, [branchId]);

  // Manejar cambios en los días seleccionados
  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  // Guardar cambios
  const handleSave = async () => {
    try {
      await updateBranch(branchId, formData);
      alert('Sucursal actualizada exitosamente');
      setEditing(false);
      loadBranch();
    } catch (error) {
      console.error('Error al actualizar sucursal:', error);
      alert('Error al actualizar la sucursal');
    }
  };

  // Cancelar edición
  const handleCancel = () => {
    if (branch) {
      setFormData({
        name: branch.name,
        address: branch.address,
        cellphone: branch.cellphone,
        days: branch.days || [],
      });
    }
    setEditing(false);
  };

  // Eliminar sucursal
  const handleDelete = async () => {
    if (!branch) return;

    const confirmMessage = `¿Estás seguro de que deseas eliminar la sucursal "${branch.name}"?\n\n` +
      `Esta sucursal tiene:\n` +
      `- ${cashCount} registros de caja\n` +
      `- ${salesCount} ventas registradas\n\n` +
      `Esta acción NO se puede deshacer.`;

    if (window.confirm(confirmMessage)) {
      try {
        await deleteBranch(branchId);
        alert('Sucursal eliminada exitosamente');
        router.push('/dashboard/branches');
      } catch (error) {
        console.error('Error al eliminar sucursal:', error);
        alert('Error al eliminar la sucursal');
      }
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-gray-600">Cargando sucursal...</div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!branch) {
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
                  onClick={() => router.push('/dashboard/branches')}
                  className="mr-4 text-gray-600 hover:text-gray-900"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{branch.name}</h1>
                  <p className="text-sm text-gray-600">Detalle de sucursal</p>
                </div>
              </div>
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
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
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Guardar Cambios
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Información de la sucursal */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Información de la Sucursal</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <p className="text-gray-900">{branch.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dirección
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <p className="text-gray-900">{branch.address || 'Sin dirección'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    {editing ? (
                      <input
                        type="tel"
                        value={formData.cellphone}
                        onChange={(e) => setFormData({ ...formData, cellphone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <p className="text-gray-900">{branch.cellphone || 'Sin teléfono'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Días de Atención
                    </label>
                    {editing ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {DAYS_OF_WEEK.map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleDayToggle(day)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                              formData.days.includes(day)
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {branch.days && branch.days.length > 0 ? (
                          branch.days.map((day, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                            >
                              {day}
                            </span>
                          ))
                        ) : (
                          <p className="text-gray-500">No hay días configurados</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Accesos rápidos */}
            <div className="space-y-6">
              {/* Botón Cajas */}
              <button
                onClick={() => router.push(`/dashboard/branches/${branchId}/cash`)}
                className="w-full bg-white rounded-lg shadow hover:shadow-lg transition p-6 text-left"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Cajas</h3>
                <p className="text-sm text-gray-600 mb-2">Gestionar cajas registradoras</p>
                <p className="text-2xl font-bold text-purple-600">{cashCount}</p>
                <p className="text-xs text-gray-500">registros de caja</p>
              </button>

              {/* Botón Ventas */}
              <button
                onClick={() => router.push(`/dashboard/branches/${branchId}/sales`)}
                className="w-full bg-white rounded-lg shadow hover:shadow-lg transition p-6 text-left"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Ventas</h3>
                <p className="text-sm text-gray-600 mb-2">Ver historial de ventas</p>
                <p className="text-2xl font-bold text-green-600">{salesCount}</p>
                <p className="text-xs text-gray-500">ventas registradas</p>
              </button>
            </div>

            {/* Zona de peligro - Eliminar */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="bg-red-50 rounded-lg p-6">
                <h3 className="text-lg font-bold text-red-900 mb-2">Zona de Peligro</h3>
                <p className="text-sm text-red-700 mb-4">
                  Eliminar esta sucursal eliminará todos sus datos asociados. Esta acción no se puede deshacer.
                </p>
                <button
                  onClick={handleDelete}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                >
                  Eliminar Sucursal
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
