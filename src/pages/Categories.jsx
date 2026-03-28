import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, Edit2, Trash2, Tag, Save, X } from 'lucide-react'
import ConfirmModal from '../components/ConfirmModal'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Estados para el formulario (Create/Update)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Estados para el Modal de Confirmación
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  // 📖 READ: Obtener categorías
  const fetchCategories = async () => {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('name')
    if (data) setCategories(data)
    setLoading(false)
  }

  // ✍️ CREATE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    let result;
    if (editingId) {
      result = await supabase.from('categories')
        .update({ name, description })
        .eq('id', editingId)
    } else {
      result = await supabase.from('categories')
        .insert([{ name, description }])
    }

    if (result.error) {
      alert('Error: ' + result.error.message)
    } else {
      setName('')
      setDescription('')
      setEditingId(null)
      fetchCategories()
    }
    setLoading(false)
  }


  // 🗑️ DELETE
  const prepareDelete = (category) => {
    setCategoryToDelete(category)
    setIsModalOpen(true)
  }

  const handleDelete = async () => {
    if (!categoryToDelete) return
    setIsDeleting(true)
    const { error } = await supabase.from('categories').delete().eq('id', categoryToDelete.id)
    
    if (error) {
      alert('Error al eliminar: ' + error.message)
    } else {
      fetchCategories()
    }
    
    setIsDeleting(false)
    setIsModalOpen(false)
    setCategoryToDelete(null)
  }

  const handleEdit = (category) => {
    setEditingId(category.id)
    setName(category.name)
    setDescription(category.description)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-3 rounded-2xl text-white">
          <Tag className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Categorías</h1>
          <p className="text-slate-500 text-sm">Administra las etiquetas de clasificación.</p>
        </div>
      </div>

      {/* Formulario Simple */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          {editingId ? <><Edit2 className="w-4 h-4 text-indigo-600" /> Editar Categoría</> : <><Plus className="w-4 h-4 text-indigo-600" /> Nueva Categoría</>}
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            placeholder="Nombre" 
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <input 
            type="text" 
            placeholder="Descripción (opcional)" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-[2] px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <div className="flex gap-2">
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2">
              <Save className="w-4 h-4" /> {editingId ? 'Guardar' : 'Crear'}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={() => { setEditingId(null); setName(''); setDescription(''); }}
                className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl hover:bg-slate-200 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Lista de Categorías */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Cargando categorías...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Nombre</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest hidden md:table-cell">Descripción</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 font-semibold text-slate-700">{cat.name}</td>
                  <td className="px-6 py-4 text-slate-500 text-sm hidden md:table-cell">{cat.description}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 transition-opacity">
                      <button 
                        onClick={() => handleEdit(cat)} 
                        title="Editar"
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => prepareDelete(cat)} 
                        title="Eliminar"
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="3" className="px-6 py-12 text-center text-slate-400 italic">No hay categorías registradas</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal de Confirmación Pro */}
      <ConfirmModal 
        isOpen={isModalOpen}
        loading={isDeleting}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar categoría?"
        message={`Estás a punto de eliminar "${categoryToDelete?.name}". Esta acción no se puede deshacer.`}
      />
    </div>
  )
}
