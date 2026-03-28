import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Trash2, Edit2 } from 'lucide-react'

export default function TicketList({ searchQuery, categoryId, status, priority, employeeId, onEdit }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTickets()
  }, [searchQuery, categoryId, status, priority, employeeId])

  const fetchTickets = async () => {
    setLoading(true)
    let query = supabase.from('tickets').select(`*, categories(name), employees(first_name, last_name)`).order('created_at', { ascending: false })

    if (searchQuery) query = query.ilike('title', `%${searchQuery}%`)
    if (categoryId) query = query.eq('category_id', categoryId)
    if (status) query = query.eq('status', status)
    if (priority) query = query.eq('priority', priority)
    if (employeeId) query = query.eq('assigned_to', employeeId)

    const { data } = await query
    if (data) setTickets(data)
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if(!confirm('¿Eliminar este ticket?')) return
    await supabase.from('tickets').delete().eq('id', id)
    fetchTickets()
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse whitespace-nowrap">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Ticket</th>
            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
              {employeeId ? 'Descripción' : 'Asignado a'}
            </th>
            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Estado / Prioridad</th>
            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4">
                <p className="font-bold text-slate-700">{ticket.title}</p>
                <p className="text-slate-400 text-[10px]">{ticket.categories?.name}</p>
              </td>
              <td className="px-6 py-4">
                {employeeId ? (
                  <p className="text-xs text-slate-500 italic max-w-[180px] truncate">{ticket.description || 'Sin descripción'}</p>
                ) : (
                  <span className="text-sm font-medium text-slate-700">
                    {ticket.employees ? `${ticket.employees.first_name} ${ticket.employees.last_name}` : 'Sin asignar'}
                  </span>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-1">
                   <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-slate-100 text-slate-600">{ticket.status}</span>
                   <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-indigo-50 text-indigo-600">{ticket.priority}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-2">
                  <button onClick={() => onEdit(ticket)} className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(ticket.id)} className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {/* MENSAJE DE "NO TIENE TICKETS" PERSONALIZADO */}
          {!loading && tickets.length === 0 && (
            <tr>
              <td colSpan="4" className="px-6 py-12 text-center text-slate-400 italic">
                {employeeId ? 'Este usuario no tiene tickets' : 'No hay tickets registrados'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}