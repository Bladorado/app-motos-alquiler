import Image from 'next/image'

export default function MotoCard({ moto, onAlquilar }) {
  
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="relative h-48 w-full bg-gradient-to-br from-gray-200 to-gray-300">
        {moto.imagen_url ? (
          <Image
            src={moto.imagen_url}
            alt={`${moto.marca}`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <span className="text-6xl">🏍️</span>
          </div>
        )}
        {!moto.disponible && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-semibold">
            No disponible
          </div>
        )}
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {moto.marca}
            </h3>
            <p className="text-gray-500 text-sm">Matrícula: {moto.matricula}</p>
          </div>
          <span className="bg-gray-100 px-2 py-1 rounded-lg text-sm font-semibold">
            {moto.año}
          </span>
        </div>
        
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Cilindraje</span>
            <span className="font-semibold">{moto.cilindraje}cc</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Kilometraje</span>
            <span className="font-semibold">{moto.kilometraje}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Combustible</span>
            <span className="font-semibold">{moto.tipo_combustible}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2 mt-2">
            <span className="text-gray-700 font-bold">Precio/día</span>
            <span className="font-bold text-blue-600 text-lg">${moto.valor_total?.toLocaleString()}</span>
          </div>
        </div>
        
        <button
          onClick={() => onAlquilar(moto)}
          disabled={!moto.disponible}
          className={`w-full py-2.5 rounded-lg font-semibold transition-colors ${
            moto.disponible
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {moto.disponible ? 'Alquilar ahora' : 'No disponible'}
        </button>
      </div>
    </div>
  )
}