// src/views/Inicio.jsx
import useSWR from 'swr';
import Producto from '../components/Producto';
import clienteAxios from '../config/axios';
import useQuisco from '../hooks/useQuiosco';

export default function Inicio() {
  const { categoriaActual } = useQuisco();

  const fetcher = (url) =>
    clienteAxios(url, {
      headers: { Authorization: `Bearer ${localStorage.getItem('AUTH_TOKEN') || ''}` },
    }).then((res) => res.data); // devuelve res.data

  const { data, error, isLoading } = useSWR('/api/productos', fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: false,
  });

  if (error) return <p>Ocurrió un error cargando productos.</p>;
  if (isLoading || !data) return <p>Cargando...</p>;
  if (!categoriaActual) return <p>Selecciona una categoría para continuar.</p>;

  // Normaliza la respuesta: soporta { data: [...] } o directamente [...]
  const productosApi = Array.isArray(data) ? data : data?.data ?? [];

  const productos = productosApi.filter(
    (p) => p?.categoria_id === categoriaActual?.id
  );

  return (
    <>
      <h1 className="text-4xl font-black">{categoriaActual?.nombre || 'Productos'}</h1>
      <p className="text-2xl my-10">Elige y personaliza tu pedido a continuación.</p>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {productos.map((producto) => (
          <Producto
            key={producto?.id ?? producto?.imagen} // idealmente usa producto.id
            producto={producto}
            botonAgregar={true}
          />
        ))}
      </div>
    </>
  );
}
