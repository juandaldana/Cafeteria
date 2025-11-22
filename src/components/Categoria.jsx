import useQuiosco from "../hooks/useQuiosco";

export default function Categoria({ categoria }) {

  const { handleClickCategoria, categoriaActual } = useQuiosco();
  const { icono, id, nombre} = categoria;

  return (
    <div
      className="flex items-center gap-4 border w-full p-3 hover:bg-sky-300 cursor-pointer transition-colors"
      onClick={() => handleClickCategoria(id)}
    >
      <img
        src={`/img/icono_${icono}.svg`} // 👈 aquí agregamos el .png directamente
        alt={`Icono de ${nombre}`}
        className="w-12 h-12 object-contain"
      />
      <p className="text-lg font-bold truncate">{nombre}</p>
    </div>
  );
}