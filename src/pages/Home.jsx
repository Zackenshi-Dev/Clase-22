import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { LayoutDashboard, Ticket, Users, Layers, ArrowRight, UserCheck, Activity } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Home() {
  const [stats, setStats] = useState({
    tickets: 0,
    categories: 0,
    personal: 0,
    openTickets: 0,
    activePersonal: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const { count: ticketsCount } = await supabase.from('tickets').select('*', { count: 'exact', head: true })
    const { count: categoriesCount } = await supabase.from('categories').select('*', { count: 'exact', head: true })
    const { count: personalCount } = await supabase.from('employees').select('*', { count: 'exact', head: true })
    const { count: openCount } = await supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'open')
    const { count: activeCount } = await supabase.from('employees').select('*', { count: 'exact', head: true }).eq('status', 'active')
    
    setStats({
      tickets: ticketsCount || 0,
      categories: categoriesCount || 0,
      personal: personalCount || 0,
      openTickets: openCount || 0,
      activePersonal: activeCount || 0
    })
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-8">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm mb-2 uppercase tracking-wider">
            <Activity className="w-4 h-4" />
            <span>Sistema en Línea</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Panel Administrativo</h1>
          <p className="text-slate-500 mt-2 text-lg">Supervisión en tiempo real de tickets y personal.</p>
        </div>
        <div className="flex gap-3">
            <div className="bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm">
                <p className="text-xs text-slate-400 font-medium uppercase">Última Actualización</p>
                <p className="text-sm font-bold text-slate-700">Hoy, {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
        </div>
      </div>

      {/* Grid de Módulos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModuleCard 
          to="/tickets"
          icon={<Ticket className="w-5 h-5" />}
          title="Gestión de Tickets"
          description="Soporte técnico y resolución de incidencias."
          count={stats.tickets}
          badge={`${stats.openTickets} Pendientes`}
          color="indigo"
          active
        />

        <ModuleCard 
          to="/categories"
          icon={<Layers className="w-5 h-5" />}
          title="Departamentos"
          description="Organización de áreas y categorías."
          count={stats.categories}
          color="emerald"
          active
        />

        <ModuleCard 
          to="/personal"
          icon={<Users className="w-5 h-5" />}
          title="Recursos Humanos"
          description="Control de nómina, roles y asistencia."
          count={stats.personal}
          badge={`${stats.activePersonal} En Turno`}
          color="blue"
          active
        />

        <ModuleCard 
          icon={<UserCheck className="w-5 h-5" />}
          title="Clientes"
          description="Módulo de CRM y base de clientes."
          count="0"
          color="slate"
        />
      </div>

      {/* Resumen de Actividad - Diseño Refinado */}
      <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl relative">
        {/* Decoración de fondo */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
        
        <div className="p-8 md:p-12 flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Resumen Operativo
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              Estado actual de la <br />
              <span className="text-indigo-400">infraestructura operativa.</span>
            </h2>
            
            <p className="text-slate-400 text-lg max-w-xl leading-relaxed">
              Actualmente hay <strong className="text-white">{stats.openTickets} tickets sin resolver</strong> que requieren atención. El equipo cuenta con <strong className="text-white">{stats.activePersonal} agentes</strong> disponibles para soporte inmediato.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/tickets" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95 text-sm">
                Gestionar Tickets <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/personal" className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold transition-all border border-slate-700 text-sm">
                Ver Personal
              </Link>
            </div>
          </div>
          
          {/* Gráfico de Eficiencia Estilizado */}
          <div className="w-full max-w-[300px] bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-3xl p-8 text-white relative">
            <div className="text-center mb-6">
                <span className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Disponibilidad</span>
            </div>
            <div className="relative h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-700" />
                <circle 
                    cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="8" fill="transparent" 
                    strokeDasharray="339.29" 
                    strokeDashoffset={339.29 - (339.29 * 0.85)} 
                    strokeLinecap="round"
                    className="text-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold tracking-tighter">85%</span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase mt-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" /> Optimizado
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ to, icon, title, description, count, badge, color, active = false }) {
  const colorClasses = {
    indigo: { accent: 'bg-indigo-600', light: 'bg-indigo-50', text: 'text-indigo-700', ring: 'group-hover:ring-indigo-500/20' },
    emerald: { accent: 'bg-emerald-600', light: 'bg-emerald-50', text: 'text-emerald-700', ring: 'group-hover:ring-emerald-500/20' },
    blue: { accent: 'bg-blue-600', light: 'bg-blue-50', text: 'text-blue-700', ring: 'group-hover:ring-blue-500/20' },
    slate: { accent: 'bg-slate-400', light: 'bg-slate-50', text: 'text-slate-500', ring: 'group-hover:ring-slate-500/20' },
  };

  const c = colorClasses[color] || colorClasses.indigo;

  const content = (
    <div className={`relative p-6 rounded-2xl border transition-all duration-300 h-full group flex flex-col bg-white ${
      active 
        ? 'border-slate-200 shadow-sm hover:shadow-xl hover:shadow-slate-200/60 hover:-translate-y-1 hover:border-slate-300' 
        : 'bg-slate-50/50 border-slate-100 opacity-60 grayscale pointer-events-none'
    }`}>
      {/* Icono */}
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-all duration-500 ${
        active ? `${c.accent} text-white shadow-lg shadow-${color}-200 ring-4 ring-transparent ${c.ring}` : 'bg-slate-200 text-slate-400'
      }`}>
        {icon}
      </div>

      <div className="flex-grow">
        <h3 className="text-lg font-bold text-slate-800 mb-2 transition-colors">
          {title}
        </h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">
          {description}
        </p>
      </div>

      <div className="flex items-center justify-between pt-5 border-t border-slate-50">
        <div>
          <p className="text-2xl font-bold text-slate-900 tracking-tight">{count}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Registros</p>
        </div>
        {badge && (
          <div className={`${c.light} ${c.text} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight border border-${color}-100`}>
            {badge}
          </div>
        )}
      </div>
    </div>
  )

  if (active && to) {
    return <Link to={to} className="block h-full">{content}</Link>
  }

  return content
}