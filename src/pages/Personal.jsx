import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, Edit2, Trash2, Save, X, Search, Filter, Tag, Briefcase } from 'lucide-react'
import ConfirmModal from '../components/ConfirmModal'

export default function Personal() {
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Estados de diseño y filtros (Estilo Tickets)
  const[showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  
  // Mapeo de estados para visualización amigable
  const statusConfig = {
    active: { label: 'Activo', color: 'bg-green-100 text-green-700' },
    on_leave: { label: 'De Permiso', color: 'bg-amber-100 text-amber-700' },
    suspended: { label: 'Suspendido', color: 'bg-red-100 text-red-700' },
    terminated: { label: 'Desvinculado', color: 'bg-slate-100 text-slate-700' }
  }

  // Estados para el formulario (Create/Update)
  const [firstName, setFirstName] = useState('')
  const[lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const[role, setRole] = useState('staff')
  const [status, setStatus] = useState('active')
  const[departmentId, setDepartmentId] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Estados para el Modal de Confirmación
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [employeeToDelete, setEmployeeToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    fetchData()
  },[])

  // 📖 READ: Obtener personal y departamentos
  const fetchData = async () => {
    setLoading(true)
    
    const { data: deptsData } = await supabase.from('departments').select('id, name').order('name')
    if (deptsData) setDepartments(deptsData)

    const { data: empsData } = await supabase
      .from('employees')
      .select('*, departments(name)')
      .order('first_name')
      
    if (empsData) setEmployees(empsData)
    
    setLoading(false)
  }

  // ✍️ CREATE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    const payload = {
      first_name: firstName,
      last_name: lastName,
      email,
      role,
      status,
      department_id: departmentId || null
    }

    let result;
    if (editingId) {
      result = await supabase.from('employees').update(payload).eq('id', editingId)
    } else {
      result = await supabase.from('employees').insert([payload])
    }

    if (result.error) {
      alert('Error: ' + result.error.message)
    } else {
      resetForm()
      setShowForm(false)
      fetchData()
    }
    setLoading(false)
  }

  const resetForm = () => {
    setFirstName('')
    setLastName('')
    setEmail('')
    setRole('staff')
    setStatus('active')
    setDepartmentId('')
    setEditingId(null)
  }

  const toggleForm = () => {
    if (showForm) {
      setShowForm(false)
      resetForm()
    } else {
      setShowForm(true)
    }
  }

  const handleEdit = (employee) => {
    setEditingId(employee.id)
    setFirstName(employee.first_name)
    setLastName(employee.last_name)
    setEmail(employee.email)
    setRole(employee.role)
    setStatus(employee.status)
    setDepartmentId(employee.department_id || '')
    setShowForm(true)
  }

  // 🗑️ DELETE
  const prepareDelete = (employee) => {
    setEmployeeToDelete(employee)
    setIsModalOpen(true)
  }

  const handleDelete = async () => {
    if (!employeeToDelete) return
    setIsDeleting(true)
    const { error } = await supabase.from('employees').delete().eq('id', employeeToDelete.id)
    
    if (error) {
      alert('Error al eliminar: ' + error.message)
    } else {
      fetchData()
    }
    
    setIsDeleting(false)
    setIsModalOpen(false)
    setEmployeeToDelete(null)
  }

  // Filtrado de empleados
  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.first_name} ${emp.last_name}`.toLowerCase()
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || emp.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDept = selectedDepartment ? emp.department_id === selectedDepartment : true
    const matchesRole = selectedRole ? emp.role === selectedRole : true
    const matchesStatus = selectedStatus ? emp.status === selectedStatus : true

    return matchesSearch && matchesDept && matchesRole && matchesStatus
  })

  // Estadísticas Rápidas
  const totalEmployees = employees.length
  const activeEmployees = employees.filter(e => e.status === 'active').length
  const activePercentage = totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header Estilo Tickets */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Personal</h1>
          <p className="text-slate-500 mt-1">Administra el equipo de trabajo y sus accesos.</p>
        </div>
        <button
          onClick={toggleForm}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg ${
            showForm 
              ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 hover:shadow-indigo-200'
          }`}
        >
          {showForm ? <><X className="w-5 h-5" /> Cancelar</> : <><Plus className="w-5 h-5" /> Nuevo Empleado</>}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* Columna Izquierda: Búsqueda, Filtros y Tabla */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Barra de búsqueda y filtros avanzada */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            {/* Fila 1: Búsqueda */}
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar por nombre, apellido o correo..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 rounded-2xl transition-all outline-none text-sm font-medium"
              />
            </div>
            
            {/* Fila 2: Selectores */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Filtro Departamento */}
              <div className="relative flex-1 min-w-[140px]">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Departamentos</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>

              {/* Filtro Rol */}
              <div className="relative flex-1 min-w-[140px]">
                <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Cualquier Rol</option>
                  <option value="staff">Staff</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="manager">Manager</option>
                  <option value="director">Director</option>
                </select>
              </div>

              {/* Filtro Estado */}
              <div className="relative flex-1 min-w-[140px]">
                <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Cualquier Estado</option>
                  <option value="active">Activo</option>
                  <option value="on_leave">De Permiso</option>
                  <option value="suspended">Suspendido</option>
                  <option value="terminated">Desvinculado</option>
                </select>
              </div>
              
              <button 
                onClick={() => { setSearchQuery(''); setSelectedDepartment(''); setSelectedRole(''); setSelectedStatus(''); }}
                className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                title="Limpiar todos los filtros"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Tabla de Resultados */}
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-1 sm:p-4 overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-slate-400">Cargando personal...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Empleado</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Rol / Estado</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Departamento</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-700">{emp.first_name} {emp.last_name}</p>
                          <p className="text-slate-400 text-xs">{emp.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{emp.role}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold w-fit ${statusConfig[emp.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                              {statusConfig[emp.status]?.label || emp.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-sm font-medium">
                          {emp.departments?.name || <span className="text-slate-300 italic">No asignado</span>}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            <button 
                              onClick={() => handleEdit(emp)} 
                              title="Editar"
                              className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => prepareDelete(emp)} 
                              title="Eliminar"
                              className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!loading && filteredEmployees.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">
                          No se encontraron empleados con los filtros actuales.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Columna Derecha: Formulario o Estadísticas */}
        <div className="lg:col-span-1">
          {showForm && (
            <div className="sticky top-8 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm animate-in slide-in-from-right duration-300">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                {editingId ? <><Edit2 className="w-5 h-5 text-indigo-600" /> Editar Empleado</> : <><Plus className="w-5 h-5 text-indigo-600" /> Nuevo Empleado</>}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Nombre</label>
                    <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Ej. Juan" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Apellido</label>
                    <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Ej. Pérez" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Correo</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="correo@empresa.com" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Rol</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm cursor-pointer">
                      <option value="staff">Staff</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="manager">Manager</option>
                      <option value="director">Director</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Estado</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm cursor-pointer">
                      <option value="active">Activo</option>
                      <option value="on_leave">De Permiso</option>
                      <option value="suspended">Suspendido</option>
                      <option value="terminated">Desvinculado</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">Departamento</label>
                    <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}
                      className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm cursor-pointer">
                      <option value="">Sin Departamento</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100">
                  <button type="submit" className="w-full bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all flex justify-center items-center gap-2 shadow-sm">
                    <Save className="w-5 h-5" /> {editingId ? 'Guardar Cambios' : 'Registrar Empleado'}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {!showForm && (
            <div className="sticky top-8 bg-indigo-50 rounded-3xl p-8 border border-indigo-100 animate-in fade-in duration-500">
              <h3 className="text-lg font-bold text-indigo-900 mb-6">Estadísticas Rápidas</h3>
              <div className="space-y-6">
                <div className="flex justify-between items-center text-sm border-b border-indigo-100/50 pb-3">
                  <span className="text-indigo-600 font-medium">Total Personal</span>
                  <span className="font-bold text-indigo-900 text-lg">{totalEmployees}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-indigo-100/50 pb-3">
                  <span className="text-indigo-600 font-medium">Personal Activo</span>
                  <span className="font-bold text-indigo-900 text-lg">{activeEmployees}</span>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-indigo-600 font-bold">Fuerza Laboral Activa</span>
                    <span className="font-bold text-indigo-900">{activePercentage}%</span>
                  </div>
                  <div className="w-full bg-indigo-200/50 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-1000" 
                      style={{ width: `${activePercentage}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Confirmación */}
      <ConfirmModal 
        isOpen={isModalOpen}
        loading={isDeleting}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar registro?"
        message={`Estás a punto de eliminar a "${employeeToDelete?.first_name} ${employeeToDelete?.last_name}". Esta acción no se puede deshacer.`}
      />
    </div>
  )
}