'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import MotoCard from '@/components/MotoCard'

export default function Home() {
  const [motos, setMotos] = useState([])
  const [alquileresActivos, setAlquileresActivos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [soloDisponibles, setSoloDisponibles] = useState(false)
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')

  useEffect(() => {
    cargarMotos()
  }, [soloDisponibles, fechaInicio, fechaFin])

  async function cargarMotos() {
    try {
      setLoading(true)
      setError(null)
      
      // 1. Cargar todas las motos
      const { data: motosData, error: motosError } = await supabase
        .from('motos')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (motosError) throw motosError
      
      // 2. Cargar alquileres activos (con estado = true)
      const { data: alquileresData, error: alquileresError } = await supabase
        .from('usuarios_motos')
        .select('*')
        .eq('estado', true)
        .not('fecha_inicio', 'is', null)
        .not('fecha_fin', 'is', null)
      
      if (alquileresError) throw alquileresError
      
      setAlquileresActivos(alquileresData || [])
      
      // 3. Marcar qué motos están alquiladas actualmente
      const motosConEstado = motosData.map(moto => {
        const alquilerActivo = alquileresData?.find(a => a.id_motos === moto.id)
        return {
          ...moto,
          alquilada: !!alquilerActivo,
          alquilerInfo: alquilerActivo || null
        }
      })
      
      // 4. Filtrar por fechas si se seleccionaron
      let motosFiltradas = motosConEstado
      
      if (fechaInicio && fechaFin) {
        const motosConDisponibilidad = await Promise.all(
          motosConEstado.map(async (moto) => {
            const { data, error } = await supabase
              .rpc('moto_disponible', {
                p_moto_id: moto.id,
                p_fecha_inicio: fechaInicio,
                p_fecha_fin: fechaFin
              })
            
            if (error) throw error
            return { ...moto, disponible_en_fechas: data }
          })
        )
        
        motosFiltradas = motosConDisponibilidad.filter(m => m.disponible_en_fechas === true)
      } else if (soloDisponibles) {
        motosFiltradas = motosConEstado.filter(m => !m.alquilada && m.disponible === true)
      }
      
      setMotos(motosFiltradas)
      
    } catch (err) {
      setError('Error al cargar motos: ' + err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAlquilar = (moto) => {
    if (moto.alquilada) {
      alert(`❌ La moto ${moto.marca} ya está alquilada actualmente`)
      return
    }
    
    if (!fechaInicio || !fechaFin) {
      alert('📅 Por favor selecciona las fechas de alquiler')
      return
    }
    
    const dias = calcularDias()
    const total = moto.valor_total * dias
    
    alert(`🏍️ Moto: ${moto.marca}\n📅 Desde: ${fechaInicio}\n📅 Hasta: ${fechaFin}\n📆 Días: ${dias}\n💰 Total: $${total.toLocaleString()}\n\n✅ Alquiler confirmado`)
  }

  const calcularDias = () => {
    if (fechaInicio && fechaFin) {
      const inicio = new Date(fechaInicio)
      const fin = new Date(fechaFin)
      const diffTime = Math.abs(fin - inicio)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
      return diffDays
    }
    return 0
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando motos...</p>
        </div>
      </div>
    )
  }

  const motosDisponibles = motos.filter(m => !m.alquilada && m.disponible === true)
  const motosAlquiladas = motos.filter(m => m.alquilada === true)
  const motosNoDisponibles = motos.filter(m => !m.alquilada && m.disponible === false)

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-700 to-blue-900 text-white shadow-lg sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">🏍️ Renta de Motos</h1>
              <p className="text-blue-200 mt-1">Tu próxima aventura sobre ruedas</p>
            </div>
            
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer bg-blue-800 px-4 py-2 rounded-lg">
                <input
                  type="checkbox"
                  checked={soloDisponibles}
                  onChange={(e) => setSoloDisponibles(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Solo disponibles</span>
              </label>
              
              <button
                onClick={cargarMotos}
                className="bg-blue-800 px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                🔄 Actualizar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            ❌ {error}
          </div>
        )}

        {/* Selector de fechas */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">📅 Selecciona las fechas de alquiler</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de inicio</label>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de fin</label>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={fechaInicio}
                disabled={!fechaInicio}
              />
            </div>
            <div className="flex items-end">
              {fechaInicio && fechaFin && (
                <div className="bg-blue-50 p-3 rounded-lg w-full">
                  <p className="text-sm text-blue-800">
                    📆 {calcularDias()} días • Total: ${(calcularDias() * (motos[0]?.valor_total || 0)).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl mb-1">🏍️</div>
            <div className="text-2xl font-bold">{motos.length}</div>
            <div className="text-gray-600 text-sm">Mostradas</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl mb-1">✅</div>
            <div className="text-2xl font-bold">{motosDisponibles.length}</div>
            <div className="text-gray-600 text-sm">Disponibles</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl mb-1">🔴</div>
            <div className="text-2xl font-bold">{motosAlquiladas.length}</div>
            <div className="text-gray-600 text-sm">Alquiladas</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl mb-1">⚙️</div>
            <div className="text-2xl font-bold">{motosNoDisponibles.length}</div>
            <div className="text-gray-600 text-sm">Mantenimiento</div>
          </div>
        </div>

        {/* Motos Alquiladas */}
        {motosAlquiladas.length > 0 && !soloDisponibles && (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">🔴 Motos Actualmente Alquiladas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
              {motosAlquiladas.map((moto) => (
                <MotoCard
                  key={moto.id}
                  moto={moto}
                  onAlquilar={handleAlquilar}
                />
              ))}
            </div>
          </>
        )}

        {/* Motos Disponibles */}
        {motosDisponibles.length > 0 && (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">✅ Motos Disponibles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {motosDisponibles.map((moto) => (
                <MotoCard
                  key={moto.id}
                  moto={moto}
                  onAlquilar={handleAlquilar}
                />
              ))}
            </div>
          </>
        )}

        {/* Motos en Mantenimiento */}
        {motosNoDisponibles.length > 0 && !soloDisponibles && (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">⚙️ Motos en Mantenimiento</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 opacity-75">
              {motosNoDisponibles.map((moto) => (
                <MotoCard
                  key={moto.id}
                  moto={moto}
                  onAlquilar={handleAlquilar}
                />
              ))}
            </div>
          </>
        )}

        {/* Mensaje si no hay nada */}
        {motos.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">🏍️</div>
            <h3 className="text-xl font-semibold text-yellow-800 mb-2">
              {fechaInicio && fechaFin ? 'No hay motos disponibles para las fechas seleccionadas' : 'No hay motos registradas'}
            </h3>
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white mt-12 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">© 2024 Renta de Motos - Seguro incluido</p>
        </div>
      </footer>
    </div>
  )
}