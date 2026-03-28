import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import TicketList from '../components/TicketList'
import TicketForm from '../components/TicketForm'
import { Plus, X, Search, Filter, Tag, Users } from 'lucide-react'

export default function Tickets() {
  const [showForm, setShowForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [editingTicket, setEditingTicket] = useState(null) // Nuevo para edición
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedPriority, setSelectedPriority] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState('')
  
  const [categories, setCategories] = useState([])
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    fetchCategories()
    fetchEmployees()
  }, [])

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('id, name').order('name')
    if (data) setCategories(data)
  }

  const fetchEmployees = async () => {
    const { data } = await supabase.from('employees').select('id, first_name, last_name').order('first_name')
    if (data) setEmployees(data)
  }

  const handleTicketCreated = () => {
    setRefreshKey(prev => prev + 1)
    setEditingTicket(null)
    setShowForm(false)
  }

  const handleEditTicket = (ticket) => {
    setEditingTicket(ticket)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingTicket(null)
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Gestión de Tickets</h1>
          <p className="text-slate-500 mt-1">Administra y resuelve las incidencias reportadas.</p>
        </div>
        <button
          onClick={() => editingTicket ? handleCloseForm() : setShowForm(!showForm)}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg ${
            showForm 
              ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 hover:shadow-indigo-200'
          }`}
        >
          {showForm ? <><X className="w-5 h-5" /> Cancelar</> : <><Plus className="w-5 h-5" /> Nuevo Ticket</>}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar por título de ticket..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 rounded-2xl transition-all outline-none text-sm font-medium"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[140px]">
                <Users className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Personal</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
                  ))}
                </select>
              </div>

              <div className="relative flex-1 min-w-[140px]">
                <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Categorías</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="relative flex-1 min-w-[140px]">
                <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Cualquier Estado</option>
                  <option value="open">Abierto</option>
                  <option value="in_progress">En Progreso</option>
                  <option value="resolved">Resuelto</option>
                  <option value="closed">Cerrado</option>
                </select>
              </div>

              <div className="relative flex-1 min-w-[140px]">
                <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 rounded-xl transition-all outline-none text-xs font-bold uppercase tracking-tight appearance-none cursor-pointer"
                >
                  <option value="">Cualquier Prioridad</option>
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>
              
              <button 
                onClick={() => { setSearchQuery(''); setSelectedCategory(''); setSelectedStatus(''); setSelectedPriority(''); setSelectedEmployee(''); }}
                className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
            <TicketList 
              key={`${refreshKey}-${searchQuery}-${selectedCategory}-${selectedStatus}-${selectedPriority}-${selectedEmployee}`} 
              searchQuery={searchQuery} 
              categoryId={selectedCategory}
              status={selectedStatus}
              priority={selectedPriority}
              employeeId={selectedEmployee}
              onEdit={handleEditTicket} // PASAMOS LA FUNCIÓN DE EDITAR
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          {showForm && (
            <div className="sticky top-8 animate-in slide-in-from-right duration-300">
              <TicketForm 
                onTicketCreated={handleTicketCreated} 
                onClose={handleCloseForm} 
                ticketToEdit={editingTicket} // PASAMOS EL TICKET A EDITAR
              />
            </div>
          )}
          
          {!showForm && (
            <div className="bg-indigo-50 rounded-3xl p-8 border border-indigo-100">
              <h3 className="text-lg font-bold text-indigo-900 mb-3">Estadísticas Rápidas</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-indigo-600">Tickets Abiertos</span>
                  <span className="font-bold text-indigo-900">12</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-indigo-600">Tiempo de respuesta</span>
                  <span className="font-bold text-indigo-900">2.4h</span>
                </div>
                <div className="w-full bg-indigo-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full w-[65%]" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}