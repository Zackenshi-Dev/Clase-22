export default function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-200 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} HelpDesk Pro - Guía para Estudiantes de React
        </p>
        <div className="mt-2 flex justify-center gap-4 text-xs text-slate-400">
          <span className="hover:text-indigo-600 cursor-pointer transition-colors">Ar Sistema</span>
          <span className="hover:text-indigo-600 cursor-pointer transition-colors">Documentación</span>
          <span className="hover:text-indigo-600 cursor-pointer transition-colors">Soporte</span>
          <span className="hover:text-indigo-600 cursor-pointer transition-colors">Supabase</span>
        </div>

      </div>
    </footer>
  );
}