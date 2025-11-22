import { formatearDinero } from "../helpers";
import { useState } from 'react'
import useQuiosco from "../hooks/useQuiosco"
import ResumenProducto from "./ResumenProducto";
import { useAuth } from "../hooks/useAuth"
import PaymentForm from "./PaymentForm";   // ✅ agregado
import { useNavigate } from "react-router-dom";


export default function Resumen() {
    const {pedido, total, handleSubmitNuevaOrden} = useQuiosco();
    const { logout } = useAuth({})

    const comprobarPedido = () => pedido.length === 0;

    const handleSubmit = e => {
        e.preventDefault();
        handleSubmitNuevaOrden(logout);
    }

    const navigate = useNavigate();


    // 🔹 AGREGADO: estado para mostrar formulario
    const [showForm, setShowForm] = useState(false);

    const handlePaid = ({ authCode }) => {
        alert(`Pago aprobado. Código: ${authCode}`);
        setShowForm(false);   // volver al resumen
    };

    const handleRejected = (msg) => {
        alert(msg || "Pago rechazado: fondos insuficientes");
    };

    // 🔹 AGREGADO: si se abrió el formulario de pago, lo mostramos como página aparte
    if (showForm) {
        return (
            <PaymentForm
                orderId={Math.floor(Math.random() * 900000) + 100000}
                amountCents={Math.round(total * 100)}
                currency="GTQ"
                onPaid={handlePaid}
                onRejected={handleRejected}
                onCancel={() => setShowForm(false)}   // volver al resumen
            />
        );
    }

    return (
        <aside className="w-72 h-screen overflow-y-scroll p-5">
            <h1 className="text-4xl font-black">
                Mi Pedido
            </h1>
            <p className="text-lg my-5">
                Aquí podrás ver el resumen y totales de tu pedido
            </p>

            <div className="py-10">
                {pedido.length === 0 ? (
                    <p className="text-center text-2xl">
                        No hay elementos en tu pedido aún
                    </p>
                ) : (
                    pedido.map(producto => (
                        <ResumenProducto 
                            key={producto.id}
                            producto={producto}
                        />
                    ))
                )}
            </div>

            <p className="text-xl mt-10">
                Total: {''}
                {formatearDinero(total)}
            </p>

            <form className="w-full" onSubmit={handleSubmit}>
                <div className="mt-5">
                    <input
                        type="submit"
                        disabled={comprobarPedido()}
                        className={`px-5 py-2 rounded uppercase font-bold text-white text-center w-full cursor-pointer ${comprobarPedido() ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-800'}`}
                        value={comprobarPedido() ? 'Añade productos' : 'Confirmar Pedido'}                        
                    />
                </div>
            </form>

            <div className="mt-4">
                {/* 👈 antes abría modal, ahora formulario */}
                <button
    type="button"
    onClick={() =>
      navigate("/pago", {
        state: {
          orderId: Math.floor(Math.random() * 900000) + 100000,
          amountCents: Math.round(total * 100),
          currency: "GTQ",
        },
      })
    }
    disabled={comprobarPedido()}
    className={`w-full px-5 py-2 rounded uppercase font-bold text-white ${
      comprobarPedido()
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700"
    }`}
  >
    {comprobarPedido() ? "Añade productos" : "Pagar con tarjeta"}
  </button>
            </div>
        </aside>
    )
}
