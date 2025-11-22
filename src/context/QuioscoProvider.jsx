import { createContext, useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { categorias as categoriasDB } from "../data/categorias"
import clienteAxios from '../config/axios'

const QuioscoContext = createContext()

const QuioscoProvider = ({ children }) => {
    const [modal, setModal] = useState(false)
    const [producto, setProducto] = useState({})
    const [pedido, setPedido] = useState([])
    const [total, setTotal] = useState(0)
    const [categorias, setCategorias] = useState([])
    const [categoriaActual, setCategoriaActual] = useState({})

    // Calcular total cuando cambia el pedido
    useEffect(() => {
        const nuevoTotal = pedido.reduce((totalAcc, producto) => (producto.precio * producto.cantidad) + totalAcc, 0)
        setTotal(nuevoTotal)
    }, [pedido])

    const obtenerCategorias = async () => {
            try {
                const token = localStorage.getItem('AUTH_TOKEN')
                if (token) {
                    const { data } = await clienteAxios('/api/categorias', {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                    const categoriasApi = data?.data ?? categoriasDB
                    setCategorias(categoriasApi)
                    setCategoriaActual(categoriasApi[0] ?? {})
                } else {
                    setCategorias(categoriasDB)
                    setCategoriaActual(categoriasDB[0] ?? {})
                }
            } catch (error) {
                console.error(error)
                setCategorias(categoriasDB)
                setCategoriaActual(categoriasDB[0] ?? {})
            }
        }
    // Obtener categorias al montar
    useEffect(() => {
        obtenerCategorias()
    }, [])

    const handleClickCategoria = id => {
        const categoria = categorias.find(cat => cat.id === id)
        setCategoriaActual(categoria ?? {})
    }

    const handleClickModal = () => {
        setModal(!modal)
    }

    const handleSetProducto = producto => {
        setProducto(producto)
    }

    const handleAgregarPedido = ({ categoria_id, ...producto }) => {
        if (pedido.some(pedidoState => pedidoState.id === producto.id)) {
            const pedidoActualizado = pedido.map(pedidoState => pedidoState.id === producto.id ? producto : pedidoState)
            setPedido(pedidoActualizado)
            toast.success('Cambios guardados correctamente')
        } else {
            setPedido([...pedido, producto])
            toast.success('Producto agregado al pedido')
        }
    }

    const handleEditarCantidad = id => {
        const productoActualizar = pedido.find(producto => producto.id === id)
        if (productoActualizar) {
            setProducto(productoActualizar)
            setModal(true)
        }
    }

    const handleEliminarProducto = id => {
        const pedidoActualizado = pedido.filter(producto => producto.id !== id)
        setPedido(pedidoActualizado)
        toast.success('Producto eliminado del pedido')
    }

    const handleSubmitNuevaOrden = async (logout) => {
        const token = localStorage.getItem('AUTH_TOKEN')
        try {
            const { data } = await clienteAxios.post('/api/pedidos',
                {
                    total,
                    productos: pedido.map(producto => ({ id: producto.id, cantidad: producto.cantidad }))
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )

            toast.success(data.message)
            setTimeout(() => setPedido([]), 1000)

            // Cerrar sesión del usuario después de crear la orden
            setTimeout(() => {
                localStorage.removeItem('AUTH_TOKEN')
                if (typeof logout === 'function') logout()
            }, 3000)
        } catch (error) {
            console.error(error)
        }
    }

    const handleClickCompletarPedido = async id => {
        const token = localStorage.getItem('AUTH_TOKEN')
        try {
            await clienteAxios.put(`/api/pedidos/${id}`, null, {
                headers: { Authorization: `Bearer ${token}`}
            })
        } catch (error) {
            console.error(error)
        }
    }

    const handleClickProductoAgotado = async id => {
        const token = localStorage.getItem('AUTH_TOKEN')
        try {
            await clienteAxios.put(`/api/productos/${id}`, null, {
                headers: { Authorization: `Bearer ${token}`}
            })
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <QuioscoContext.Provider
            value={{
                categorias,
                categoriaActual,
                handleClickCategoria,
                modal,
                handleClickModal,
                producto,
                handleSetProducto,
                pedido,
                handleAgregarPedido,
                handleEditarCantidad,
                handleEliminarProducto, // <-- CORRECCIÓN: exportar el nombre correcto
                total,
                handleSubmitNuevaOrden,
                handleClickCompletarPedido,
                handleClickProductoAgotado
            }}
        >
            {children}
        </QuioscoContext.Provider>
    )
}

export {
    QuioscoProvider
}
export default QuioscoContext