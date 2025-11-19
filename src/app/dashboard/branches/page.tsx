'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAllBranches, createBranch, updateBranch, deleteBranch, getCashRegistersByBranch, getSalesByBranch } from '@/lib/branches';
import { Branch } from '@/types/branch';
import ProtectedRoute from '@/components/ProtectedRoute';

const DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'];

export default function BranchesPage() {
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    cellphone: '',
    days: [] as string[],
  });

  // Cargar sucursales
  const loadBranches = async () => {
    try {
      setLoading(true);
      const branchesData = await getAllBranches();
      setBranches(branchesData);
    } catch (error) {
      console.error('Error al cargar sucursales:', error);
      alert('Error al cargar las sucursales');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  // Abrir modal para crear
  const handleCreate = () => {
    setModalMode('create');
    setSelectedBranch(null);
    setFormData({
      name: '',
      address: '',
      cellphone: '',
      days: [],
    });
    setShowModal(true);
  };

  // Abrir modal para editar
  const handleEdit = (branch: Branch) => {
    setModalMode('edit');
    setSelectedBranch(branch);
    setFormData({
      name: branch.name,
      address: branch.address,
      cellphone: branch.cellphone,
      days: branch.days || [],
    });
    setShowModal(true);
  };

  // Manejar cambios en los días seleccionados
  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  // Guardar (crear o actualizar)
  const handleSave = async () => {
    try {
      if (!formData.name.trim()) {
        alert('El nombre de la sucursal es requerido');
        return;
      }

      if (modalMode === 'create') {
        await createBranch({
          name: formData.name,
          address: formData.address,
          cellphone: formData.cellphone,
          days: formData.days,
        });
        alert('Sucursal creada exitosamente');
      } else if (selectedBranch) {
        await updateBranch(selectedBranch.uid, {
          name: formData.name,
          address: formData.address,
          cellphone: formData.cellphone,
          days: formData.days,
        });
        alert('Sucursal actualizada exitosamente');
      }
      
      setShowModal(false);
      loadBranches();
    } catch (error) {
      console.error('Error al guardar sucursal:', error);
      alert('Error al guardar la sucursal');
    }
  };

  // Eliminar sucursal
  const handleDelete = async (branch: Branch) => {
    // Obtener conteo real de cajas y ventas
    let cashCount = 0;
    let salesCount = 0;
    
    try {
      const cashData = await getCashRegistersByBranch(branch.uid);
      const salesData = await getSalesByBranch(branch.uid);
      cashCount = cashData.length;
      salesCount = salesData.length;
    } catch (error) {
      console.error('Error al obtener conteos:', error);
    }
    
    const confirmMessage = `⚠️ ADVERTENCIA: ¿Estás seguro de eliminar la sucursal?\n\n` +
      `Nombre: ${branch.name}\n` +
      `Dirección: ${branch.address || 'No especificada'}\n` +
      `Registros de cajas: ${cashCount}\n` +
      `Registros de ventas: ${salesCount}\n\n` +
      `Esta acción eliminará TODA la información asociada y NO se puede deshacer.`;
    
    if (!confirm(confirmMessage)) {
      return;
    }
    
    try {
      await deleteBranch(branch.uid);
      alert('✓ Sucursal eliminada exitosamente');
      loadBranches();
    } catch (error) {
      console.error('Error al eliminar sucursal:', error);
      alert('✗ Error al eliminar la sucursal. Por favor intenta nuevamente.');
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Sucursales</h1>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                + Nueva Sucursal
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-gray-600">Cargando sucursales...</div>
            </div>
          ) : branches.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 mb-4">No hay sucursales registradas</p>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Crear primera sucursal
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((branch) => (
                <div key={branch.uid} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                  <div 
                    className="mb-4 cursor-pointer"
                    onClick={() => router.push(`/dashboard/branches/${branch.uid}`)}
                  >
                    <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-blue-600 transition">{branch.name}</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-start">
                        <svg className="w-5 h-5 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>{branch.address || 'Sin dirección'}</span>
                      </div>
                      <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span>{branch.cellphone || 'Sin teléfono'}</span>
                      </div>
                    </div>
                  </div>

                  {branch.days && branch.days.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Días de atención:</h4>
                      <div className="flex flex-wrap gap-2">
                        {branch.days.map((day, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => router.push(`/dashboard/branches/${branch.uid}`)}
                    className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                  >
                    Ver Detalles
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {modalMode === 'create' ? 'Crear Sucursal' : 'Editar Sucursal'}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la Sucursal *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: Sucursal Centro"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dirección
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: Av. Principal 123"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formData.cellphone}
                    onChange={(e) => setFormData({ ...formData, cellphone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: +54 9 11 1234-5678"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Días de Atención
                  </label>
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
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {modalMode === 'create' ? 'Crear' : 'Guardar Cambios'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
