import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Save } from 'lucide-react'

export default function TicketForm({ onTicketCreated, onClose, ticketToEdit }) {
  const [title, setTitle] = useState(ticketToEdit?.title || '')
  const [description, setDescription] = useState(ticketToEdit?.description || '')
  const [categoryId, setCategoryId] = useState(ticketToEdit?.category_id || '')
  const [priority, setPriority] = useState(ticketToEdit?.priority || 'medium')
  const [assignedTo, setAssignedTo] = useState(ticketToEdit?.assigned_to || '')

  const [categories, setCategories] = useState([])
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const { data: catData } = await supabase.from('categories').select('*').order('name')
    if (catData) setCategories(catData)
    const { data: empData } = await supabase.from('employees').select('id, first_name, last_name').order('first_name')
    if (empData) setEmployees(empData)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { title, description, priority, category_id: categoryId || null, assigned_to: assignedTo || null }

    let error;
    if (ticketToEdit) {
      const res = await supabase.from('tickets').update(payload).eq('id', ticketToEdit.id)
      error = res.error
    } else {
      const res = await supabase.from('tickets').insert([payload])
      error = res.error
    }

    if (!error) {
      onTicketCreated()
      onClose()
    }
  }

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
      <h3 className="text-lg font-bold mb-6 text-slate-800">{ticketToEdit ? 'Editar Ticket' : 'Nuevo Ticket'}</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase ml-1">Título</label>
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase ml-1">Asignar a</label>
          <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm">
            <option value="">Sin Asignar</option>
            {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Categoría</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm">
              <option value="">Selecciona...</option>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Prioridad</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm">
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase ml-1">Descripción</label>
          <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none" />
        </div>
        <div className="pt-4 border-t border-slate-100">
          <button type="submit" className="w-full bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-sm flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> {ticketToEdit ? 'Guardar Cambios' : 'Crear Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}